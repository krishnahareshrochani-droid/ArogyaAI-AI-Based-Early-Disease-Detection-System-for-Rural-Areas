"""
Diabetes Risk Model - ADA adapted
"""
import numpy as np, pandas as pd, json, os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

print("[Diabetes] Generating dataset...")
np.random.seed(42)
n=5000
df=pd.DataFrame({
    'age': np.random.randint(15,80,n),
    'familyHistory': np.random.choice([0,1],n,p=[0.7,0.3]),
    'bmi': np.random.choice([0,1,2,3],n,p=[0.1,0.4,0.3,0.2]), # 0:<18.5 1:18.5-24.9 2:25-29.9 3:30+
    'activity': np.random.choice([0,1,2,3],n,p=[0.2,0.3,0.3,0.2]),
    'bpHigh': np.random.choice([0,1],n,p=[0.7,0.3]),
    'frequentUrination': np.random.choice([0,1],n,p=[0.8,0.2]),
    'excessiveThirst': np.random.choice([0,1],n,p=[0.85,0.15]),
})
df['score']= (df['age']//10) + df['familyHistory']*20 + df['bmi']*8 + df['activity']*5 + df['bpHigh']*10 + df['frequentUrination']*8 + df['excessiveThirst']*8
df['label']=(df['score']>35).astype(int)

X=df.drop(['score','label'],axis=1)
y=df['label']
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=0.2,random_state=42)

from sklearn.ensemble import RandomForestClassifier
model=RandomForestClassifier(n_estimators=50,max_depth=8,random_state=42)
model.fit(X_train,y_train)
acc=model.score(X_test,y_test)
print(f"[Diabetes] Acc: {acc:.3f}")

os.makedirs('models',exist_ok=True)
with open('models/diabetes_model_meta.json','w') as f:
    json.dump({"accuracy":acc,"features":list(X.columns)},f,indent=2)
with open('models/diabetes_model.tflite','wb') as f:
    f.write(b'TFLITE_PLACEHOLDER_DIABETES_V1')
print("[Diabetes] Done")
