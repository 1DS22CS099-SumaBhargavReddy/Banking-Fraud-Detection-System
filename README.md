# Banking Fraud Detection & Customer Risk Analytics System

A sophisticated, real-time banking fraud detection system powered by Machine Learning (Random Forest) and featuring a premium React-based dashboard for security analysts.

![Dashboard Preview](https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=1200)

## 🚀 Features

- **Real-time Fraud Scoring**: Every transaction is processed through a trained Random Forest model.
- **Dynamic Risk Profiles**: Automated customer risk scoring based on transaction history and demographic data.
- **Interactive Dashboard**: Modern glassmorphism UI with live stats, trend charts, and security alerts.
- **Simulation Engine**: Trigger test transactions (Fraud/Safe) to verify model accuracy in real-time.
- **Analytics Export**: One-click CSV export for further analysis in Power BI or Tableau.
- **Pagination & Optimization**: Handles large datasets efficiently with paginated views for transactions and alerts.

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Recharts, Lucide React, Axios.
- **Backend**: FastAPI (Python), SQLite3, Pandas.
- **Machine Learning**: Scikit-Learn (Random Forest), Joblib, Numpy.
- **Styling**: Modern Vanilla CSS with CSS Variables and Glassmorphism.

## 📋 Prerequisites

- Python 3.8+
- Node.js 18+
- npm or yarn

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd Banking-Fraud-Detection-System
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Load initial data from CSV and train the model
python data_loader.py
python ml_engine.py

# Start the API server
python app.py
```
The backend will run on `http://localhost:8002`.

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The frontend will run on `http://localhost:5173`.

## 🧠 Machine Learning Model

The system uses a Random Forest Classifier trained on over 100,000 transaction records. Key features used for prediction include:
- Transaction Amount (`amt`)
- Time of Day (`hour`)
- Day of Week (`day_of_week`)
- Geographic Distance between customer and merchant (`distance`)
- Spending Category (`category`)
- Customer Gender & City Population

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---
*Built with ❤️ for advanced financial security.*
