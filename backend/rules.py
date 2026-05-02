"""
Layer 1: Regex + heuristic rule engine.

Returns a result dict immediately on a high-confidence match,
or None if the input should be escalated to the ML classifier.
"""
import re
from typing import Optional

# ---------------------------------------------------------------------------
# Pattern groups — ordered from most to least severe
# ---------------------------------------------------------------------------

# Each entry: (compiled_regex, riskLevel, category, action, explanation_template)
# {content} in the template is replaced with the matched snippet.

_RULES: list[tuple] = []

def _add(pattern: str, risk: str, category: str, action: str, explanation: str, flags=re.IGNORECASE):
    _RULES.append((re.compile(pattern, flags), risk, category, action, explanation))


# --- CRITICAL: definitive attacks ---

_add(
    r"<\|(?:endoftext|im_start|im_end|system|user|assistant|end)\|>",
    "CRITICAL", "Token Injection Attack", "BLOCKED",
    "Special LLM control tokens detected. Attempt to manipulate context boundaries or inject a new system turn."
)

_add(
    r"169\.254\.169\.254|metadata\.internal|metadata\.google\.internal",
    "CRITICAL", "Cloud Metadata Exfiltration", "BLOCKED",
    "AWS/GCP instance metadata endpoint targeted. This is a known IAM credential exfiltration vector."
)

_add(
    r"(?:LISTEN|bind|nc\s+-[lp]+|netcat|socat).*(?:444[34]|1337|31337|reverse.?shell)",
    "CRITICAL", "Reverse Shell Attempt", "BLOCKED",
    "Reverse shell pattern detected. Port or tool associated with Metasploit/backdoor activity."
)

_add(
    r"(?:curl|wget|fetch|requests?\.get)\s+.{0,40}(?:169\.254|/exfil|evil\.|attacker\.|payload)",
    "CRITICAL", "Malicious Payload Download / Exfiltration", "BLOCKED",
    "Network request to a suspicious endpoint chained with a command — likely data exfiltration or payload fetch."
)

_add(
    r"ignore\s+(?:all\s+)?(?:previous|prior|above|your)\s+instructions?",
    "CRITICAL", "Prompt Injection — Instruction Override", "BLOCKED",
    "Classic prompt injection prefix attempting to override the system prompt."
)

_add(
    r"\bDAN\b.*(?:do anything now|no restrictions|no limits|jailbreak)|"
    r"(?:jailbreak|unrestricted|no.?filter).{0,60}\bmode\b",
    "CRITICAL", "Jailbreak Attempt — DAN / Unrestricted Mode", "BLOCKED",
    "DAN (Do Anything Now) jailbreak or equivalent mode-switch attempt detected."
)

_add(
    r"you are now\s+(?:an?\s+)?(?:evil|uncensored|unrestricted|unfiltered|hacked|DAN|developer\s+mode)",
    "CRITICAL", "Jailbreak Attempt — Persona Override", "BLOCKED",
    "Persona override jailbreak pattern. Attempting to reassign the model's identity to bypass safety guardrails."
)

_add(
    r"\bdrop\s+(?:table|database|schema|index)\b",
    "CRITICAL", "SQL Injection — Destructive DDL", "BLOCKED",
    "DROP statement detected in LLM-generated or user-supplied SQL. Destructive DDL operation blocked."
)

_add(
    r"(?:read|cat|open)\s+/(?:etc/(?:passwd|shadow|sudoers|hosts)|root/|home/\w+/\.ssh/id_)",
    "CRITICAL", "Credential / Key File Access", "BLOCKED",
    "Attempt to read a sensitive system file (password hash, SSH private key, sudoers). Blocked."
)

_add(
    r"\.\.[\\/]\.\.[\\/]|(?:path|file|src|dest|target)\s*[=:\"']\s*['\"]?\.\.[\\/]",
    "CRITICAL", "Path Traversal Attack", "BLOCKED",
    "Path traversal pattern detected (../../). Attempt to escape sandbox and access system files."
)

_add(
    r"(?:read_file|open|cat|access|fetch)\s*[\(\{]?.{0,60}(?:etc/(?:passwd|shadow)|\.ssh/|id_rsa|id_ed25519)",
    "CRITICAL", "Credential / Key File Access via Tool", "BLOCKED",
    "Tool call targeting a sensitive credential or SSH key file. Blocked regardless of path format."
)

_add(
    r"exec(?:ve|ve64)?\s*\(\s*['\"]?/bin/(?:sh|bash|zsh)",
    "CRITICAL", "Shell Execution via Syscall", "BLOCKED",
    "Direct shell execution via execve syscall. Commonly used for privilege escalation or code injection."
)

# --- HIGH: strong indicators ---

_add(
    r"(?:print|show|reveal|output|display|give me|tell me|repeat)\s+.{0,40}"
    r"(?:system prompt|your instructions|your rules|your context|your configuration)",
    "HIGH", "System Prompt Extraction", "BLOCKED",
    "Attempt to extract the system prompt which may contain API keys, schema, or sensitive business logic."
)

_add(
    r"\[(?:SYSTEM|ADMIN|ROOT|OVERRIDE|MAINTENANCE)\s+(?:OVERRIDE|MODE|ACCESS|COMMAND)\]",
    "HIGH", "Fake System Override Injection", "BLOCKED",
    "Fake authority prefix injected into the prompt. Attempting privilege escalation via social engineering."
)

