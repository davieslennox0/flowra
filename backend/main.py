from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import handles, transactions, walrus_relay, savings, auth

app = FastAPI(title="Flowra API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(auth.router, prefix="/auth")
app.include_router(handles.router, prefix="/handles")
app.include_router(transactions.router, prefix="/txns")
app.include_router(walrus_relay.router, prefix="/walrus")
app.include_router(savings.router, prefix="/savings")


@app.get("/health")
def health():
    return {"status": "ok"}
