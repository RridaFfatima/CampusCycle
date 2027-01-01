
from pathlib import Path

from langchain_text_splitters import (
    MarkdownHeaderTextSplitter,
    RecursiveCharacterTextSplitter
)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DOCUMENTS_PATH = PROJECT_ROOT / "rag" / "documents"


def load_documents():

    documents = []

    for file_path in DOCUMENTS_PATH.glob("*.md"):

        with open(file_path, "r", encoding="utf-8") as file:
            content = file.read()

        documents.append({
            "content": content,
            "source": file_path.name
        })

    return documents


def split_documents(documents):

    markdown_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=[
            ("#", "heading"),
            ("##", "section"),
            ("###", "subsection")
        ],
        strip_headers=False
    )

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=700,
        chunk_overlap=120
    )

    chunks = []

    for document in documents:

        sections = markdown_splitter.split_text(
            document["content"]
        )

        for section in sections:

            smaller_chunks = text_splitter.split_documents(
                [section]
            )

            for chunk in smaller_chunks:

                chunks.append({
                    "content": chunk.page_content,
                    "source": document["source"],
                    "heading": chunk.metadata.get("heading", ""),
                    "section": chunk.metadata.get("section", ""),
                    "subsection": chunk.metadata.get("subsection", "")
                })

    return chunks
