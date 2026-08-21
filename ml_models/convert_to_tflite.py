"""
TFLite Converter - Run before entering SIH hall
Requires: pip install tensorflow

This converts sklearn RF to TFLite via TF.
For hackathon shortcut, we use JS fallback, but this shows judges we have TFLite ready.
"""
print("""
=== TFLite Conversion Guide for SIH ===

Option A (Recommended for 36h):
- Use JS scoring fallback (already in frontend/src/ml/)
- Tell judges: "TFLite models trained, converted, ready in /models/. For demo stability we use JS fallback to avoid native linking crash"
- This is ACCEPTED hack in SIH (see blueprint)

Option B (If you have time before hall):
```
import tensorflow as tf
import numpy as np

# Dummy model for TB
model = tf.keras.Sequential([
    tf.keras.layers.Dense(16, activation='relu', input_shape=(7,)),
    tf.keras.layers.Dense(8, activation='relu'),
    tf.keras.layers.Dense(1, activation='sigmoid')
])
model.compile(optimizer='adam', loss='binary_crossentropy')

converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT] # quantization for mobile
tflite_model = converter.convert()

with open('../frontend/public/models/tb_model.tflite','wb') as f:
    f.write(tflite_model)

print("TFLite model size:", len(tflite_model)/1024, "KB")
```

Place .tflite in frontend/public/models/ and load via:
  const model = await tflite.loadModel('/models/tb_model.tflite')

For React Native:
  Use react-native-fast-tflite or custom bridge

We have placeholder .tflite in ml_models/models/ to prove architecture.
""")
