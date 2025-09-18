import pdfplumber
import json
import faiss
import pickle
from sentence_transformers import SentenceTransformer


def chunk_pdf(pdf_path, chunk_size=500, output_path="chunks.json"):
    all_text = ""

    # Extract text from PDF
    with pdfplumber.open(pdf_path) as pdf:
        for page_num, page in enumerate(pdf.pages, start=1):
            text = page.extract_text()
            if text:
                all_text += text + "\n"

    # Split into chunks
    chunks = [all_text[i:i+chunk_size] for i in range(0, len(all_text), chunk_size)]

    # Save chunks to JSON
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=2)

    print(f"✅ Saved {len(chunks)} chunks to {output_path}")
    return chunks


def create_faiss_index(chunks, index_path="faiss_index.index", metadata_path="chunks.pkl"):
    # Load a sentence transformer model
    model = SentenceTransformer("all-mpnet-base-v2")

    # Create embeddings
    embeddings = model.encode(chunks, convert_to_numpy=True)

    # Normalize embeddings
    faiss.normalize_L2(embeddings)

    # Create FAISS index
    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)

    # Save FAISS index
    faiss.write_index(index, index_path)

    # Save metadata (chunks + model used)
    metadata = {
        "chunks": chunks,
        "model_name": "all-mpnet-base-v2"
    }
    with open(metadata_path, "wb") as f:
        pickle.dump(metadata, f)

    print(f"✅ FAISS index saved to {index_path}")
    print(f"✅ Metadata saved to {metadata_path}")

    return index, model


if __name__ == "__main__":
    pdf_file = "data/GEC User_manual.pdf"
    chunks_file = "data/GW_chunks.json"
    index_file = "data/GW_faiss.index"
    metadata_file = "data/GW_metadata.pkl"

    # Step 1: Chunk the PDF & save
    chunks = chunk_pdf(pdf_file, chunk_size=1000, output_path=chunks_file)

    # Step 2: Create FAISS index + metadata
    index, model = create_faiss_index(chunks, index_file, metadata_file)
