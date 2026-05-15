from fastapi import APIRouter

from app.models.request_models import UserInput

from app.services.recommendation_service import (
    generate_hairstyle_recommendations
)

router = APIRouter()


@router.post("/recommend")

def recommend_hairstyle(user_data: UserInput):

    recommendations = generate_hairstyle_recommendations(
        user_data
    )

    return recommendations