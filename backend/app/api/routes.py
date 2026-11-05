from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "message": "A* Visualiser API is running!"}


@router.post("/route")
async def calculate_route() -> None:
    raise HTTPException(
        status_code=501,
        detail="Route calculation has not been implemented yet.",
    )


@router.post("/compare")
async def compare_algorithm() -> None:
    raise HTTPException(
        status_code=501,
        detail="Algorithm comparison has not been implemented yet.",
    )
