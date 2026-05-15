from __future__ import annotations

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from services.hairclip_service import generate_hairstyle_images
from services.product_recommender import match_products, select_treatments
from services.skin_agent import analyze_image

app = FastAPI(title="AI SmartMirror Skin Analysis Agent")

STATIC_DIR = Path(__file__).resolve().parent / "static"
STATIC_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/debug/test-products")
def debug_test_products():
    """Debug endpoint to test product matching"""
    from services.product_recommender import select_treatments, match_products
    
    treatments = select_treatments(
        skin_type="Oily",
        concerns=["Acne"],
        age_group="19-25",
        sensitivity="No",
        limit=4,
    )
    products = match_products(treatments, fetch_images=True)
    
    return {
        "treatments_count": len(treatments),
        "products_count": len(products),
        "sample_product": products[0] if products else None,
        "products": products,
    }


@app.post("/analyze/skin")
async def analyze_skin(
    request: Request,
    image: UploadFile = File(...),
    age_group: str = Form("19-25"),
    sensitivity: str = Form("No"),
    fetch_product_images: bool = Form(True),
    generate_hairstyles: bool = Form(True),
):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Upload an image file")

    contents = await image.read()
    try:
        analysis = analyze_image(contents)
        concerns: list[str] = []
        if analysis["acne"]["spotCount"] > 0:
            concerns.append("Acne")
        if analysis["pigmentation"]["score"] >= 12:
            concerns.append("Pigmentation")
        if analysis["darkCircles"]["severity"] != "None":
            concerns.append("Dark Circles")
        if not concerns:
            concerns.append("Acne")

        treatments = select_treatments(
            skin_type=analysis["skinType"]["type"],
            concerns=concerns,
            age_group=age_group,
            sensitivity=sensitivity,
        )
        products = match_products(treatments, fetch_images=fetch_product_images)
        base_url = str(request.base_url).rstrip("/")
        if generate_hairstyles:
            try:
                hairstyles = generate_hairstyle_images(contents, limit=5, base_url=base_url)
            except Exception:
                hairstyles = []
        else:
            hairstyles = []

        return {
            **analysis,
            "recommendedIngredients": [
                {
                    "concern": treatment.concern,
                    "internalType": treatment.internal_type,
                    "ingredients": treatment.ingredients,
                    "concentrations": treatment.concentrations,
                    "effects": treatment.effects,
                }
                for treatment in treatments
            ],
            "products": products,
            "hairstyles": hairstyles,
        }
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
