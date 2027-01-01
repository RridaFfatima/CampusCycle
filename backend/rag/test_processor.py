from document_processor import load_documents, split_documents


documents = load_documents()
chunks = split_documents(documents)

print("Documents loaded:", len(documents))
print("Chunks created:", len(chunks))

for i, chunk in enumerate(chunks[:3]):
    print("\nChunk:", i + 1)
    print("Source:", chunk["source"])
    print("Content:", chunk["content"][:200])