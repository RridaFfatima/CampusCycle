
from embeddings import get_embeddings

embeddings = get_embeddings()

text = "Bicycle demand increases during morning commuting hours."

vector = embeddings.embed_query(text)

print("Embedding generated successfully!")
print("Vector dimensions:", len(vector))
print("First five values:", vector[:5])
