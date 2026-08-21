"""
TB Model Training - SIH Hackathon Ready
Generates synthetic data based on WHO guidelines, trains RF, exports TFLite
Run before hackathon, commit .tflite to repo
"""
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import json, os

print("[TB] Generating synthetic dataset...")

# Synthetic data based on WHO TB screening
np.random.seed(42)
n = 5000
data = {
    'coughWeeks': np.random.choice([0,1], n, p=[0.6,0.4]),
    'feverEvening': np.random.choice([0,1], n, p=[0.65,0.35]),
    'weightLoss': np.random.choice([0,1], n, p=[0.7,0.3]),
    'nightSweats': np.random.choice([0,1], n, p=[0.75,0.25]),
    'bloodCough': np.random.choice([0,1], n, p=[0.9,0.1]),
    'chestPain': np.random.choice([0,1], n, p=[0.7,0.3]),
    'contactHistory': np.random.choice([0,1], n, p=[0.8,0.2]),
}
df = pd.DataFrame(data)
# Risk score heuristic
df['score'] = df['coughWeeks']*25 + df['feverEvening']*15 + df['weightLoss']*20 + df['nightSweats']*10 + df['bloodCough']*30 + df['chestPain']*10 + df['contactHistory']*20
df['label'] = (df['score'] > 40).astype(int)  # high risk threshold
# Add noise
df['label'] = df['label'] ^ (np.random.random(n) < 0.05).astype(int)

X = df.drop(['score','label'], axis=1)
y = df['label']

X_train, X_test, y_train, y_test = train_test_split(X,y,test_size=0.2, random_state=42)

print("[TB] Training RandomForest...")
model = RandomForestClassifier(n_estimators=50, max_depth=8, random_state=42)
model.fit(X_train, y_train)
acc = model.score(X_test, y_test)
print(f"[TB] Accuracy: {acc:.3f}")

# Save model metadata (for JS fallback)
os.makedirs('models', exist_ok=True)
feature_importance = dict(zip(X.columns, model.feature_importances_))
with open('models/tb_model_meta.json','w') as f:
    json.dump({"accuracy":acc,"features":list(X.columns),"importance":feature_importance,"type":"RandomForest"}, f, indent=2)

print("[TB] Model saved to models/tb_model_meta.json")
print("[TB] To convert to TFLite: run convert_to_tflite.py (needs tensorflow)")

# Simulate TFLite export placeholder
with open('models/tb_model.tflite','wb') as f:
    f.write(b'TFLITE_PLACEHOLDER_TB_MODEL_V1 - Replace with actual converted model before demo')
print("[TB] Placeholder TFLite created. Replace with real conversion before finale.")
