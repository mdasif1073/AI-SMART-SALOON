from __future__ import annotations

import math
import os
import tempfile
import urllib.request
from functools import lru_cache
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
RUNTIME_DIR = ROOT / "backend" / ".runtime"
RUNTIME_DIR.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("MPLCONFIGDIR", str(RUNTIME_DIR / "matplotlib"))
os.environ.setdefault("YOLO_CONFIG_DIR", str(RUNTIME_DIR / "ultralytics"))

BEST_MODEL = ROOT / "best.pt"
FACE_MODEL = ROOT / "backend" / "models" / "face_landmarker_v2_with_blendshapes.task"
FACE_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"

FOREHEAD = [10, 338, 297, 332, 284, 251, 389, 356]
LEFT_CHEEK = [50, 101, 205, 187, 147, 123]
RIGHT_CHEEK = [280, 330, 425, 411, 376, 352]
NOSE = [6, 197, 195, 5, 4]
FACE_OVAL = [
    10, 338, 297, 332, 284, 251, 389, 356,
    454, 323, 361, 288, 397, 365, 379, 378,
    400, 377, 152, 148, 176, 149, 150, 136,
    172, 58, 132, 93, 234, 127, 162, 21,
    54, 103, 67, 109,
]
LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]
LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375]
LEFT_UNDER_EYE = [33, 145, 153, 154, 155, 133]
RIGHT_UNDER_EYE = [362, 374, 380, 381, 382, 263]


def _imports():
    import cv2
    import numpy as np
    from mediapipe import Image, ImageFormat
    from mediapipe.tasks import python
    from mediapipe.tasks.python import vision

    return cv2, np, Image, ImageFormat, python, vision


def _ensure_face_model() -> None:
    FACE_MODEL.parent.mkdir(parents=True, exist_ok=True)
    if FACE_MODEL.exists():
        return
    urllib.request.urlretrieve(FACE_MODEL_URL, FACE_MODEL)


@lru_cache(maxsize=1)
def _face_landmarker():
    _ensure_face_model()
    _, _, _, _, python, vision = _imports()
    base_options = python.BaseOptions(model_asset_path=str(FACE_MODEL))
    options = vision.FaceLandmarkerOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.IMAGE,
        num_faces=1,
    )
    return vision.FaceLandmarker.create_from_options(options)


@lru_cache(maxsize=1)
def _acne_model():
    from ultralytics import YOLO

    if not BEST_MODEL.exists():
        raise FileNotFoundError(f"Missing YOLO acne model: {BEST_MODEL}")
    return YOLO(str(BEST_MODEL))


def _landmarks(image_rgb: Any) -> tuple[Any, int, int]:
    _, _, Image, ImageFormat, _, _ = _imports()
    height, width, _ = image_rgb.shape
    mp_image = Image(image_format=ImageFormat.SRGB, data=image_rgb)
    detection_result = _face_landmarker().detect(mp_image)
    if not detection_result.face_landmarks:
        raise ValueError("No face detected")
    return detection_result.face_landmarks[0], height, width


def _point(face_landmarks: Any, width: int, height: int, idx: int) -> tuple[int, int]:
    landmark = face_landmarks[idx]
    x = min(width - 1, max(0, int(landmark.x * width)))
    y = min(height - 1, max(0, int(landmark.y * height)))
    return x, y


def _extract_region(image: Any, face_landmarks: Any, width: int, height: int, indices: list[int]):
    cv2, np, *_ = _imports()
    points = np.array([_point(face_landmarks, width, height, idx) for idx in indices])
    mask = np.zeros(image.shape[:2], dtype=np.uint8)
    cv2.fillPoly(mask, [points], 255)
    region = cv2.bitwise_and(image, image, mask=mask)
    x, y, w_box, h_box = cv2.boundingRect(points)
    cropped = region[y : y + h_box, x : x + w_box]
    cropped_mask = mask[y : y + h_box, x : x + w_box]
    return cropped, cropped_mask, points


def _valid_channel_values(values: Any):
    return values[values > 0]


