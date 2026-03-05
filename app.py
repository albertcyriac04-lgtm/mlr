"""
Income Prediction API — Flask Backend
Multiple Linear Regression model predicting employee income
based on age and years of experience.
"""

import os
import numpy as np
import pandas as pd
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, mean_squared_error

app = Flask(__name__)
CORS(app)

# ── Global model state ────────────────────────────────────────────────
model = None
model_info = {}


def train_model():
    """Train the Multiple Linear Regression model on startup."""
    global model, model_info

    csv_path = os.path.join(os.path.dirname(__file__), "employee_income.csv")
    data = pd.read_csv(csv_path)

    X = data[["age", "experience"]]
    y = data["income"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = LinearRegression()
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    r2 = r2_score(y_test, y_pred)
    mse = mean_squared_error(y_test, y_pred)
    rmse = np.sqrt(mse)

    model_info = {
        "r2_score": round(r2, 4),
        "mse": round(mse, 2),
        "rmse": round(rmse, 2),
        "intercept": round(model.intercept_, 2),
        "coefficients": {
            feat: round(coef, 4)
            for feat, coef in zip(X.columns, model.coef_)
        },
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "features": list(X.columns),
        "target": "income",
    }
    print(f"✅ Model trained  |  R²={r2:.4f}  |  RMSE={rmse:.2f}")


# ── Routes ─────────────────────────────────────────────────────────────
@app.route("/")
def index():
    """Serve the frontend."""
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    """Predict income from age and experience."""
    try:
        data = request.get_json(force=True)
        age = float(data.get("age", 0))
        experience = float(data.get("experience", 0))

        if age < 18 or age > 70:
            return jsonify({"error": "Age must be between 18 and 70"}), 400
        if experience < 0 or experience > 50:
            return jsonify({"error": "Experience must be between 0 and 50"}), 400

        input_df = pd.DataFrame({"age": [age], "experience": [experience]})
        prediction = model.predict(input_df)[0]

        return jsonify({
            "predicted_income": round(prediction, 2),
            "inputs": {"age": age, "experience": experience},
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/model-info", methods=["GET"])
def get_model_info():
    """Return model metadata."""
    return jsonify(model_info)


# ── Startup ────────────────────────────────────────────────────────────
train_model()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
