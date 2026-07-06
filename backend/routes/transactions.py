import time

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

# In-memory transaction log standing in for a real chain indexer (one isn't
# wired up yet since no contracts are deployed). In production this would be
# populated by a worker listening for PaymentRouter `Payment` events on Arc.
_transactions: list[dict] = []


class RecordTransactionRequest(BaseModel):
    sender_address: str
    recipient_address: str
    sender_handle: str
    recipient_handle: str
    amount: float
    note: str = ""
    encrypted: bool = False
    blob_id: str = ""


@router.post("")
def record_transaction(req: RecordTransactionRequest):
    txn = {
        "id": str(len(_transactions) + 1),
        "sender_address": req.sender_address,
        "recipient_address": req.recipient_address,
        "sender_handle": req.sender_handle,
        "recipient_handle": req.recipient_handle,
        "amount": req.amount,
        "note": req.note,
        "encrypted": req.encrypted,
        "blob_id": req.blob_id,
        "timestamp": int(time.time() * 1000),
    }
    _transactions.append(txn)
    return txn


@router.get("/{address}")
def list_transactions(address: str):
    result = []
    for txn in _transactions:
        if txn["sender_address"] == address:
            result.append(
                {
                    "id": txn["id"],
                    "direction": "out",
                    "amount": txn["amount"],
                    "counterparty": txn["recipient_handle"],
                    "note": txn["note"],
                    "encrypted": txn["encrypted"],
                    "blobId": txn["blob_id"],
                    "timestamp": txn["timestamp"],
                }
            )
        elif txn["recipient_address"] == address:
            result.append(
                {
                    "id": txn["id"],
                    "direction": "in",
                    "amount": txn["amount"],
                    "counterparty": txn["sender_handle"],
                    "note": txn["note"],
                    "encrypted": txn["encrypted"],
                    "blobId": txn["blob_id"],
                    "timestamp": txn["timestamp"],
                }
            )
    result.sort(key=lambda t: t["timestamp"], reverse=True)
    return result
