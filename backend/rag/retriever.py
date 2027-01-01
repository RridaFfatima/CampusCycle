
from .vector_store import load_vector_store

_vector_store = None


def get_vector_store():

    global _vector_store

    if _vector_store is None:
        print("Loading CampusCycle knowledge base...")
        _vector_store = load_vector_store()
        print("Knowledge base loaded successfully!")

    return _vector_store


def retrieve_documents(question, k=4):

    vector_store = get_vector_store()

    results = vector_store.similarity_search_with_score(
        question,
        k=k
    )

    retrieved_documents = []

    for document, score in results:

        retrieved_documents.append({
            "content": document.page_content,
            "source": document.metadata.get("source"),
            "heading": document.metadata.get("heading", ""),
            "section": document.metadata.get("section", ""),
            "distance": round(float(score), 4)
        })

    return retrieved_documents
