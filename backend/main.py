import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routes.interview import router as interview_router

load_dotenv()

app = FastAPI(
    title="AI Interview Agent API",
    description="Adaptive Technical Interview Agent powered by Google Gemini",
    version="1.0.0"
)

# Configure CORS so React frontend can seamlessly communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(interview_router)

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "AI Interview Agent FastAPI Backend",
        "has_gemini_key": bool(os.getenv("GEMINI_API_KEY"))
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
