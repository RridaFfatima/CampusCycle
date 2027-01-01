
from document_processor import load_documents, split_documents

documents = load_documents()
chunks = split_documents(documents)

print("Documents loaded:", len(documents))
print("Chunks created:", len(chunks))

for i, chunk in enumerate(chunks):

    print("\n" + "=" * 60)
    print("CHUNK:", i + 1)
    print("SOURCE:", chunk["source"])
    print("HEADING:", chunk["heading"])
    print("SECTION:", chunk["section"])
    print("SUBSECTION:", chunk["subsection"])
    print("CONTENT:", chunk["content"][:500])
