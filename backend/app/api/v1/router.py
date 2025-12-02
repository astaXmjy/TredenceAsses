"""
Main API router that combines all endpoints
"""
from fastapi import APIRouter

from app.api.v1.rooms import router as rooms_router
from app.api.v1.autocomplete import router as autocomplete_router

api_router = APIRouter()

# Include all routers
api_router.include_router(rooms_router)
api_router.include_router(autocomplete_router)