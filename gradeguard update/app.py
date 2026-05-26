"""
GradeGuard — Flask Backend
Routes: GET /  →  main form page
        POST /predict  →  JSON prediction response
        GET  /about    →  about page
"""

from flask import Flask, render_template, request, jsonify
import joblib
import json
import numpy as np
import os

app = Flask(__name__)

# --- Load model + metadata at startup ----------------------------------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model", "model.pkl")
META_PATH  = os.path.join(os.path.dirname(__file__), "model", "model_meta.json")

clf  = joblib.load(MODEL_PATH)
with open(META_PATH) as f:
    meta = json.load(f)

FEATURES = meta["features"]

# --- Routes ------------------------------------------------------------------

@app.route("/")
def index():
    return render_template("index.html", accuracy=round(meta["accuracy"] * 100, 1))



@app.route("/timetable")
def timetable():
    return render_template("timetable.html")


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        # Validate and extract
        study_hours   = float(data["study_hours_per_week"])
        attendance    = float(data["attendance_percentage"])
        assignments   = int(data["assignments_submitted"])
        ca_score      = float(data["average_CA_score"])
        sleep_hours   = float(data["avg_sleep_hours"])

        # Basic range checks
        errors = []
        if not (0 <= study_hours <= 24):
            errors.append("Study hours must be between 0 and 24.")
        if not (0 <= attendance <= 100):
            errors.append("Attendance must be between 0 and 100.")
        if assignments not in (0, 1):
            errors.append("assignments_submitted must be 0 or 1.")
        if not (0 <= ca_score <= 100):
            errors.append("CA score must be between 0 and 100.")
        if not (0 <= sleep_hours <= 24):
            errors.append("Sleep hours must be between 0 and 24.")
        if errors:
            return jsonify({"success": False, "errors": errors}), 400

        import pandas as pd
        features = pd.DataFrame([{
            "study_hours_per_week":  study_hours,
            "attendance_percentage": attendance,
            "assignments_submitted": assignments,
            "average_CA_score":      ca_score,
            "avg_sleep_hours":       sleep_hours,
        }])

        prediction    = clf.predict(features)[0]         # 0=Fail, 1=Pass
        probabilities = clf.predict_proba(features)[0]   # [p_fail, p_pass]

        label      = "Pass" if prediction == 1 else "At Risk"
        confidence = round(float(probabilities[prediction]) * 100, 1)

        # Build a brief personalised tip
        tips = []
        if study_hours < 3:
            tips.append("Try to study at least 3–4 hours per week.")
        if attendance < 60:
            tips.append("Attend more classes — aim for at least 70%.")
        if assignments == 0:
            tips.append("Submit your assignments; they carry significant weight.")
        if ca_score < 50:
            tips.append("Work on improving your CA scores before the exam.")
        if sleep_hours < 6:
            tips.append("Get more sleep — rest improves memory and focus.")

        return jsonify({
            "success":    True,
            "label":      label,
            "confidence": confidence,
            "tips":       tips,
        })

    except (KeyError, ValueError, TypeError) as e:
        return jsonify({"success": False, "errors": [str(e)]}), 400


# --- Health check (useful for Render) ----------------------------------------
@app.route("/health")
def health():
    return jsonify({"status": "ok", "model_accuracy": meta["accuracy"]})


if __name__ == "__main__":
    app.run(debug=True)
