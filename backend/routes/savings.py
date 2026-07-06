import os

from fastapi import APIRouter

router = APIRouter()

MOCK_APY_BPS = int(os.environ.get("MOCK_APY_BPS", "420"))


@router.get("/apy")
def apy():
    return {"apy": MOCK_APY_BPS / 100}


@router.get("/{address}")
def savings_for_address(address: str):
    # Real principal/earned/depositTime live on-chain in FlowraSavings
    # (contracts/FlowraSavings.sol) and are read directly via viem in
    # lib/savings.ts. This endpoint is a placeholder for a future indexer
    # cache and currently has nothing to serve.
    return {"principal": 0, "earned": 0, "depositTime": None}
