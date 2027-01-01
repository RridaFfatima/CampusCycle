from backend.rag.assistant_graph import ask_assistant

questions = [
    "Which hours have the highest average bicycle rental demand?",
    "What is the relationship between temperature and humidity and rentals?",
    "Which season has the highest average demand?",
    "Does CampusCycle provide live bicycle availability?",
    "What is the capital of France?"
]

for question in questions:
    print("\n" + "=" * 70)
    print("QUESTION:", question)

    result = ask_assistant(question)

    print("\nANSWER:")
    print(result["answer"])

    print("\nSOURCES:")
    print(result["sources"])

    print("\nROUTE:", result["route"])
    print("RETRIES:", result["retry_count"])
    print("MODE:", result["mode"])
