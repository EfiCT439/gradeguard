"""
GradeGuard — Model Trainer
Trains a Decision Tree classifier and saves it as model.pkl
"""

import pandas as pd
import joblib
import json
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

# --- Load data ---------------------------------------------------------------
df = pd.read_csv("model/student_data.csv")

FEATURES = [
    "study_hours_per_week",
    "attendance_percentage",
    "assignments_submitted",
    "average_CA_score",
    "avg_sleep_hours",
]
TARGET = "result"

X = df[FEATURES]
y = df[TARGET]

# --- Split -------------------------------------------------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# --- Train -------------------------------------------------------------------
clf = DecisionTreeClassifier(max_depth=5, random_state=42)
clf.fit(X_train, y_train)

# --- Evaluate ----------------------------------------------------------------
y_pred = clf.predict(X_test)
acc    = accuracy_score(y_test, y_pred)
cm     = confusion_matrix(y_test, y_pred).tolist()

print(f"\n✅ Accuracy: {acc:.2%}")
print(f"Confusion Matrix:\n{cm}")
print(classification_report(y_test, y_pred, target_names=["Fail", "Pass"]))

# --- Save model + metadata ---------------------------------------------------
joblib.dump(clf, "model/model.pkl")

meta = {
    "accuracy":          round(acc, 4),
    "confusion_matrix":  cm,
    "features":          FEATURES,
    "classes":           ["Fail", "Pass"],
}
with open("model/model_meta.json", "w") as f:
    json.dump(meta, f, indent=2)

print("Model saved → model/model.pkl")
print("Metadata saved → model/model_meta.json")
