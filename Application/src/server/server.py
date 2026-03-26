import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any


AZURE_ENDPOINT_URL = "YOUR_URL_ENDPOINT_HERE"
AZURE_API_KEY      = "YOUR_KEY_HERE"
AZURE_DEPLOYMENT   = "YOUR_DEPLOYMENT_NAME_HERE" 


import os

if not AZURE_API_KEY:
    AZURE_API_KEY = os.getenv("AZURE_API_KEY", "")

app = FastAPI(title="Parkinson's Prediction Proxy")

# Allow all origins so the HTML file can call this server from any local port
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    data: list[list[Any]]


@app.get("/")
def health():
    return {"status": "ok", "endpoint": AZURE_ENDPOINT_URL}


@app.post("/predict")
async def predict(body: PredictRequest):
    if not AZURE_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="AZURE_API_KEY is not set. Edit server.py or set the environment variable."
        )

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {AZURE_API_KEY}",
        "azureml-model-deployment": AZURE_DEPLOYMENT,
    }

    async with httpx.AsyncClient(timeout=30) as client:
        try:
            response = await client.post(
                AZURE_ENDPOINT_URL,
                json=body.model_dump(),
                headers=headers,
            )
        except httpx.RequestError as exc:
            raise HTTPException(status_code=502, detail=f"Network error reaching Azure ML: {exc}")

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail=f"Azure ML returned {response.status_code}: {response.text}"
        )

    return response.json()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=3000, reload=True)