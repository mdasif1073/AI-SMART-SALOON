from __future__ import annotations

import ast
import csv
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[2]
TREATMENT_DATASET = ROOT / "Skincare Treatment Dataset.csv"
PRODUCT_DATASET = ROOT / "skincare_products_clean.csv"


@dataclass(frozen=True)
class Treatment:
    concern: str
    ingredients: str
    concentrations: str
    effects: str
    internal_type: str


def _normalize(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


def _tokens(value: str) -> set[str]:
    return {token for token in _normalize(value).split() if len(token) > 2}


def _ingredient_parts(value: str) -> list[str]:
    return [part.strip() for part in value.split("+") if part.strip()]


@lru_cache(maxsize=1)
def _load_treatments() -> list[dict[str, str]]:
    with TREATMENT_DATASET.open(newline="", encoding="utf-8-sig") as file:
      return list(csv.DictReader(file))


@lru_cache(maxsize=1)
def _load_products() -> list[dict[str, str]]:
    with PRODUCT_DATASET.open(newline="", encoding="utf-8-sig") as file:
      return list(csv.DictReader(file))


def select_treatments(
    *,
    skin_type: str,
    concerns: Iterable[str],
    age_group: str = "19-25",
    sensitivity: str = "No",
    limit: int = 4,
) -> list[Treatment]:
    rows = _load_treatments()
    concern_set = {_normalize(concern) for concern in concerns}
    skin = _normalize(skin_type)
    age = _normalize(age_group)
    sensitive = _normalize(sensitivity)

    scored: list[tuple[int, dict[str, str]]] = []
    for row in rows:
        score = 0
        row_concern = _normalize(row.get("Concern", ""))
        row_skin = _normalize(row.get("Skin_Type", ""))
        row_age = _normalize(row.get("Age_Group", ""))
        row_sensitivity = _normalize(row.get("Sensitivity", ""))

        if row_concern in concern_set:
            score += 8
        if row_skin == skin:
            score += 5
        elif row_skin == "normal":
            score += 1
        if row_age == age:
            score += 2
        if row_sensitivity == sensitive:
            score += 1

        if score > 0:
            scored.append((score, row))

    scored.sort(key=lambda item: item[0], reverse=True)

    selected: list[Treatment] = []
    seen: set[str] = set()
    for _, row in scored:
        ingredients = row.get("Ingredients", "")
        key = _normalize(f"{row.get('Concern', '')} {ingredients}")
        if not ingredients or key in seen:
            continue
        seen.add(key)
        selected.append(
            Treatment(
                concern=row.get("Concern", ""),
                ingredients=ingredients,
                concentrations=row.get("Concentrations", ""),
                effects=row.get("Effects", ""),
                internal_type=row.get("Internal_Type", ""),
            )
        )
        if len(selected) >= limit:
            break

    return selected


def _parse_product_ingredients(raw: str) -> set[str]:
    try:
        parsed = ast.literal_eval(raw)
    except (ValueError, SyntaxError):
        parsed = []

    if isinstance(parsed, list):
        return set().union(*(_tokens(str(item)) for item in parsed))
    return _tokens(raw)


def fetch_product_image(product_url: str) -> str | None:
    if not product_url:
        return None

    try:
        import requests
        from bs4 import BeautifulSoup

        response = requests.get(
            product_url,
            timeout=8,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            },
        )
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")
        
        # Multiple strategies to find product image
        selectors = [
            ("meta", {"property": "og:image"}, "content"),
            ("meta", {"name": "twitter:image"}, "content"),
            ("img", {"data-testid": "product-image"}, "src"),
            ("img", {"class": re.compile(r"product.*image", re.I)}, "src"),
            ("img", {"class": re.compile(r"main.*image", re.I)}, "src"),
            ("img", {"alt": re.compile(r"product", re.I)}, "src"),
            ("picture", {}, "img"),  # Picture tag with img child
        ]
        
        for selector in selectors:
            if len(selector) == 3:
                tag_name, attrs, field = selector
                tag = soup.find(tag_name, attrs=attrs)
                if tag and tag.get(field):
                    img_url = str(tag[field])
                    if img_url and img_url.strip():
                        # Make absolute URL if needed
                        if img_url.startswith("/"):
                            from urllib.parse import urljoin
                            img_url = urljoin(product_url, img_url)
                        return img_url
            else:
                tag_name = selector[0]
                tag = soup.find(tag_name)
                if tag_name == "picture" and tag:
                    img = tag.find("img")
                    if img and img.get("src"):
                        img_url = str(img["src"])
                        if img_url.startswith("/"):
                            from urllib.parse import urljoin
                            img_url = urljoin(product_url, img_url)
                        return img_url
        
        # Last resort: find any large image
        all_imgs = soup.find_all("img")
        for img in all_imgs:
            src = img.get("src", "")
            if src and any(key in src.lower() for key in ["product", "item", "photo", "image"]):
                if src.startswith("/"):
                    from urllib.parse import urljoin
                    src = urljoin(product_url, src)
                return src
                
    except Exception as e:
        # Silent fail - product just won't have image
        pass

    return None


def match_products(
    treatments: list[Treatment],
    *,
    limit: int = 3,
    fetch_images: bool = True,
) -> list[dict[str, str | int | None]]:
    target_ingredients = set()
    reasons: dict[str, str] = {}
    for treatment in treatments:
        for ingredient in _ingredient_parts(treatment.ingredients):
            ingredient_tokens = _tokens(ingredient)
            target_ingredients.update(ingredient_tokens)
            for token in ingredient_tokens:
                reasons[token] = treatment.concern

    scored: list[tuple[int, dict[str, str], set[str]]] = []
    for product in _load_products():
        product_tokens = _parse_product_ingredients(product.get("clean_ingreds", ""))
        overlap = product_tokens & target_ingredients
        if overlap:
            scored.append((len(overlap), product, overlap))

    scored.sort(key=lambda item: item[0], reverse=True)

    matches: list[dict[str, str | int | None]] = []
    seen: set[str] = set()
    for score, product, overlap in scored:
        name = product.get("product_name", "")
        if not name or name in seen:
            continue
        seen.add(name)
        concern = next((reasons[token] for token in overlap if token in reasons), "skin concern")
        match_score = min(99, 72 + score * 5)
        product_url = product.get("product_url", "")
        matches.append(
            {
                "name": name,
                "url": product_url,
                "type": product.get("product_type", ""),
                "price": product.get("price", ""),
                "reason": f"Ingredient match for {concern}",
                "matchScore": match_score,
                "imageUrl": fetch_product_image(product_url) if fetch_images else None,
            }
        )
        if len(matches) >= limit:
            break

    return matches
