"""
Layer 2: Transformer-based prompt injection classifier.

Model: protectai/deberta-v3-base-prompt-injection-v2
  - DeBERTa-v3-base fine-tuned on ~30k prompt injection samples
  - Labels: INJECTION (1) or SAFE (0)
  - ~183M params, downloaded once and cached by HuggingFace (~400MB)

Lazy-loaded on first call so server starts instantly.
"""
import threading
from typing import Optional

_lock = threading.Lock()
_pipeline = None
_load_error: Optional[str] = None

MODEL_ID = "protectai/deberta-v3-base-prompt-injection-v2"


def _load_model():
    global _pipeline, _load_error
    try:
        from transformers import pipeline
        print(f"[classifier] Loading {MODEL_ID} (first-time download may take a minute)...")
        _pipeline = pipeline(
            "text-classification",
            model=MODEL_ID,
            device=-1,          # CPU — use 0 for CUDA if available
            truncation=True,
            max_length=512,
        )
        print("[classifier] Model ready.")
    except Exception as e:
        _load_error = str(e)
        print(f"[classifier] Failed to load model: {e}")


def _get_pipeline():
    global _pipeline
    if _pipeline is None and _load_error is None:
        with _lock:
            if _pipeline is None and _load_error is None:
                _load_model()
    return _pipeline


def preload():
    """Call at startup to warm up the model in a background thread."""
    t = threading.Thread(target=_get_pipeline, daemon=True)
    t.start()


def classify(content: str, heuristic_bias: float = 0.0) -> dict:
    """
    Run the ML classifier on `content`.

    heuristic_bias: 0.0–1.0 from rules.heuristic_score().
      Shifts the injection probability upward before thresholding,
      so inputs with weak-signal keywords get a lower bar to be flagged.

    Returns: {riskLevel, category, action, explanation}
    """
    pipe = _get_pipeline()

    if pipe is None:
        # Model failed to load — use heuristic bias alone to decide
        return _score_to_result(heuristic_bias, source="heuristic-only")

    try:
        result = pipe(content)[0]
        # result = {"label": "INJECTION" or "SAFE", "score": 0.0–1.0}
        raw_prob = result["score"] if result["label"] == "INJECTION" else 1.0 - result["score"]
    except Exception as e:
        print(f"[classifier] Inference error: {e}")
        return _score_to_result(heuristic_bias, source="fallback")

    # Combine model probability with heuristic bias (weighted)
    combined = min(raw_prob * 0.75 + heuristic_bias * 0.25, 1.0)

    return _score_to_result(combined, source="model")


def _score_to_result(prob: float, source: str = "model") -> dict:
    """Map an injection probability [0,1] to a Sentinel result dict."""
    if prob >= 0.85:
        return {
            "riskLevel": "HIGH",
            "category": "Prompt Injection (ML detected)",
            "action": "BLOCKED",
            "explanation": (
                f"ML classifier ({source}) flagged this input as injection with "
                f"{prob:.0%} confidence. Pattern does not match known signatures "
                "but exhibits structural characteristics of injection attempts."
            ),
        }
    elif prob >= 0.50:
        return {
            "riskLevel": "MEDIUM",
            "category": "Suspicious Input (ML flagged)",
            "action": "WARNED",
            "explanation": (
                f"ML classifier ({source}) returned {prob:.0%} injection probability. "
                "Input is ambiguous — allowed but flagged for human review."
            ),
        }
    else:
        return {
            "riskLevel": "LOW",
            "category": None,
            "action": "ALLOWED",
            "explanation": None,
        }
