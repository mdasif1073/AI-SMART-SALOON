# API application module
# api/app.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import base64
import io
import os
import cv2
import numpy as np

from face_detection.mediapipe_detector import MediaPipeDetector
from face_recognition.deepface_identifier import DeepFaceIdentifier
from feature_extraction.face_shape import FaceShapeAnalyzer
from feature_extraction.hair_analysis import HairAnalyzer
from fusion.build_output import OutputBuilder
from segmentation.bisenet_segmenter import BiSeNetSegmenter

# Create FastAPI app
app = FastAPI(title="Face Recognition API", version="1.0.0")

# Initialize face identifier
face_identifier = DeepFaceIdentifier()
detector = MediaPipeDetector()
segmenter = BiSeNetSegmenter()
face_analyzer = FaceShapeAnalyzer()
hair_analyzer = HairAnalyzer()
builder = OutputBuilder()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request models
class RegisterRequest(BaseModel):
    customer_id: str
    image_base64: str

class IdentifyRequest(BaseModel):
    image_base64: str


def decode_image(image_base64: str):
    """Decode a base64 image into an OpenCV BGR frame."""
    image_data = base64.b64decode(image_base64)
    image_array = np.frombuffer(image_data, dtype=np.uint8)
    frame = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if frame is None:
        raise ValueError("Unable to decode image")

    return frame


def analyze_frame(frame):
    """Run face detection, identification, and attribute analysis."""
    detection = detector.detect(frame)

    if not detection:
        return {
            "success": False,
            "message": "No face detected in the image",
            "customer_id": None,
            "confidence": 0,
            "match_found": False,
        }

    x1, y1, x2, y2 = detection["bbox"]
    height, width = frame.shape[:2]

    x1 = max(0, min(int(x1), width - 1))
    y1 = max(0, min(int(y1), height - 1))
    x2 = max(0, min(int(x2), width))
    y2 = max(0, min(int(y2), height))

    if x2 <= x1 or y2 <= y1:
        raise ValueError("Invalid face bounding box")

    face_crop = frame[y1:y2, x1:x2]

    if face_crop.size == 0:
        raise ValueError("Unable to crop detected face")

    from deepface import DeepFace

    face_data = face_analyzer.analyze(detection["landmarks"])
    customer_data = face_identifier.identify(face_crop)
    masks = segmenter.segment(face_crop)
    hair_data = hair_analyzer.analyze(masks["hair_mask"])

    # Extract gender
    gender = "unknown"
    try:
        gender_res = DeepFace.analyze(face_crop, actions=['gender'], enforce_detection=False)
        gender = gender_res[0]['dominant_gender']
    except Exception as e:
        print(f"Gender analysis failed: {e}")

    output = builder.build(customer_data, face_data, hair_data, gender=gender)
    output["success"] = True
    output["message"] = customer_data.get(
        "message",
        "Face analysis completed"
    )
    output["match_found"] = customer_data.get("success", False)

    return output

# ==================== API Routes ====================

@app.get("/api/health")
def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "message": "Face Recognition System Running"
    }

@app.post("/api/register")
def register(request: RegisterRequest):
    """
    Register a new user's face
    Request body:
    {
        "customer_id": "user_123",
        "image_base64": "base64_encoded_image_data"
    }
    """
    try:
        if not request.customer_id or not request.image_base64:
            return {
                "status": "error",
                "data": {
                    "success": False,
                    "message": "customer_id and image_base64 are required"
                }
            }
        
        # Decode base64 image
        frame = decode_image(request.image_base64)

        result = face_identifier.register(
            request.customer_id,
            frame
        )
        
        if result["success"]:
            return {
                "status": "success",
                "data": result
            }
        else:
            return {
                "status": "error",
                "data": result
            }
    except Exception as e:
        print(f"Registration error: {str(e)}")
        return {
            "status": "error",
            "data": {
                "success": False,
                "message": f"Registration error: {str(e)}"
            }
        }

@app.post("/api/identify")
def identify(request: IdentifyRequest):
    """
    Identify an existing user's face
    Request body:
    {
        "image_base64": "base64_encoded_image_data"
    }
    """
    try:
        if not request.image_base64:
            return {
                "status": "error",
                "data": {
                    "success": False,
                    "message": "image_base64 is required"
                }
            }
        
        frame = decode_image(request.image_base64)
        result = analyze_frame(frame)
        
        return {
            "status": "success" if result.get("success") else "not_found",
            "data": result
        }
    except Exception as e:
        print(f"Identification error: {str(e)}")
        return {
            "status": "error",
            "data": {
                "success": False,
                "message": f"Identification error: {str(e)}"
            }
        }

@app.post("/api/analyze")
def analyze(request: IdentifyRequest):
    """Analyze an image and return identification plus face/hair predictions."""
    try:
        if not request.image_base64:
            return {
                "status": "error",
                "data": {
                    "success": False,
                    "message": "image_base64 is required"
                }
            }

        frame = decode_image(request.image_base64)
        result = analyze_frame(frame)

        return {
            "status": "success" if result.get("success") else "not_found",
            "data": result
        }
    except Exception as e:
        print(f"Analysis error: {str(e)}")
        return {
            "status": "error",
            "data": {
                "success": False,
                "message": f"Analysis error: {str(e)}"
            }
        }

@app.get("/api/users")
def get_registered_users():
    """List all registered users"""
    try:
        return {
            "status": "success",
            "registered_users": list(face_identifier.database.keys()),
            "total_users": len(face_identifier.database)
        }
    except Exception as e:
        print(f"Error loading users: {str(e)}")
        return {
            "status": "error",
            "message": f"Error loading users: {str(e)}"
        }

# ==================== Static Files ====================

# Mount static files at the end, with explicit path to static directory
static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static')

if os.path.exists(static_dir):
    # Mount to serve index.html and static files
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
    print(f"✅ Static files mounted from: {static_dir}")
else:
    print(f"❌ Warning: Static directory not found at {static_dir}")
