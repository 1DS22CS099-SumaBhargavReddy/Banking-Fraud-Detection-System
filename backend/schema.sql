-- Banking Fraud Detection System Schema

-- Customers table derived from transaction data
CREATE TABLE IF NOT EXISTS customers (
    cc_num TEXT PRIMARY KEY,
    first_name TEXT,
    last_name TEXT,
    gender TEXT,
    street TEXT,
    city TEXT,
    state TEXT,
    zip TEXT,
    lat REAL,
    long REAL,
    city_pop INTEGER,
    job TEXT,
    dob TEXT,
    risk_score REAL DEFAULT 0.0,
    risk_level TEXT DEFAULT 'Low'
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    trans_num TEXT PRIMARY KEY,
    cc_num TEXT,
    trans_date_trans_time TEXT,
    merchant TEXT,
    category TEXT,
    amt REAL,
    unix_time INTEGER,
    merch_lat REAL,
    merch_long REAL,
    is_fraud INTEGER DEFAULT 0,
    fraud_probability REAL DEFAULT 0.0,
    FOREIGN KEY (cc_num) REFERENCES customers(cc_num)
);

-- Fraud Alerts table for the dashboard
CREATE TABLE IF NOT EXISTS fraud_alerts (
    alert_id INTEGER PRIMARY KEY AUTOINCREMENT,
    trans_num TEXT,
    alert_type TEXT,
    severity TEXT,
    status TEXT DEFAULT 'Open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trans_num) REFERENCES transactions(trans_num)
);

-- Monthly Trends View
CREATE VIEW IF NOT EXISTS monthly_trends AS
SELECT 
    strftime('%Y-%m', trans_date_trans_time) as month,
    COUNT(*) as total_transactions,
    SUM(amt) as total_volume,
    SUM(is_fraud) as fraud_count,
    (SUM(is_fraud) * 100.0 / COUNT(*)) as fraud_rate
FROM transactions
GROUP BY month;