def _shine_score(region: Any) -> float:
    cv2, np, *_ = _imports()
    hsv = cv2.cvtColor(region, cv2.COLOR_RGB2HSV)
    v_channel = hsv[:, :, 2]
    bright_pixels = np.sum(v_channel > 200)
    return float((bright_pixels / v_channel.size) * 100)


def _texture_score(region: Any) -> float:
    cv2, *_ = _imports()
    gray = cv2.cvtColor(region, cv2.COLOR_RGB2GRAY)
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def analyze_skin_type(image_rgb: Any, face_landmarks: Any, width: int, height: int) -> dict[str, Any]:
    np = _imports()[1]
    forehead, _, _ = _extract_region(image_rgb, face_landmarks, width, height, FOREHEAD)
    left_cheek, _, _ = _extract_region(image_rgb, face_landmarks, width, height, LEFT_CHEEK)
    right_cheek, _, _ = _extract_region(image_rgb, face_landmarks, width, height, RIGHT_CHEEK)
    nose, _, _ = _extract_region(image_rgb, face_landmarks, width, height, NOSE)

    avg_forehead_shine = float(np.mean([_shine_score(forehead), _shine_score(nose)]))
    avg_cheek_texture = float(np.mean([_texture_score(left_cheek), _texture_score(right_cheek)]))

    if avg_forehead_shine > 18 and avg_cheek_texture < 300:
        skin_type = "Oily"
        confidence = 90
    elif avg_cheek_texture > 500 and avg_forehead_shine < 10:
        skin_type = "Dry"
        confidence = 88
    elif avg_forehead_shine > 15 and avg_cheek_texture > 450:
        skin_type = "Combination"
        confidence = 85
    else:
        skin_type = "Normal"
        confidence = 80

    return {
        "type": skin_type,
        "confidence": confidence,
        "oilinessLevel": round(avg_forehead_shine, 2),
        "textureRoughness": round(avg_cheek_texture, 2),
    }


def analyze_pigmentation(image_rgb: Any, face_landmarks: Any, width: int, height: int) -> dict[str, Any]:
    cv2, np, *_ = _imports()
    points = np.array([_point(face_landmarks, width, height, idx) for idx in FACE_OVAL])
    mask = np.zeros((height, width), dtype=np.uint8)
    cv2.fillPoly(mask, [points], 255)

    for region in [LEFT_EYE, RIGHT_EYE, LIPS]:
        pts = np.array([_point(face_landmarks, width, height, idx) for idx in region])
        cv2.fillPoly(mask, [pts], 0)

    skin = cv2.bitwise_and(image_rgb, image_rgb, mask=mask)
    lab = cv2.cvtColor(skin, cv2.COLOR_RGB2LAB)
    l_channel, _, _ = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l_enhanced = clahe.apply(l_channel)

    nonzero_l = l_enhanced[l_enhanced > 0]
    threshold = np.percentile(nonzero_l, 35)
    pigmentation_mask = np.zeros_like(l_enhanced)
    pigmentation_mask[l_enhanced < threshold] = 255

    kernel = np.ones((5, 5), np.uint8)
    pigmentation_mask = cv2.morphologyEx(pigmentation_mask, cv2.MORPH_OPEN, kernel)
    pigmentation_mask = cv2.morphologyEx(pigmentation_mask, cv2.MORPH_CLOSE, kernel)

    pigmented_pixels = np.sum(pigmentation_mask == 255)
    total_skin_pixels = max(1, np.sum(mask == 255))
    pigmentation_score = float((pigmented_pixels / total_skin_pixels) * 100)
    skin_pixels = l_enhanced[mask == 255]
    uneven_tone_score = float(np.std(skin_pixels))

    if pigmentation_score < 12:
        level = "Low"
    elif pigmentation_score < 25:
        level = "Moderate"
    else:
        level = "High"

    w_mid = width // 2
    left_score = int(np.sum(pigmentation_mask[:, :w_mid] == 255))
    right_score = int(np.sum(pigmentation_mask[:, w_mid:] == 255))
    if left_score > right_score:
        affected_region = "Left Cheek Dominant"
    elif right_score > left_score:
        affected_region = "Right Cheek Dominant"
    else:
        affected_region = "Symmetrical Pigmentation"

    return {
        "level": level,
        "score": round(pigmentation_score, 2),
        "unevenToneScore": round(uneven_tone_score, 2),
        "risk": min(int(pigmentation_score * 3), 100),
        "affectedRegion": affected_region,
    }


