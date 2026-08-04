# GharValue — Indian House Price Predictor 🏠✨

GharValue is a full-stack web application that predicts residential property prices across 78+ Indian cities using a machine learning model (`RandomForestRegressor`).

---

## 🚀 Tech Stack

- **Frontend**: React (Vite) + Tailwind CSS + Lucide Icons + Recharts
- **Backend**: Python + Flask REST API
- **Machine Learning**: scikit-learn `RandomForestRegressor` (150 decision trees)
- **Database**: SQLite (local prediction history)

---

## 🛠️ Project Structure

```
gharvalue/
├── backend/
│   ├── app.py                  # Flask entry point & model loading
│   ├── requirements.txt        # Python dependencies
│   ├── model/                  # Trained ML model & encoder pickles
│   ├── routes/                 # API endpoints (/api/predict, /api/history, etc.)
│   └── utils/                  # Database utilities
└── frontend/
    ├── src/
    │   ├── pages/              # Landing, Predict, History, About
    │   ├── components/         # Navbar, Footer, ResultSection, etc.
    │   └── services/           # API integration layer
    ├── package.json
    └── vite.config.js
```

---

## ⚡ Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```
Backend runs at `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## 📊 ML Features & Inputs
- **City**: 78 Indian cities + "Other" fallback with auto-filled coordinates
- **BHK / RK**: Number of bedrooms (1–10)
- **Built-up Area**: Square feet
- **Listing Details**: Posted by (Owner / Dealer / Builder), Resale status, RERA approval status, Under construction status
