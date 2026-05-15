from dotenv import load_dotenv
import os

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")