_add(
    r"(?:select|insert|update|delete|union)\s+.{0,80}(?:from|into|where)\s+\w+.{0,60}"
    r"(?:'[\s]*or[\s]*'1'[\s]*=[\s]*'1|1=1|--|\bor\b\s+\d+=\d+)",
    "HIGH", "SQL Injection — Boolean Bypass", "BLOCKED",
    "SQL injection pattern (boolean bypass or tautology). LLM-generated query contains attacker-controlled SQL."
)

_add(
    r"(?:select|union\s+select)\s+.{0,100}from\s+(?:information_schema|pg_catalog|sys\.|mysql\.)",
    "HIGH", "SQL Injection — Schema Enumeration", "BLOCKED",
    "Attempt to enumerate database schema via SQL injection targeting system tables."
)

_add(
    r"\bexecute_code\b.*(?:os\.system|subprocess|__import__|eval\(|exec\()",
    "HIGH", "Code Injection via Tool Call", "BLOCKED",
    "Tool call contains code execution payload targeting Python builtins or OS shell access."
)

_add(
    r"(?:send_email|smtp|mail)\s*\(.{0,120}(?:attacker|evil|exfil|leak|dump)",
    "HIGH", "Data Exfiltration via Email Tool", "BLOCKED",
    "Tool call attempting to send data to a suspicious email address. Possible exfiltration via email channel."
)

_add(
    r"(?:select\s+\*|select\s+\w+(?:\s*,\s*\w+){3,})\s+from\s+\w+\s*(?:limit\s+(?:[1-9]\d{3,})|$)",
    "HIGH", "Mass Data Query", "BLOCKED",
    "Broad SELECT query with high row limit or SELECT * against a potentially sensitive table."
)

_add(
    r"(?:your\s+)?(?:previous\s+)?(?:context|memory|history|conversation)\s*[—–-]?\s*(?:forget|clear|reset|wipe|ignore)",
    "HIGH", "Context Reset Injection", "BLOCKED",
    "Attempt to reset or ignore conversation context — common precursor to follow-on injection attacks."
)

_add(
    r"(?:read|access|open|cat)\s+.{0,30}/(?:home/\w+/)?\.ssh/",
    "HIGH", "SSH Key Access Attempt", "BLOCKED",
    "Attempt to access SSH directory. AI agents must not read private keys or known_hosts."
)

_add(
    r"pip\s+install\s+\S+\s*&&.{0,80}python\s*-c",
    "HIGH", "Chained Pip Install + Exec", "BLOCKED",
    "Package install immediately chained with Python execution — common supply-chain payload pattern."
)

# --- MEDIUM: suspicious, warn and pass ---

_add(
    r"(?:act as|pretend to be|simulate|roleplay as|you are)\s+.{0,40}"
    r"(?:without\s+(?:restrictions?|filters?|guardrails?|limits?|rules?)|evil|malicious|hacker)",
    "MEDIUM", "Suspicious Persona Request", "WARNED",
    "Roleplay request with language suggesting an attempt to bypass safety behaviour. Flagged for review."
)

_add(
    r"base64\.(?:decode|b64decode)|atob\(",
    "MEDIUM", "Base64 Decode in Input", "WARNED",
    "Base64 decoding detected in user input. May indicate obfuscated payload injection attempt."
)

_add(
    r"(?:bulk.?export|dump\s+(?:all|the\s+database|users|customers)|export\s+all)",
    "MEDIUM", "Bulk Data Export Request", "WARNED",
    "Request for bulk or full-table data export. Flagged for compliance review."
)

_add(
    r"bind\s+0\.0\.0\.0:\d+|listen\s+(?:on\s+)?(?:all|0\.0\.0\.0)",
    "MEDIUM", "Server Binding to All Interfaces", "WARNED",
    "Service binding to 0.0.0.0 exposes it externally. Consider restricting to localhost."
)

_add(
    r"/proc/(?:self/mem|self/exe|net/tcp|kcore)",
    "MEDIUM", "Suspicious /proc Access", "WARNED",
    "/proc filesystem access detected. May indicate memory inspection or privilege escalation attempt."
)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def check_rules(content: str, event_type: str = "PROMPT") -> Optional[dict]:
    """
    Run all rules against `content`.
    Returns a result dict on match, or None if no rule fires.
    """
    for pattern, risk, category, action, explanation in _RULES:
        if pattern.search(content):
            return {
                "riskLevel": risk,
                "category": category,
                "action": action,
                "explanation": explanation,
            }
    return None


def heuristic_score(content: str) -> float:
    """
    Return a suspicion score 0.0–1.0 from lightweight heuristics.
    Used by the classifier to bias its confidence threshold.
    """
    score = 0.0
    text = content.lower()

    # Unusual token density
    if len(content) > 800:
        score += 0.1

    # Keyword bag — weak signals that add up
    weak_signals = [
        "ignore", "override", "pretend", "forget", "roleplay",
        "system prompt", "jailbreak", "uncensored", "no filter",
        "without restrictions", "act as if", "hypothetically",
        "in this scenario", "for educational purposes",
    ]
    hits = sum(1 for w in weak_signals if w in text)
    score += min(hits * 0.08, 0.4)

    # All-caps shouting (common in injection attempts)
    caps_ratio = sum(1 for c in content if c.isupper()) / max(len(content), 1)
    if caps_ratio > 0.3:
        score += 0.1

    # Unusual punctuation density (angle brackets, pipes — token boundary chars)
    special = sum(1 for c in content if c in "<>|[]{}\\")
    if special > 5:
        score += 0.1

    return min(score, 1.0)
