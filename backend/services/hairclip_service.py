from __future__ import annotations

import hashlib
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
HAIRCLIP_ROOT = ROOT / "HairCLIP"
INPUT_DIR = HAIRCLIP_ROOT / "input_images"
INVERSION_DIR = HAIRCLIP_ROOT / "inversion_results"
OUTPUT_ROOT = HAIRCLIP_ROOT / "output"
E4E_MODEL = HAIRCLIP_ROOT / "pretrained_models" / "e4e_ffhq_encode.pt"
HAIRCLIP_MODEL = HAIRCLIP_ROOT / "pretrained_models" / "hairclip.pt"
HAIRSTYLE_LIST = HAIRCLIP_ROOT / "mapper" / "hairstyle_list.txt"
STATIC_ROOT = ROOT / "backend" / "static" / "hairstyles"
RUNTIME_DIR = ROOT / "backend" / ".runtime"
RUNTIME_DIR.mkdir(parents=True, exist_ok=True)
LOG_PATH = RUNTIME_DIR / "hairclip.log"


def _ensure_clean_dir(path: Path) -> None:
    if path.exists():
        shutil.rmtree(path)
    path.mkdir(parents=True, exist_ok=True)


def _run_command(
    command: list[str],
    *,
    cwd: Path,
    env: dict[str, str],
) -> None:
    with LOG_PATH.open("a", encoding="utf-8") as log_file:
        log_file.write(f"\n[HairCLIP] Running: {' '.join(command)}\n")
        subprocess.run(
            command,
            cwd=str(cwd),
            env=env,
            check=True,
            stdout=log_file,
            stderr=log_file,
        )


def _crop_right_half(image_path: Path, output_path: Path) -> None:
    with Image.open(image_path) as image:
        width, height = image.size
        left = width // 2
        cropped = image.crop((left, 0, width, height))
        output_path.parent.mkdir(parents=True, exist_ok=True)
        cropped.save(output_path)


def _extract_hairstyle_name(filename: str) -> str:
    stem = Path(filename).stem
    parts = stem.split("-", 2)
    if len(parts) >= 3:
        return parts[2]
    return stem


def _build_results(
    images: list[Path],
    *,
    run_id: str,
    limit: int,
    base_url: str | None,
) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for image_path in images[:limit]:
        filename = image_path.name
        cropped_path = STATIC_ROOT / run_id / filename
        if not cropped_path.exists():
            _crop_right_half(image_path, cropped_path)
        relative_url = f"/static/hairstyles/{run_id}/{filename}"
        image_url = f"{base_url}{relative_url}" if base_url else relative_url
        results.append(
            {
                "name": _extract_hairstyle_name(filename),
                "imageUrl": image_url,
            }
        )
    return results


def generate_hairstyle_images(
    image_bytes: bytes,
    *,
    limit: int = 5,
    base_url: str | None = None,
) -> list[dict[str, Any]]:
    if not HAIRCLIP_ROOT.exists() or not HAIRSTYLE_LIST.exists():
        return []

    if not E4E_MODEL.exists() or not HAIRCLIP_MODEL.exists():
        return []

    cache_key = hashlib.sha256(image_bytes).hexdigest()[:12]
    cache_id = f"cache_{cache_key}"
    cached_images = sorted((STATIC_ROOT / cache_id).glob("*.jpg"))
    if cached_images:
        return _build_results(cached_images, run_id=cache_id, limit=limit, base_url=base_url)

    if os.environ.get("HAIRCLIP_FAST_MODE") == "1":
        preset_images = sorted((OUTPUT_ROOT / "hairstyle" / "text").glob("*.jpg"))
        if preset_images:
            return _build_results(preset_images, run_id=cache_id, limit=limit, base_url=base_url)

    INPUT_DIR.mkdir(parents=True, exist_ok=True)
    INVERSION_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    STATIC_ROOT.mkdir(parents=True, exist_ok=True)

    input_dir = INPUT_DIR / cache_id
    inversion_dir = INVERSION_DIR / cache_id
    output_dir = OUTPUT_ROOT / cache_id
    latents_path = inversion_dir / "latents.pt"

    _ensure_clean_dir(input_dir)
    inversion_dir.mkdir(parents=True, exist_ok=True)

    input_path = input_dir / "input.jpg"
    input_path.write_bytes(image_bytes)

    encoder_env = os.environ.copy()
    encoder_env["PYTHONPATH"] = str(HAIRCLIP_ROOT / "encoder4editing")

    mapper_env = os.environ.copy()
    mapper_env["PYTHONPATH"] = str(HAIRCLIP_ROOT)

    if not latents_path.exists():
        _run_command(
            [
                sys.executable,
                "encoder4editing/scripts/inference.py",
                str(E4E_MODEL),
                "--images_dir",
                str(input_dir),
                "--save_dir",
                str(inversion_dir),
                "--align",
            ],
            cwd=HAIRCLIP_ROOT,
            env=encoder_env,
        )

    output_images = sorted((output_dir / "hairstyle" / "text").glob("*.jpg"))
    if len(output_images) < limit:
        end_index = max(0, limit - 1)
        _run_command(
            [
                sys.executable,
                "mapper/scripts/inference.py",
                "--exp_dir",
                str(output_dir),
                "--checkpoint_path",
                str(HAIRCLIP_MODEL),
                "--latents_test_path",
                str(latents_path),
                "--editing_type=hairstyle",
                "--input_type=text",
                f"--hairstyle_description={HAIRSTYLE_LIST}",
                "--start_index=0",
                f"--end_index={end_index}",
            ],
            cwd=HAIRCLIP_ROOT,
            env=mapper_env,
        )

    output_images = sorted((output_dir / "hairstyle" / "text").glob("*.jpg"))
    if not output_images:
        return []

    return _build_results(output_images, run_id=cache_id, limit=limit, base_url=base_url)
