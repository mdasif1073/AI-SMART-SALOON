# AI SmartMirror Skin Analysis Backend

This service wraps the notebook procedures from `Skinanalysis.ipynb` and `Acneprone_severity.ipynb` behind a FastAPI endpoint.

## Run

```bash
cd backend
/opt/homebrew/bin/python3.10 -m venv venv310
source venv310/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The frontend calls `http://localhost:8000/analyze/skin` by default. Override it with:

```bash
NEXT_PUBLIC_SKIN_API_URL=http://localhost:8000
```

## Endpoint

`POST /analyze/skin`

Multipart fields:
- `image`: face image
- `age_group`: optional, defaults to `19-25`
- `sensitivity`: optional, defaults to `No`

The API returns skin type, pigmentation, dark circle result, acne severity from `best.pt`, ingredient suggestions from `Skincare Treatment Dataset.csv`, and product matches from `skincare_products_clean.csv`.
