import os
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import Filter, FieldCondition, MatchValue

from config import EMBEDDING_MODEL_NAME

# ---------------- ENV ----------------
QDRANT_URL = os.environ["QDRANT_URL"]
QDRANT_API_KEY = os.environ["QDRANT_API_KEY"]

COLLECTION_NAME = "legal_sections"
PDF_ROOT = "https://raw.githubusercontent.com/Dacchu2004/lawGuide/144b18ff93f5ecad41b1dee8359bcf2f73fd2a12/ai-microservice/data"
PDF_SOURCES = {
    "Bharatiya Nyaya Sanhita 2023": f"{PDF_ROOT}/BNS_2023.pdf",
    "Bharatiya Nagarik Suraksha Sanhita 2023": f"{PDF_ROOT}/BNSS_2023.pdf",
}

# ---------------- CLIENT ----------------
client = QdrantClient(
    url=QDRANT_URL,
    api_key=QDRANT_API_KEY,
    timeout=60,
)

# ---------------- MODEL ----------------
_embedding_model = SentenceTransformer(EMBEDDING_MODEL_NAME)

# ---------------- RETRIEVAL ----------------
def retrieve_sections(query: str, state: str, top_k: int = 30):
    """
    Semantic search over Indian legal sections using Qdrant.
    """

    if not query:
        return []

    query_vector = _embedding_model.encode(query).tolist()

    query_filter = None
    if state and state.lower() != "india":
        query_filter = Filter(
            should=[
                FieldCondition(
                    key="state",
                    match=MatchValue(value=state)
                ),
                FieldCondition(
                    key="state",
                    match=MatchValue(value="India")
                ),
            ]
        )

    results = client.search(
        collection_name=COLLECTION_NAME,
        query_vector=query_vector,
        limit=top_k,
        query_filter=query_filter,
    )

    docs = []
    for r in results:
        p = r.payload
        docs.append({
            "id": p.get("doc_id"),              # ✅ FIXED
            "text": p.get("text"),
            "act": p.get("act"),
            "section": p.get("section"),
            "jurisdiction": p.get("jurisdiction"),
            "state": p.get("state"),
            "source_link": p.get("source_link") or PDF_SOURCES.get(p.get("act")),
        })

    return docs
