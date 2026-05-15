from app.services.weather_service import get_weather

from app.services.rule_engine import apply_rules

from app.services.groq_service import get_recommendations


def generate_hairstyle_recommendations(user_data):

    # Step 1
    weather_data = get_weather(user_data.city)

    # Step 2
    filtered_styles = apply_rules(
        user_data,
        weather_data
    )

    # Step 3
    recommendations = get_recommendations(
        user_data,
        filtered_styles,
        weather_data
    )

    return recommendations