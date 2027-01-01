from backend.rag.vector_store import create_vector_store

vector_store = create_vector_store()

questions = [
    "What factors influence bicycle rental demand?",
    "Why should casual and registered users be excluded from model predictors?",
    "What does weather category 4 represent?",
    "How is the machine learning model evaluated?",
    "Does this dataset provide live bicycle availability?",
    "What are the limitations of the CampusCycle project?"
]

for question in questions:
    print("\n" + "=" * 70)
    print("QUESTION:", question)

    results = vector_store.similarity_search_with_score(
        question,
        k=3
    )

    for i, (document, score) in enumerate(results):
        print("\nResult:", i + 1)
        print("Source:", document.metadata["source"])
        print("Distance:", round(float(score), 4))
        print("Content:", document.page_content[:350])
