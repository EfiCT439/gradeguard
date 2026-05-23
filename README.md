# 🎓 GradeGuard — UB Academic Performance Predictor

A web-based AI tool that predicts whether a University of Buea student is likely to **Pass** or is **At Risk** of failing the semester, based on their academic indicators.

> Built by **Efi Agbor Johnson Tanyi** (CT25A439) · Computer Engineering · University of Buea

---

## 🚀 Features

- 🔮 ML-powered Pass / At Risk prediction (Decision Tree Classifier)
- 💡 Personalised recommendations for at-risk students
- 📋 Session history of past predictions
- 🐳 Dockerized & CI/CD ready
- 🌐 Deployable to Render.com for free

---

## 🗂️ Project Structure

```
gradeguard/
├── app.py                    # Flask backend (routes & prediction logic)
├── requirements.txt
├── Dockerfile
├── .github/
│   └── workflows/
│       └── ci.yml            # GitHub Actions CI pipeline
├── model/
│   ├── generate_dataset.py   # Synthetic dataset generator
│   ├── train_model.py        # ML model trainer
│   ├── student_data.csv      # Dataset (generated or real survey data)
│   ├── model.pkl             # Trained model (generated, not committed)
│   └── model_meta.json       # Accuracy + metadata
├── templates/
│   ├── index.html            # Main prediction page
│   └── about.html            # About page
├── static/
│   ├── css/style.css
│   └── js/app.js
└── tests/
    └── test_app.py           # Pytest test suite
```

---

## ⚙️ Local Setup

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/gradeguard.git
cd gradeguard

# 2. Install dependencies
pip install -r requirements.txt

# 3. Generate dataset and train model
python model/generate_dataset.py
python model/train_model.py

# 4. Run the app
python app.py
# Visit http://localhost:5000
```

---

## 🧪 Running Tests

```bash
pip install pytest
pytest tests/ -v
```

---

## 🐳 Docker

```bash
# Build image
docker build -t gradeguard .

# Run container
docker run -p 5000:5000 gradeguard
```

---

## 🌐 Deploying to Render.com

1. Push your code to GitHub (make sure `model.pkl` is included — remove it from `.gitignore` or run training before deployment)
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Settings:
   - **Environment**: Docker
   - **Build Command**: *(leave empty — Dockerfile handles it)*
   - **Start Command**: *(leave empty — CMD in Dockerfile handles it)*
   - **Port**: `5000`
5. Click **Deploy**

---

## 📊 ML Model Details

| Field | Value |
|---|---|
| Algorithm | Decision Tree Classifier |
| Features | Study hours, Attendance %, Assignments submitted, CA Score, Sleep hours |
| Target | Pass (1) / Fail (0) |
| Accuracy | ~86.67% |
| Library | scikit-learn |

---

## 🔄 Replacing Synthetic Data with Real Survey Data

Once you collect real responses via Google Form:

1. Export the responses as `student_data.csv`
2. Ensure column names match exactly:
   - `study_hours_per_week`, `attendance_percentage`, `assignments_submitted`, `average_CA_score`, `avg_sleep_hours`, `result`
3. Place it at `model/student_data.csv`
4. Re-run: `python model/train_model.py`
5. Redeploy

---

## 📋 SWEBOK Coverage

| Knowledge Area | How it's covered |
|---|---|
| Software Construction Fundamentals | Modular architecture (web module + ML module) |
| Managing Construction | GitHub Projects board, coding standards |
| Practical Considerations | Unit tests (pytest), error handling |
| Construction Technologies | ML model (scikit-learn), REST API (Flask) |
| Software Construction Tools | Docker, GitHub Actions, Render.com |
