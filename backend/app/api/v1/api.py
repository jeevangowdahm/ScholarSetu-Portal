from fastapi import APIRouter
from backend.app.api.v1.endpoints import (
    auth,
    schemes,
    eligibility,
    shortlist,
    student,
    applications,
    vault,
    saarthi,
    misc,
    colleges
)

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(schemes.router)
api_router.include_router(eligibility.router)
api_router.include_router(shortlist.router)
api_router.include_router(shortlist.shortlist_alias)
api_router.include_router(student.router)
api_router.include_router(applications.router)
api_router.include_router(vault.router)
api_router.include_router(saarthi.router)
api_router.include_router(misc.router)
api_router.include_router(colleges.router)
