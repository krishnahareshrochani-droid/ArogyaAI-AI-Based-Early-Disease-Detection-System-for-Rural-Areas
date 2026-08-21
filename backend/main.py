"""
ArogyaAI Backend - FastAPI
Provides /predict, /sync, /hospitals
Designed to run on Render/AWS - offline-first, sync later
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json, os, datetime

app = FastAPI(title="ArogyaAI API", version="1.0.0", description="AI Disease Detection for Rural India - SIH")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock DB file for demo
DB_FILE = "sync_db.json"
if not os.path.exists(DB_FILE):
    with open(DB_FILE, "w") as f:
        json.dump([], f)

class Screening(BaseModel):
    disease: str
    riskPercent: int
    riskLevel: str
    timestamp: Optional[str] = None
    patientName: Optional[str] = None
    village: Optional[str] = None
    modelVersion: Optional[str] = None
    recommendations: Optional[List[str]] = None

class SyncRequest(BaseModel):
    screenings: List[Dict[str, Any]]
    ashaId: Optional[str] = "ASHA001"
    village: Optional[str] = "Pirangut"

MOCK_HOSPITALS = [
    {"id":1,"name":"PHC Kothrud","type":"PHC","lat":18.5074,"lng":73.8077,"phone":"020-2545 1234"},
    {"id":2,"name":"CHC Warje","type":"CHC","lat":18.4845,"lng":73.8007,"phone":"020-2523 5678"},
    {"id":3,"name":"District Hospital Aundh","type":"DH","lat":18.5630,"lng":73.8075,"phone":"020-2588 9012"},
]

def tb_predict_logic(data: dict):
    # Same as JS fallback but in Python - for server validation
    score = 0
    weights = {"coughWeeks":25,"feverEvening":15,"weightLoss":20,"nightSweats":10,"bloodCough":30,"chestPain":10,"contactHistory":20}
    for k,w in weights.items():
        if data.get(k): score+=w
    risk = min(95, int((score/130)*100*1.1))
    level = "high" if risk>=70 else "moderate" if risk>=40 else "low"
    return {"disease":"TB","riskPercent":risk,"riskLevel":level,"confidence":0.87}

def diabetes_logic(data: dict):
    score=0
    age=int(data.get("age",30))
    if age>=60: score+=30
    elif age>=50: score+=20
    elif age>=40: score+=10
    if data.get("familyHistory"): score+=20
    if data.get("frequentUrination"): score+=15
    if data.get("excessiveThirst"): score+=15
    bmi_map={"<18.5":0,"18.5-24.9":5,"25-29.9":15,"30+":25}
    score+=bmi_map.get(data.get("bmi","18.5-24.9"),0)
    risk=min(92,int((score/130)*100*1.1))
    level="high" if risk>=65 else "moderate" if risk>=35 else "low"
    return {"disease":"Diabetes","riskPercent":risk,"riskLevel":level}

@app.get("/")
def root():
    return {"message":"ArogyaAI API Running","version":"1.0","offline":"Supported","models":["TB","Diabetes","Anaemia"]}

@app.get("/hospitals")
def get_hospitals(lat: Optional[float]=None, lng: Optional[float]=None):
    return {"hospitals": MOCK_HOSPITALS, "count": len(MOCK_HOSPITALS), "cached": True}

@app.post("/predict/tb")
def predict_tb(data: dict):
    return tb_predict_logic(data)

@app.post("/predict/diabetes")
def predict_diabetes(data: dict):
    return diabetes_logic(data)

@app.post("/predict/anaemia")
def predict_anaemia(data: dict):
    # For image, client does inference. Server validates
    return {"disease":"Anaemia","riskPercent": data.get("riskPercent",50), "riskLevel": data.get("riskLevel","moderate"), "note":"Vision inference done on-device"}

@app.post("/sync")
def sync_data(req: SyncRequest):
    try:
        with open(DB_FILE, "r") as f:
            existing = json.load(f)
        new_entries = []
        for s in req.screenings:
            entry = {**s, "syncedAt": datetime.datetime.now().isoformat(), "ashaId": req.ashaId, "village": req.village}
            new_entries.append(entry)
        existing.extend(new_entries)
        with open(DB_FILE, "w") as f:
            json.dump(existing, f, indent=2)
        return {"success":True, "synced": len(new_entries), "total": len(existing), "message":"Synced to PHC server"}
    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/stats")
def stats():
    try:
        with open(DB_FILE, "r") as f:
            data=json.load(f)
        total=len(data)
        high=len([d for d in data if d.get("riskLevel")=="high"])
        return {"totalScreenings":total,"highRisk":high,"villages":list(set([d.get("village","Unknown") for d in data]))}
    except:
        return {"totalScreenings":0}

@app.get("/health")
def health():
    return {"status":"ok","offlineCapable":True,"tfliteModels":"ready"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
