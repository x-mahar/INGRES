import faiss
import pickle
from sentence_transformers import SentenceTransformer
import subprocess


def load_faiss_index(index_path="data/GW_faiss.index", metadata_path="data/GW_metadata.pkl"):
    """Load FAISS index, metadata, and embedding model."""
    index = faiss.read_index(index_path)

    with open(metadata_path, "rb") as f:
        metadata = pickle.load(f)

    model = SentenceTransformer(metadata["model_name"])
    return index, metadata, model


def search_faiss(query, index, metadata, model, top_k=5):
    """Search FAISS for top_k chunks most relevant to the query."""
    query_vec = model.encode([query], convert_to_numpy=True)
    faiss.normalize_L2(query_vec)

    distances, indices = index.search(query_vec, top_k)
    results = []

    for i, idx in enumerate(indices[0]):
        if idx != -1:
            results.append({
                "chunk": metadata["chunks"][idx],
                "score": float(distances[0][i])
            })
    return results


def keyword_fallback(query, metadata_chunks):
    """Find exact string matches in chunks (useful for short terms/acronyms)."""
    results = []
    for c in metadata_chunks:
        if query.lower() in c.lower():
            results.append({"chunk": c, "score": 1.0})
    return results


def merge_results(faiss_results, keyword_results):
    """Merge FAISS + keyword fallback results, remove duplicates."""
    combined = {r["chunk"]: r for r in faiss_results}  # use chunk text as key
    for r in keyword_results:
        if r["chunk"] not in combined:
            combined[r["chunk"]] = r
    # Sort by score descending
    merged = sorted(combined.values(), key=lambda x: x["score"], reverse=True)
    return merged


def ask_llm_ollama(query, context_chunks, model_name="mistral"):
    """
    Summarize the top retrieved chunks to produce a single answer.
    """
    context_text = "\n\n".join([c["chunk"] for c in context_chunks])

    prompt = f"""
You are a helpful assistant. Use the following document excerpts to answer the question.
Summarize all the provided information into a single concise answer.
Include definitions or explanations for any acronyms or technical terms.

Context:
{context_text}

Question: {query}

Answer in one clear, summarized response:
"""
    result = subprocess.run(
        ["ollama", "run", model_name],
        input=prompt.encode("utf-8"),
        capture_output=True
    )

    return result.stdout.decode("utf-8").strip()


def retrieve_for_llm(query, index, metadata, model, top_k=5):
    """Combined function to get top chunks including keyword fallback."""
    faiss_results = search_faiss(query, index, metadata, model, top_k=top_k)
    keyword_results = keyword_fallback(query, metadata["chunks"])
    top_chunks = merge_results(faiss_results, keyword_results)
    return top_chunks[:top_k]  # return top_k chunks only


if __name__ == "__main__":
    # Load FAISS index + metadata
    index, metadata, model = load_faiss_index(
        "data/GW_faiss.index",
        "data/GW_metadata.pkl"
    )

    # Example query
    query = "BCM"

    # Retrieve top chunks
    top_chunks = retrieve_for_llm(query, index, metadata, model, top_k=5)
    print("🔎 Retrieved Chunks:")
    for c in top_chunks:
        print(f"- {c['chunk'][:150]}... (score: {c['score']:.4f})")

    # Ask LLM to summarize
    answer = ask_llm_ollama(query, top_chunks, model_name="mistral")
    print("\n💡 LLM Answer:\n", answer)
