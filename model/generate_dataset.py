"""
GradeGuard — Synthetic Dataset Generator
Simulates realistic UB student survey responses.
Run this once to produce student_data.csv
"""

import pandas as pd
import numpy as np

np.random.seed(42)
N = 150  # slightly more than 100 for a richer training set

# --- Generate features -------------------------------------------------------
study_hours       = np.random.normal(loc=4.5, scale=2.0, size=N).clip(0, 12)
attendance        = np.random.normal(loc=70,  scale=18,  size=N).clip(0, 100)
assignments_sub   = np.random.choice([0, 1], size=N, p=[0.25, 0.75])
avg_ca_score      = np.random.normal(loc=55,  scale=15,  size=N).clip(0, 100)
avg_sleep_hours   = np.random.normal(loc=6.5, scale=1.5, size=N).clip(3, 10)

# --- Derive outcome (realistic logic) ----------------------------------------
# Weighted score mimicking what actually predicts passing
score = (
    study_hours    * 3.5 +
    attendance     * 0.4 +
    assignments_sub * 20 +
    avg_ca_score   * 0.6 +
    avg_sleep_hours * 1.5
)

# Add noise so the boundary isn't perfectly clean
noise = np.random.normal(0, 8, size=N)
score += noise

# Threshold chosen so ~65% of students pass (realistic for UB)
threshold = np.percentile(score, 35)
result = (score >= threshold).astype(int)

# --- Build DataFrame ---------------------------------------------------------
df = pd.DataFrame({
    "study_hours_per_week":   np.round(study_hours, 1),
    "attendance_percentage":  np.round(attendance,  1),
    "assignments_submitted":  assignments_sub,
    "average_CA_score":       np.round(avg_ca_score, 1),
    "avg_sleep_hours":        np.round(avg_sleep_hours, 1),
    "result":                 result,
})

out_path = "model/student_data.csv"
df.to_csv(out_path, index=False)
print(f"Dataset saved → {out_path}")
print(df["result"].value_counts().rename({1: "Pass", 0: "Fail"}))
print(df.describe())