def _brightness_score(region: Any) -> float:
    cv2, np, *_ = _imports()
    lab = cv2.cvtColor(region, cv2.COLOR_RGB2LAB)
    l_channel = lab[:, :, 0]
    valid_pixels = _valid_channel_values(l_channel)
    if valid_pixels.size == 0:
        return 0.0
    return float(np.mean(valid_pixels))


def analyze_dark_circles(image_rgb: Any, face_landmarks: Any, width: int, height: int) -> dict[str, Any]:
    left_eye, _, _ = _extract_region(image_rgb, face_landmarks, width, height, LEFT_UNDER_EYE)
    right_eye, _, _ = _extract_region(image_rgb, face_landmarks, width, height, RIGHT_UNDER_EYE)
    left_cheek, _, _ = _extract_region(image_rgb, face_landmarks, width, height, LEFT_CHEEK)
    right_cheek, _, _ = _extract_region(image_rgb, face_landmarks, width, height, RIGHT_CHEEK)

    left_darkness = _brightness_score(left_cheek) - _brightness_score(left_eye)
    right_darkness = _brightness_score(right_cheek) - _brightness_score(right_eye)
    avg_darkness = (left_darkness + right_darkness) / 2
    avg_texture = (_texture_score(left_eye) + _texture_score(right_eye)) / 2

    if avg_darkness < 8:
        severity = "None"
        confidence = 92
    elif avg_darkness < 18:
        severity = "Mild"
        confidence = 88
    elif avg_darkness < 30:
        severity = "Moderate"
        confidence = 85
    else:
        severity = "Severe"
        confidence = 82

    causes: list[str] = []
    if avg_darkness > 25:
        causes.append("Sleep Deprivation")
    if avg_texture > 200:
        causes.append("Skin Fatigue")
    if avg_darkness > 15 and avg_texture < 150:
        causes.append("Pigmentation Related")
    if avg_darkness < 10:
        causes.append("Minimal Under-eye Fatigue")

    return {
        "severity": severity,
        "confidence": confidence,
        "averageDarkness": round(avg_darkness, 2),
        "textureRoughness": round(avg_texture, 2),
        "leftEyeDarkness": round(left_darkness, 2),
        "rightEyeDarkness": round(right_darkness, 2),
        "possibleCauses": causes,
    }


def analyze_acne(image_bgr: Any) -> dict[str, Any]:
    results = _acne_model().predict(image_bgr, conf=0.25, verbose=False)[0]
    bboxes = results.boxes.xyxy.cpu().numpy()
    count = len(bboxes)
    severity = "Severe" if count > 15 else "Moderate" if count > 5 else "Mild"
    return {
        "severity": severity,
        "spotCount": int(count),
        "confidenceThreshold": 0.25,
    }


def read_image_upload(contents: bytes):
    cv2, np, *_ = _imports()
    array = np.frombuffer(contents, dtype=np.uint8)
    image_bgr = cv2.imdecode(array, cv2.IMREAD_COLOR)
    if image_bgr is None:
        raise ValueError("Could not decode image")
    image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    return image_bgr, image_rgb


def analyze_image(contents: bytes) -> dict[str, Any]:
    image_bgr, image_rgb = read_image_upload(contents)
    face_landmarks, height, width = _landmarks(image_rgb)
    return {
        "skinType": analyze_skin_type(image_rgb, face_landmarks, width, height),
        "pigmentation": analyze_pigmentation(image_rgb, face_landmarks, width, height),
        "darkCircles": analyze_dark_circles(image_rgb, face_landmarks, width, height),
        "acne": analyze_acne(image_bgr),
    }
