import os
import faiss
import numpy as np
from transformers import AutoTokenizer, AutoModel
import torch


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModel.from_pretrained(MODEL_NAME)


def embed(texts):
    inputs = tokenizer(texts, padding=True, truncation=True, return_tensors="pt")
    with torch.no_grad():
        outputs = model(**inputs)
        embeddings = outputs.last_hidden_state[:, 0, :]  # CLS token
    return embeddings.numpy().astype("float32")


KB_PATH = "Backend\knowledge_base\docs.txt"

if not os.path.exists(KB_PATH):
    raise FileNotFoundError("docs.txt not found")


with open(KB_PATH, "r", encoding="utf-8") as f:
    documents = [d.strip() for d in f.readlines() if d.strip()]


# Embed all docs
doc_embeddings = embed(documents)

dimension = doc_embeddings.shape[1]
index = faiss.IndexFlatL2(dimension)
index.add(doc_embeddings)

def get_context(query, top_k=1):
    query_emb = embed([query])
    distances, indices = index.search(query_emb, top_k)

    retrieved = [documents[i] for i in indices[0]]
    return "\n".join(retrieved)