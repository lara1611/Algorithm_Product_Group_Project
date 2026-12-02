from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.services.map import lifespan

app = FastAPI(
    title="A* Visualiser API",
    description=(
        "API for the A* Visualiser route optimisation and algorithm "
        "benchmarking application."
    ),
    version="0.1.0",
    lifespan=lifespan,
)

# Allow requests from the React development server (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(router, prefix="/api")
