from fastapi import FastAPI

from app.routes.recommendation_routes import router

app = FastAPI(
    title="AI Hairstyle Recommendation API"
)

app.include_router(router)


@app.get("/")

def home():

    return {
        "message": "Backend Running Successfully"
    }