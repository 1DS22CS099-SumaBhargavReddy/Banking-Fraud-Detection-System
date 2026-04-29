import pandas as pd
import sqlite3
import os
from datetime import datetime

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(os.path.dirname(SCRIPT_DIR), "credit_card_transactions.csv")
DB_PATH = os.path.join(SCRIPT_DIR, "banking_fraud.db")
SCHEMA_PATH = os.path.join(SCRIPT_DIR, "schema.sql")

def load_data():
    if not os.path.exists(CSV_PATH):
        print(f"Error: CSV file not found at {CSV_PATH}")
        return

    print("Initializing Database...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Create tables
    cursor.execute("DROP TABLE IF EXISTS fraud_alerts")
    cursor.execute("DROP TABLE IF EXISTS transactions")
    cursor.execute("DROP TABLE IF EXISTS customers")
    
    with open(SCHEMA_PATH, 'r') as f:
        cursor.executescript(f.read())
    
    print("Reading CSV (Sampling 100,000 rows)...")
    # Using chunksize or just sampling for speed
    df = pd.read_csv(CSV_PATH, nrows=100000)

    print("Processing Customers...")
    # Get unique customers based on cc_num
    customers = df[['cc_num', 'first', 'last', 'gender', 'street', 'city', 'state', 'zip', 'lat', 'long', 'city_pop', 'job', 'dob']].drop_duplicates('cc_num')
    customers.columns = ['cc_num', 'first_name', 'last_name', 'gender', 'street', 'city', 'state', 'zip', 'lat', 'long', 'city_pop', 'job', 'dob']
    
    # Add random risk scores for demonstration
    import numpy as np
    customers['risk_score'] = np.random.uniform(0.1, 0.9, size=len(customers))
    customers['risk_level'] = customers['risk_score'].apply(lambda x: 'High' if x > 0.7 else 'Low')
    
    customers.to_sql('customers', conn, if_exists='append', index=False)

    print("Processing Transactions...")
    transactions = df[['trans_num', 'cc_num', 'trans_date_trans_time', 'merchant', 'category', 'amt', 'unix_time', 'merch_lat', 'merch_long', 'is_fraud']]
    transactions.to_sql('transactions', conn, if_exists='append', index=False)

    # Generate some alerts for the dashboard if is_fraud is 1
    print("Generating Initial Alerts...")
    fraudulent = transactions[transactions['is_fraud'] == 1]
    for _, row in fraudulent.iterrows():
        cursor.execute("""
            INSERT INTO fraud_alerts (trans_num, alert_type, severity, status)
            VALUES (?, ?, ?, ?)
        """, (row['trans_num'], 'Machine Learning Flag', 'High', 'Open'))

    conn.commit()
    conn.close()
    print("Data Loading Complete!")

if __name__ == "__main__":
    load_data()
