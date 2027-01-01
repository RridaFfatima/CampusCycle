
from fastembed import TextEmbedding
from langchain_core.embeddings import Embeddings


MODEL_NAME = "BAAI/bge-small-en-v1.5"


class CampusCycleEmbeddings(Embeddings):

    def __init__(self):
        self.model = TextEmbedding(
            model_name=MODEL_NAME
        )

    def embed_documents(self, texts):
        vectors = self.model.embed(texts)
        return [vector.tolist() for vector in vectors]

    def embed_query(self, text):
        vectors = self.model.query_embed(text)
        return next(vectors).tolist()


def get_embeddings():
    return CampusCycleEmbeddings()
