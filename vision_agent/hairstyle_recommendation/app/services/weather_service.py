import requests

from app.config import WEATHER_API_KEY


def get_weather(city):

    url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={WEATHER_API_KEY}&units=metric"

    response = requests.get(url)

    data = response.json()

    print("Weather API Response:")
    print(data)

    # ---------------------------------
    # Handle API Errors
    # ---------------------------------

    if response.status_code != 200:

        print("Weather API Error")

        return {

            "temperature": 30,

            "humidity": 60,

            "condition": "Clear"
        }

    # ---------------------------------
    # Return Weather Data
    # ---------------------------------

    weather_data = {

        "temperature": data["main"]["temp"],

        "humidity": data["main"]["humidity"],

        "condition": data["weather"][0]["main"]
    }

    return weather_data