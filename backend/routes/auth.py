import os
import uuid

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

CIRCLE_API_KEY = os.environ.get("CIRCLE_API_KEY")


class GoogleLoginRequest(BaseModel):
    idToken: str


@router.post("/google")
def google_login(req: GoogleLoginRequest):
    # TODO before submission: verify req.idToken with Google, then call
    # Circle's User-Controlled Wallets API (createUser + createChallenge)
    # using CIRCLE_API_KEY to get a real userToken/encryptionKey/challengeId.
    # Mocked here since CIRCLE_API_KEY isn't configured in this environment.
    if not CIRCLE_API_KEY:
        return {
            "userToken": f"mock-user-token-{uuid.uuid4().hex[:8]}",
            "encryptionKey": f"mock-encryption-key-{uuid.uuid4().hex[:8]}",
            "challengeId": f"mock-challenge-{uuid.uuid4().hex[:8]}",
        }
    raise NotImplementedError("Real Circle Programmable Wallets integration not yet wired up")
