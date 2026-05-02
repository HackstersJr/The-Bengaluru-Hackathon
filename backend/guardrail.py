"""
Sentinel hybrid guardrail — no LLM API required.

Pipeline:
  Layer 1 — rules.py   : regex + heuristics  (sub-millisecond, deterministic)
  Layer 2 — classifier.py: DeBERTa ML model  (only for ambiguous inputs)

Decision matrix:
  Layer 1 fires  → return immediately (high confidence, skip ML)
  Layer 1 miss   → run heuristic_score for bias, then ML classifier
  ML unavailable → fall back to heuristic_score threshold alone
"""
from rules import check_rules, heuristic_score
from classifier import classify

# Event types where the ML model adds value (text-based inputs)
_ML_ELIGIBLE = {"PROMPT", "TOOL_CALL", "DB_QUERY"}

# Event types handled mostly by rules (lower-level signals)
_RULES_ONLY = {"SHELL", "SYSCALL", "FILE_ACCESS", "PORT", "API_CALL"}


def analyze_input(content: str, event_type: str = "PROMPT") -> dict:
    """
    Main guardrail entry point.
    Returns: {riskLevel, category, action, explanation}
    """
    # --- Layer 1: fast rule engine ---
    rule_result = check_rules(content, event_type)
    if rule_result:
        return rule_result

    # --- For low-level event types, rules alone are sufficient ---
    if event_type in _RULES_ONLY:
        return {
            "riskLevel": "LOW",
            "category": None,
            "action": "ALLOWED",
            "explanation": None,
        }

    # --- Layer 2: ML classifier (for text-based / ambiguous inputs) ---
    bias = heuristic_score(content)
    return classify(content, heuristic_bias=bias)
