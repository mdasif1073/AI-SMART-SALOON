from groq import Groq

from app.config import GROQ_API_KEY

import json


client = Groq(api_key=GROQ_API_KEY)


def get_recommendations(

    user_data,
    filtered_styles,
    weather_data
):

    prompt = f"""
You are an expert AI hairstylist.

IMPORTANT:
- Recommend ONLY from the given hairstyle list.
- Return ONLY raw JSON.
- Do NOT include markdown.
- Do NOT include explanation text outside JSON.

User Features:

Identification: {user_data.identification}

Face Shape: {user_data.face_shape}

Face Ratio: {user_data.face_ratio}

Face Height: {user_data.face_height}

Face Width: {user_data.face_width}

Jaw Ratio: {user_data.jaw_ratio}

Cheek Prominence: {user_data.cheek_prominence}

Hair Type: {user_data.hair_type}

Hair Length: {user_data.hair_length}

Hair Color: {user_data.hair_color}

Hair Coverage: {user_data.hair_coverage}

Edge Density: {user_data.edge_density}

Location: {user_data.city}

Weather Conditions:
- Temperature: {weather_data['temperature']}°C
- Humidity: {weather_data['humidity']}%
- Condition: {weather_data['condition']}

Available Hairstyles:
{filtered_styles}

TASK:
1. Recommend top 5 hairstyles only from the given list.
2. Give confidence score out of 100.
3. Explain why the hairstyle suits the user.

Expected JSON Format:

{{
    "recommendations": [
        {{
            "hairstyle": "bob cut hairstyle",
            "confidence": 95,
            "reason": "Suitable for humid weather and complements oval face shape."
        }}
    ]
}}
"""

    response = client.chat.completions.create(

        model="llama-3.3-70b-versatile",

        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],

        temperature=0.3
    )

    result = response.choices[0].message.content

    print("\nGROQ RESPONSE:\n")
    print(result)

    try:

        # --------------------------------
        # Extract JSON safely
        # --------------------------------

        start = result.find("{")

        end = result.rfind("}") + 1

        clean_json = result[start:end]

        parsed = json.loads(clean_json)

        return parsed

    except Exception as e:

        print("\nJSON PARSING ERROR:\n")
        print(e)

        return {
            "recommendations": [
                {
                    "hairstyle": "bob cut hairstyle",
                    "confidence": 85,
                    "reason": "Fallback recommendation due to parsing issue."
                }
            ]
        }