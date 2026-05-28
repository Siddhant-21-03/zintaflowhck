"""
Firebase service — Firestore CRUD for persisting leads, emails, and summaries.
Falls back to in-memory storage when Firebase is not configured.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from config import settings

# Try to initialize Firebase
db = None
if settings.has_firebase:
    try:
        import firebase_admin
        from firebase_admin import credentials, firestore

        cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
        firebase_admin.initialize_app(cred, {
            "projectId": settings.FIREBASE_PROJECT_ID,
        })
        db = firestore.client()
        print("✅ Firebase Firestore connected")
    except Exception as e:
        print(f"⚠️  Firebase init failed: {e}. Using in-memory storage.")


class InMemoryStore:
    """Simple in-memory fallback when Firebase is not configured."""

    def __init__(self):
        self._collections: dict[str, dict[str, dict]] = {}
        self._counter = 0

    def _get_collection(self, name: str) -> dict:
        if name not in self._collections:
            self._collections[name] = {}
        return self._collections[name]

    def add(self, collection: str, data: dict) -> str:
        self._counter += 1
        doc_id = f"doc_{self._counter:06d}"
        data["id"] = doc_id
        data["created_at"] = datetime.now(timezone.utc).isoformat()
        self._get_collection(collection)[doc_id] = data
        return doc_id

    def get(self, collection: str, doc_id: str) -> dict | None:
        return self._get_collection(collection).get(doc_id)

    def list(self, collection: str, limit: int = 50) -> list[dict]:
        items = list(self._get_collection(collection).values())
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return items[:limit]

    def update(self, collection: str, doc_id: str, data: dict) -> bool:
        col = self._get_collection(collection)
        if doc_id in col:
            col[doc_id].update(data)
            col[doc_id]["updated_at"] = datetime.now(timezone.utc).isoformat()
            return True
        return False

    def delete(self, collection: str, doc_id: str) -> bool:
        col = self._get_collection(collection)
        if doc_id in col:
            del col[doc_id]
            return True
        return False


class FirebaseService:
    """Unified database service — uses Firestore when available, else in-memory."""

    def __init__(self):
        self.db = db
        self.memory = InMemoryStore()
        self.use_firebase = db is not None

    def add(self, collection: str, data: dict) -> str:
        """Add a document to a collection. Returns the document ID."""
        if self.use_firebase:
            data["created_at"] = datetime.now(timezone.utc).isoformat()
            _, doc_ref = self.db.collection(collection).add(data)
            return doc_ref.id
        return self.memory.add(collection, data)

    def get(self, collection: str, doc_id: str) -> dict | None:
        """Get a document by ID."""
        if self.use_firebase:
            doc = self.db.collection(collection).document(doc_id).get()
            if doc.exists:
                data = doc.to_dict()
                data["id"] = doc.id
                return data
            return None
        return self.memory.get(collection, doc_id)

    def list(self, collection: str, limit: int = 50) -> list[dict]:
        """List documents in a collection, newest first."""
        if self.use_firebase:
            docs = (
                self.db.collection(collection)
                .order_by("created_at", direction="DESCENDING")
                .limit(limit)
                .stream()
            )
            results = []
            for doc in docs:
                data = doc.to_dict()
                data["id"] = doc.id
                results.append(data)
            return results
        return self.memory.list(collection, limit)

    def update(self, collection: str, doc_id: str, data: dict) -> bool:
        """Update a document."""
        if self.use_firebase:
            try:
                data["updated_at"] = datetime.now(timezone.utc).isoformat()
                self.db.collection(collection).document(doc_id).update(data)
                return True
            except Exception:
                return False
        return self.memory.update(collection, doc_id, data)

    def delete(self, collection: str, doc_id: str) -> bool:
        """Delete a document."""
        if self.use_firebase:
            try:
                self.db.collection(collection).document(doc_id).delete()
                return True
            except Exception:
                return False
        return self.memory.delete(collection, doc_id)

    # ─── Convenience methods ─────────────────────────────────────────────

    def save_lead(self, lead_data: dict) -> str:
        return self.add("leads", lead_data)

    def get_leads(self, limit: int = 50) -> list[dict]:
        return self.list("leads", limit)

    def save_email(self, email_data: dict) -> str:
        return self.add("emails", email_data)

    def get_emails(self, limit: int = 50) -> list[dict]:
        return self.list("emails", limit)

    def save_call_summary(self, summary_data: dict) -> str:
        return self.add("call_summaries", summary_data)

    def get_call_summaries(self, limit: int = 50) -> list[dict]:
        return self.list("call_summaries", limit)

    def save_research(self, research_data: dict) -> str:
        return self.add("research", research_data)

    def get_stats(self) -> dict:
        """Get dashboard statistics."""
        leads = self.list("leads", 1000)
        emails = self.list("emails", 1000)
        calls = self.list("call_summaries", 1000)

        hot_leads = sum(1 for l in leads if l.get("status") == "hot")
        warm_leads = sum(1 for l in leads if l.get("status") == "warm")

        return {
            "total_leads": len(leads),
            "hot_leads": hot_leads,
            "warm_leads": warm_leads,
            "qualified_pct": round(
                (hot_leads + warm_leads) / max(len(leads), 1) * 100
            ),
            "emails_generated": len(emails),
            "calls_summarized": len(calls),
        }


# Singleton instance
firebase_service = FirebaseService()
