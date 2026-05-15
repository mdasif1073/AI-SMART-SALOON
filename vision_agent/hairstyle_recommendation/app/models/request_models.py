from pydantic import BaseModel


class UserInput(BaseModel):

    identification: str

    face_shape: str

    face_ratio: float

    face_height: float

    face_width: float

    jaw_ratio: float

    cheek_prominence: str

    hair_type: str

    hair_length: str

    hair_color: str

    hair_coverage: str

    edge_density: float

    city: str
    
    feedback: str = ""