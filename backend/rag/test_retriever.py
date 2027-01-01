
from retriever import retrieve_documents


question = "Which season has the highest average bicycle rental demand?"
results = retrieve_documents(question, k=4)

print("QUESTION:", question)

for i, result in enumerate(results):

    print("\nResult:", i + 1)
    print("Source:", result["source"])
    print("Section:", result["section"])
    print("Distance:", result["distance"])
    print("Content:", result["content"][:400])
