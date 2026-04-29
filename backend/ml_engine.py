import pandas as pd
import numpy as np
import sqlite3
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, f1_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(SCRIPT_DIR, "banking_fraud.db")
MODEL_PATH = os.path.join(SCRIPT_DIR, "fraud_model.joblib")
ENCODER_PATH = os.path.join(SCRIPT_DIR, "category_encoder.joblib")
GENDER_ENCODER_PATH = os.path.join(SCRIPT_DIR, "gender_encoder.joblib")

def calculate_distance(lat1, lon1, lat2, lon2):
    return np.sqrt((lat1 - lat2)**2 + (lon1 - lon2)**2)

def train_model():
    print("Loading data for training...")
    conn = sqlite3.connect(DB_PATH)
    
    # Join transactions with customer info for better features
    query = """
        SELECT t.*, c.lat as cust_lat, c.long as cust_long, c.gender, c.job, c.city_pop
        FROM transactions t
        JOIN customers c ON t.cc_num = c.cc_num
    """
    df = pd.read_sql_query(query, conn)
    conn.close()

    print("Feature Engineering...")
    # Convert timestamp to datetime
    df['trans_date_trans_time'] = pd.to_datetime(df['trans_date_trans_time'])
    df['hour'] = df['trans_date_trans_time'].dt.hour
    df['day_of_week'] = df['trans_date_trans_time'].dt.dayofweek
    
    # Calculate distance
    df['distance'] = calculate_distance(df['cust_lat'], df['cust_long'], df['merch_lat'], df['merch_long'])
    
    # Encode categorical features
    le_cat = LabelEncoder()
    df['category_enc'] = le_cat.fit_transform(df['category'])
    joblib.dump(le_cat, ENCODER_PATH)

    le_gender = LabelEncoder()
    df['gender_enc'] = le_gender.fit_transform(df['gender'])
    joblib.dump(le_gender, GENDER_ENCODER_PATH)

    # Features and Target
    features = ['amt', 'hour', 'day_of_week', 'distance', 'category_enc', 'gender_enc', 'city_pop']
    X = df[features]
    y = df['is_fraud']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print(f"Training Random Forest on {len(X_train)} samples...")
    model = RandomForestClassifier(n_estimators=100, random_state=42, class_weight='balanced')
    model.fit(X_train, y_train)

    print("Evaluating Model...")
    y_pred = model.predict(X_test)
    print(classification_report(y_test, y_pred))
    
    score = f1_score(y_test, y_pred)
    print(f"F1 Score: {score:.4f}")

    print(f"Saving model to {MODEL_PATH}...")
    joblib.dump(model, MODEL_PATH)
    print("Model Training Complete!")

def predict_fraud(amt, hour, day_of_week, distance, category, gender, city_pop):
    model = joblib.load(MODEL_PATH)
    le_cat = joblib.load(ENCODER_PATH)
    le_gender = joblib.load(GENDER_ENCODER_PATH)
    
    try:
        cat_enc = le_cat.transform([category])[0]
    except:
        cat_enc = 0 
        
    try:
        gender_enc = le_gender.transform([gender])[0]
    except:
        gender_enc = 0

    features = np.array([[amt, hour, day_of_week, distance, cat_enc, gender_enc, city_pop]])
    prob = model.predict_proba(features)[0][1]
    prediction = 1 if prob > 0.5 else 0
    
    return int(prediction), float(prob)

if __name__ == "__main__":
    if os.path.exists(DB_PATH):
        train_model()
    else:
        print("Error: Database not found. Run data_loader.py first.")
