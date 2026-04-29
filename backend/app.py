from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3
import pandas as pd
import joblib
import numpy as np
from datetime import datetime
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)

DB_PATH = os.path.join(SCRIPT_DIR, "banking_fraud.db")
MODEL_PATH = os.path.join(SCRIPT_DIR, "fraud_model.joblib")

app = FastAPI(title="Banking Fraud Detection API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db_connection():
    print(f"Connecting to DB at: {DB_PATH}")
    if not os.path.exists(DB_PATH):
        print("ERROR: DB file not found!")
    conn = sqlite3.connect(DB_PATH, timeout=20.0)
    conn.execute('PRAGMA journal_mode=WAL;')
    conn.row_factory = sqlite3.Row
    return conn

@app.get("/")
async def root():
    return {"status": "ok", "message": "Banking Fraud Detection API is running"}

class TransactionSimulation(BaseModel):
    cc_num: str
    merchant: str
    category: str
    amt: float
    lat: float
    long: float
    merch_lat: float
    merch_long: float
    gender: str = "M"
    city_pop: int = 1000

@app.get("/api/stats")
async def get_stats():
    print("Received request for /api/stats")
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        stats = {}
        
        # Total Transactions
        cursor.execute("SELECT COUNT(*) FROM transactions")
        count_row = cursor.fetchone()
        stats['total_transactions'] = count_row[0] if count_row else 0
        print(f"Total transactions: {stats['total_transactions']}")
        
        # Fraud Rate
        cursor.execute("SELECT SUM(is_fraud) FROM transactions")
        fraud_row = cursor.fetchone()
        fraud_count = (fraud_row[0] if fraud_row and fraud_row[0] is not None else 0)
        stats['total_fraud'] = fraud_count
        stats['fraud_rate'] = (fraud_count / stats['total_transactions']) * 100 if stats['total_transactions'] > 0 else 0
        
        # Active Alerts
        cursor.execute("SELECT COUNT(*) FROM fraud_alerts WHERE status = 'Open'")
        alert_row = cursor.fetchone()
        stats['active_alerts'] = alert_row[0] if alert_row else 0
        
        # Total Volume
        cursor.execute("SELECT SUM(amt) FROM transactions")
        vol_row = cursor.fetchone()
        stats['total_volume'] = vol_row[0] if vol_row and vol_row[0] is not None else 0
        
        conn.close()
        return stats
    except Exception as e:
        print(f"ERROR in get_stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions")
async def get_transactions(limit: int = 50, offset: int = 0):
    conn = get_db_connection()
    query = "SELECT * FROM transactions ORDER BY unix_time DESC LIMIT ? OFFSET ?"
    df = pd.read_sql_query(query, conn, params=(limit, offset))
    conn.close()
    return df.to_dict(orient="records")

@app.get("/api/alerts")
async def get_alerts(limit: int = 20, offset: int = 0):
    conn = get_db_connection()
    query = """
        SELECT a.*, t.amt, t.merchant, t.category, t.trans_date_trans_time, t.is_fraud
        FROM fraud_alerts a 
        JOIN transactions t ON a.trans_num = t.trans_num 
        WHERE a.status = 'Open'
        ORDER BY a.created_at DESC
        LIMIT ? OFFSET ?
    """
    df = pd.read_sql_query(query, conn, params=(limit, offset))
    conn.close()
    return df.to_dict(orient="records")

@app.get("/api/customers")
async def get_customers(limit: int = 50, offset: int = 0):
    conn = get_db_connection()
    query = "SELECT * FROM customers ORDER BY risk_score DESC LIMIT ? OFFSET ?"
    df = pd.read_sql_query(query, conn, params=(limit, offset))
    conn.close()
    return df.to_dict(orient="records")

@app.post("/api/simulate")
async def simulate_transaction(data: TransactionSimulation):
    print(f"Received simulation request: {data}")
    try:
        if not os.path.exists(MODEL_PATH):
            raise Exception("ML Model not trained.")
        
        from ml_engine import predict_fraud, calculate_distance
        
        now = datetime.now()
        hour = now.hour
        day_of_week = now.weekday()
        distance = calculate_distance(data.lat, data.long, data.merch_lat, data.merch_long)
        
        # Get customer info for better prediction
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT gender, city_pop FROM customers WHERE cc_num = ?", (data.cc_num,))
        cust_info = cursor.fetchone()
        
        gender = data.gender
        city_pop = data.city_pop
        
        if cust_info:
            gender = cust_info['gender']
            city_pop = cust_info['city_pop']
        
        prediction, probability = predict_fraud(data.amt, hour, day_of_week, distance, data.category, gender, city_pop)
        
        trans_num = f"SIM_{now.strftime('%Y%m%d%H%M%S')}"
        
        # Save to DB
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO transactions (trans_num, cc_num, trans_date_trans_time, merchant, category, amt, unix_time, merch_lat, merch_long, is_fraud)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (trans_num, data.cc_num, now.strftime('%Y-%m-%d %H:%M:%S'), data.merchant, data.category, data.amt, int(now.timestamp()), data.merch_lat, data.merch_long, prediction))
        
        if prediction == 1:
            cursor.execute("""
                INSERT INTO fraud_alerts (trans_num, alert_type, severity)
                VALUES (?, ?, ?)
            """, (trans_num, 'Real-time Simulation Flag', 'Critical'))
            
        conn.commit()
        conn.close()
        
        return {
            "trans_num": trans_num,
            "is_fraud": prediction,
            "probability": probability,
            "message": "Fraud Detected!" if prediction == 1 else "Legitimate Transaction"
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

from fastapi.responses import FileResponse

@app.get("/api/analytics/export")
async def export_analytics():
    conn = get_db_connection()
    query = """
        SELECT t.*, c.first_name, c.last_name, c.gender, c.city, c.state, c.job 
        FROM transactions t 
        JOIN customers c ON t.cc_num = c.cc_num
    """
    df = pd.read_sql_query(query, conn)
    conn.close()
    
    export_dir = os.path.join(SCRIPT_DIR, "exports")
    os.makedirs(export_dir, exist_ok=True)
    export_path = os.path.join(export_dir, "analytics_export.csv")
    df.to_csv(export_path, index=False)
    
    return FileResponse(
        path=export_path, 
        filename="banking_fraud_analytics.csv",
        media_type='text/csv'
    )

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.environ.get("PORT", 8002))
    uvicorn.run(app, host="0.0.0.0", port=port)
