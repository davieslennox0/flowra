from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

# In-memory cache for instant resolution. The on-chain HandleRegistry
# (contracts/HandleRegistry.sol) is the source of truth; PaymentRouter.send()
# resolves against it directly, not this cache.
_handles: dict[str, str] = {}


class RegisterRequest(BaseModel):
    handle: str
    address: str


@router.post("/register")
def register(req: RegisterRequest):
    clean = req.handle.lstrip("@").lower()
    if clean in _handles and _handles[clean] != req.address:
        raise HTTPException(status_code=409, detail="Handle taken")
    _handles[clean] = req.address
    return {"handle": clean, "address": req.address}


@router.get("/resolve/{handle}")
def resolve(handle: str):
    clean = handle.lstrip("@").lower()
    address = _handles.get(clean)
    if not address:
        raise HTTPException(status_code=404, detail="Handle not found")
    return {"address": address}
