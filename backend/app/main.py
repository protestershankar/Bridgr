from fastapi import FastAPI

app = FastAPI(title="Bridgr API")

@app.get("/")
def root():
    return {"message": "Bridgr API running"}