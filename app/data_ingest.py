import pdfplumber
import json
import faiss
import pickle
from sentence_transformers import SentenceTransformer
import os

# Folder where you want all files
OUTPUT_DIR = r"C:\Users\dell\Desktop\Ingres\INGRES\data"
pdf_path = os.path.join(OUTPUT_DIR, "GEC User_manual.pdf")

def chunk_pdf(pdf_path, chunk_size=500, output_path=os.path.join(OUTPUT_DIR, "chunks.json")):
    print(f"🔎 Opening PDF: {pdf_path}")
    if not os.path.exists(pdf_path):
        print("❌ PDF file not found!")
        return []

    all_text = ""
    with pdfplumber.open(pdf_path) as pdf:
        print(f"✅ Opened PDF, total pages: {len(pdf.pages)}")
        for i, page in enumerate(pdf.pages, start=1):
            text = page.extract_text()
            if text:
                print(f"📄 Page {i} extracted, length={len(text)}")
                all_text += text + "\n"
            else:
                print(f"⚠️ Page {i} had no text")

    if not all_text.strip():
        print("❌ No text extracted from PDF.")
        return []

    chunks = [all_text[i:i+chunk_size] for i in range(0, len(all_text), chunk_size)]
    print(f"✅ Created {len(chunks)} chunks")

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=2)
    print(f"✅ Chunks saved to {output_path}")

    return chunks

def create_faiss_index(
    chunks,
    index_path=os.path.join(OUTPUT_DIR, "faiss_index.index"),
    metadata_path=os.path.join(OUTPUT_DIR, "chunks.pkl")
):
    if not chunks:
        print("❌ No chunks to index")
        return None, None

    print("🔎 Loading SentenceTransformer model...")
    model = SentenceTransformer("all-mpnet-base-v2")

    print("🔎 Encoding chunks...")
    embeddings = model.encode(chunks, convert_to_numpy=True)
    print(f"✅ Got embeddings: shape={embeddings.shape}")

    faiss.normalize_L2(embeddings)
    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)

    faiss.write_index(index, index_path)
    print(f"✅ FAISS index saved to {index_path}")

    metadata = {"chunks": chunks, "model_name": "all-mpnet-base-v2"}
    with open(metadata_path, "wb") as f:
        pickle.dump(metadata, f)
    print(f"✅ Metadata saved to {metadata_path}")

    return index, model

# ---- RUN ----
chunks = chunk_pdf(pdf_path)
index, model = create_faiss_index(chunks)
