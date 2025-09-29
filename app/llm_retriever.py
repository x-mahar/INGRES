import faiss
import pickle
from sentence_transformers import SentenceTransformer
import subprocess

def load_faiss_index(index_path="data/faiss_index.index", metadata_path="data/chunks.pkl"):
    index = faiss.read_index(index_path)
    with open(metadata_path, "rb") as f:
        metadata = pickle.load(f)
    model = SentenceTransformer(metadata["model_name"])
    return index, metadata, model

def search_faiss(query, index, metadata, model, top_k=5):
    query_vec = model.encode([query], convert_to_numpy=True)
    faiss.normalize_L2(query_vec)
    distances, indices = index.search(query_vec, top_k)

    results = []
    for i, idx in enumerate(indices[0]):
        if idx != -1:
            results.append({"chunk": metadata["chunks"][idx], "score": float(distances[0][i])})
    return results

def ask_llm_ollama(query, context_chunks, model_name="mistral"):
    context_text = "\n\n".join([c["chunk"] for c in context_chunks])
    prompt = f"""
You are a helpful assistant. Use the following document excerpts to answer the question.
Summarize all the provided information into a single concise answer.

Context:
{context_text}

Question: {query}

Answer in one clear and small not so big, summarized response:
"""
    result = subprocess.run(
        ["ollama", "run", model_name],
        input=prompt.encode("utf-8"),
        capture_output=True
    )
    return result.stdout.decode("utf-8").strip()
