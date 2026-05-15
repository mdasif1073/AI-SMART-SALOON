from app.data.hairstyles import HAIRSTYLES


def apply_rules(user_data, weather_data):

    filtered_styles = HAIRSTYLES.copy()

    temperature = weather_data["temperature"]

    humidity = weather_data["humidity"]

    condition = weather_data["condition"]

    # -----------------------------------
    # FEMALE RULES
    # -----------------------------------

    if user_data.identification.lower() == "female":

        remove_styles = [

            "high and tight hairstyle",
            "harvard clip hairstyle",
            "crew cut hairstyle"
        ]

        filtered_styles = [

            style for style in filtered_styles
            if style not in remove_styles
        ]

    # -----------------------------------
    # MALE RULES
    # -----------------------------------

    if user_data.identification.lower() == "male":

        remove_styles = [

            "updo hairstyle",
            "chignon hairstyle",
            "crown braid hairstyle"
        ]

        filtered_styles = [

            style for style in filtered_styles
            if style not in remove_styles
        ]

    # -----------------------------------
    # Hair Length Rules
    # -----------------------------------

    if user_data.hair_length.lower() == "short":

        remove_styles = [

            "braid hairstyle",
            "crown braid hairstyle",
            "updo hairstyle",
            "extensions hairstyle"
        ]

        filtered_styles = [

            style for style in filtered_styles
            if style not in remove_styles
        ]

    # -----------------------------------
    # Hair Coverage Rules
    # -----------------------------------

    if user_data.hair_coverage.lower() in ["low", "thinning"]:

        remove_styles = [

            "full crown hairstyle",
            "cornrows hairstyle",
            "dreadlocks hairstyle"
        ]

        filtered_styles = [

            style for style in filtered_styles
            if style not in remove_styles
        ]

    # -----------------------------------
    # Face Shape Rules
    # -----------------------------------

    if user_data.face_shape.lower() == "round":

        preferred = [

            "quiff hairstyle",
            "fauxhawk hairstyle",
            "undercut hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    # -----------------------------------
    # Oval Face Rules
    # -----------------------------------

    if user_data.face_shape.lower() == "oval":

        preferred = [

            "slicked-back hairstyle",
            "surfer hair hairstyle",
            "quiff hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    # -----------------------------------
    # Curly Hair Rules
    # -----------------------------------

    if user_data.hair_type.lower() == "curly":

        preferred = [

            "afro hairstyle",
            "ringlets hairstyle",
            "jheri curl hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    # -----------------------------------
    # Straight Hair Rules
    # -----------------------------------

    if user_data.hair_type.lower() == "straight":

        preferred = [

            "bob cut hairstyle",
            "slicked-back hairstyle",
            "pageboy hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    # -----------------------------------
    # Edge Density Rules
    # -----------------------------------

    if user_data.edge_density > 0.7:

        preferred = [

            "afro hairstyle",
            "ringlets hairstyle",
            "perm hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    # -----------------------------------
    # HOT + HUMID WEATHER RULES
    # -----------------------------------

    if temperature > 32 and humidity > 70:

        remove_styles = [

            "surfer hair hairstyle",
            "ringlets hairstyle",
            "perm hairstyle",
            "jheri curl hairstyle"
        ]

        filtered_styles = [

            style for style in filtered_styles
            if style not in remove_styles
        ]

        preferred = [

            "fade hairstyle",
            "taper cut hairstyle",
            "short hair hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    # -----------------------------------
    # COLD WEATHER RULES
    # -----------------------------------

    if temperature < 18:

        preferred = [

            "surfer hair hairstyle",
            "ringlets hairstyle",
            "updo hairstyle"
        ]

        filtered_styles = preferred + [

            style for style in filtered_styles
            if style not in preferred
        ]

    return filtered_styles