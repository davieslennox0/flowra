import uuid

from fastapi import APIRouter, HTTPException, Request, Response

router = APIRouter()

# Mock relay: stores blobs in memory keyed by a generated blobId. Swap for a
# real Walrus mainnet publisher/aggregator (WALRUS_PUBLISHER_URL /
# WALRUS_AGGREGATOR_URL — see https://docs.walrus.site) before submission.
_blobs: dict[str, bytes] = {}


@router.post("/store")
async def store(request: Request):
    body = await request.body()
    blob_id = "0x" + uuid.uuid4().hex + uuid.uuid4().hex  # 64 hex chars = bytes32
    _blobs[blob_id] = body
    return {"blobId": blob_id}


@router.get("/fetch/{blob_id}")
def fetch(blob_id: str):
    blob = _blobs.get(blob_id)
    if blob is None:
        raise HTTPException(status_code=404, detail="Blob not found")
    return Response(content=blob, media_type="application/octet-stream")
