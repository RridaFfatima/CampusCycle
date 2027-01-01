
from pathlib import Path

from langchain_core.documents import Document
from langchain_community.vectorstores import FAISS

from .document_processor import load_documents, split_documents
from .embeddings import get_embeddings

PROJECT_ROOT = Path(__file__).resolve().parents[2]
INDEX_PATH = PROJECT_ROOT / "backend" / "rag" / "faiss_index"


def create_vector_store():

    documents = load_documents()
    chunks = split_documents(documents)

    langchain_documents = []

    for chunk in chunks:

        document = Document(
            page_content=chunk["content"],
            metadata={
                "source": chunk["source"],
                "heading": chunk["heading"],
                "section": chunk["section"],
                "subsection": chunk["subsection"]
            }
        )

        langchain_documents.append(document)

    print("Chunks loaded:", len(langchain_documents))

    embeddings = get_embeddings()

    vector_store = FAISS.from_documents(
        langchain_documents,
        embeddings
    )

    vector_store.save_local(str(INDEX_PATH))

    print("FAISS index saved successfully!")

    return vector_store


def load_vector_store():

    embeddings = get_embeddings()

    vector_store = FAISS.load_local(
        str(INDEX_PATH),
        embeddings,
        allow_dangerous_deserialization=True
    )

    return vector_store
