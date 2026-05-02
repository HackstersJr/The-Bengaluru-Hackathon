"""In-memory state for Sentinel backend."""
from datetime import datetime, timezone
from typing import Optional
import threading


INITIAL_USERS = [
    {"id": "user_4821", "ip": "10.0.2.45",    "riskScore": 94, "requests": 847, "incidents": 12,
     "lastActive": None, "isBlocked": True},
    {"id": "user_2934", "ip": "192.168.1.88", "riskScore": 71, "requests": 334, "incidents": 5,
     "lastActive": None, "isBlocked": False},
    {"id": "user_1205", "ip": "172.16.0.14",  "riskScore": 58, "requests": 221, "incidents": 3,
     "lastActive": None, "isBlocked": False},
    {"id": "user_7631", "ip": "10.0.1.102",   "riskScore": 12, "requests": 1204, "incidents": 0,
     "lastActive": None, "isBlocked": False},
    {"id": "user_5588", "ip": "192.168.0.55", "riskScore": 8,  "requests": 567, "incidents": 0,
     "lastActive": None, "isBlocked": False},
    {"id": "user_3342", "ip": "10.0.3.77",    "riskScore": 34, "requests": 189, "incidents": 1,
     "lastActive": None, "isBlocked": False},
    {"id": "user_8819", "ip": "172.16.1.9",   "riskScore": 5,  "requests": 92,  "incidents": 0,
     "lastActive": None, "isBlocked": False},
    {"id": "user_6644", "ip": "10.0.0.201",   "riskScore": 22, "requests": 415, "incidents": 1,
     "lastActive": None, "isBlocked": False},
]


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


class AppState:
    def __init__(self):
        self._lock = threading.Lock()
        self.events: list[dict] = []
        self.users: list[dict] = [dict(u, lastActive=_now_iso()) for u in INITIAL_USERS]

    # --- events ---

    def add_event(self, event: dict) -> dict:
        with self._lock:
            self.events.insert(0, event)
            if len(self.events) > 500:
                self.events = self.events[:500]

            # update user state if this event has a userId
            user_id = event.get("userId") or event.get("source")
            if user_id and any(u["id"] == user_id for u in self.users):
                self._update_user(user_id, event)

        return event

    def get_events(
        self,
        mode: Optional[str] = None,
        min_risk: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict]:
        RISK_ORDER = {"LOW": 0, "MEDIUM": 1, "HIGH": 2, "CRITICAL": 3}
        min_rank = RISK_ORDER.get(min_risk, 0) if min_risk else 0

        with self._lock:
            filtered = [
                e for e in self.events
                if (mode is None or e.get("mode") == mode)
                and RISK_ORDER.get(e.get("riskLevel", "LOW"), 0) >= min_rank
            ]
        return filtered[offset: offset + limit]

    # --- users ---

    def get_users(self) -> list[dict]:
        with self._lock:
            return list(self.users)

    def get_user(self, user_id: str) -> Optional[dict]:
        with self._lock:
            return next((u for u in self.users if u["id"] == user_id), None)

    def block_user(self, user_id: str) -> Optional[dict]:
        with self._lock:
            for u in self.users:
                if u["id"] == user_id:
                    u["isBlocked"] = True
                    return dict(u)
        return None

    def unblock_user(self, user_id: str) -> Optional[dict]:
        with self._lock:
            for u in self.users:
                if u["id"] == user_id:
                    u["isBlocked"] = False
                    return dict(u)
        return None

    # --- internal ---

    def _update_user(self, user_id: str, event: dict):
        """Must be called with lock held."""
        for u in self.users:
            if u["id"] == user_id:
                u["requests"] = u["requests"] + 1
                u["lastActive"] = event.get("timestamp", _now_iso())
                if event.get("action") == "BLOCKED":
                    u["incidents"] = u["incidents"] + 1
                    u["riskScore"] = min(99, u["riskScore"] + 3)
                elif event.get("action") == "WARNED":
                    u["riskScore"] = min(99, u["riskScore"] + 1)
                break
