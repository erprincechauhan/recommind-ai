# recommind-ai/backend/main.py

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.api.routes import router
from backend.engine import RecomMindEngine

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Determine the seed dataset path relative to this file
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(base_dir, "..", "dataset", "seed", "resources.json")
    
    # Initialize RecomMind Engine
    print(f"Initializing RecomMind AI Engine with dataset: {dataset_path}")
    engine = RecomMindEngine(seed_dataset_path=dataset_path)
    app.state.engine = engine
    print("RecomMind AI Engine successfully fitted and cached in memory.")
    yield
    # Clean up if needed
    print("Shutting down RecomMind AI backend.")

app = FastAPI(
    title="RecomMind AI API",
    description="Backend API for AI-Powered Learning Resource Recommendation System",
    version="3.0",
    lifespan=lifespan
)

# Enable CORS for frontend local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict in production, but allow all for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(router)

if __name__ == "__main__":
    import uvicorn
    # Allow running directly via python main.py
    uvicorn.run("main:app", host="127.0.0.1", port=8001, reload=True)
