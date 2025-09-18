import pdfplumber
import json
import faiss
import pickle
from sentence_transformers import SentenceTransformer

def chunk_pdf(pdf_path, chunk_size=500, output_path="chunks.json"):
    all_text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                all_text += text + "\n"

    chunks = [all_text[i:i+chunk_size] for i in range(0, len(all_text), chunk_size)]

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=2)

    print(f"✅ Saved {len(chunks)} chunks to {output_path}")
    return chunks

def create_faiss_index(chunks, index_path="faiss_index.index", metadata_path="chunks.pkl"):
    model = SentenceTransformer("all-mpnet-base-v2")
    embeddings = model.encode(chunks, convert_to_numpy=True)
    faiss.normalize_L2(embeddings)

    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)

    faiss.write_index(index, index_path)

    metadata = {"chunks": chunks, "model_name": "all-mpnet-base-v2"}
    with open(metadata_path, "wb") as f:
        pickle.dump(metadata, f)

    print(f"✅ FAISS index saved to {index_path}")
    print(f"✅ Metadata saved to {metadata_path}")
    return index, model
