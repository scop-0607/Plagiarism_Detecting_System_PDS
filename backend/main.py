import os
import re
import io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from docx import Document
from typing import List, Optional

app = FastAPI(title="Plagiarism Detection API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def preprocess_text(text: str) -> List[str]:
    """Lowercase, remove punctuation, and tokenize."""
    text = text.lower()
    # Remove non-alphanumeric characters except spaces
    text = re.sub(r'[^a-z0-9\s]', '', text)
    return text.split()

def calculate_lcs(words1: List[str], words2: List[str]) -> int:
    """Computes the Longest Common Subsequence length using Dynamic Programming."""
    m, n = len(words1), len(words2)
    if m == 0 or n == 0:
        return 0
    
    # Use space optimization to reduce memory footprint from O(m*n) to O(min(m,n))
    # Standard O(m*n) approach as per documentation for clarity but slightly optimized
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if words1[i-1] == words2[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
    
    return dp[m][n]

def extract_text_from_file(file: UploadFile) -> str:
    filename = file.filename.lower()
    content = ""
    
    try:
        if filename.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(file.file.read()))
            for page in reader.pages:
                content += page.extract_text() or ""
        elif filename.endswith(".docx"):
            doc = Document(io.BytesIO(file.file.read()))
            for para in doc.paragraphs:
                content += para.text + "\n"
        elif filename.endswith(".txt"):
            content = file.file.read().decode("utf-8")
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use PDF, DOCX, or TXT.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
    
    return content

@app.post("/check")
async def check_plagiarism(
    input_type1: str = Form(...), # "text" or "file"
    input_type2: str = Form(...),
    text1: Optional[str] = Form(None),
    text2: Optional[str] = Form(None),
    file1: Optional[UploadFile] = File(None),
    file2: Optional[UploadFile] = File(None)
):
    # Get content for doc 1
    content1 = ""
    if input_type1 == "file" and file1:
        content1 = extract_text_from_file(file1)
    elif input_type1 == "text" and text1:
        content1 = text1
    
    # Get content for doc 2
    content2 = ""
    if input_type2 == "file" and file2:
        content2 = extract_text_from_file(file2)
    elif input_type2 == "text" and text2:
        content2 = text2

    if not content1 or not content2:
        raise HTTPException(status_code=400, detail="Both documents must have content.")

    words1 = preprocess_text(content1)
    words2 = preprocess_text(content2)

    lcs_len = calculate_lcs(words1, words2)
    
    # Formula requested by user: (2 * LCS) / (len1 + len2) * 100
    total_len = len(words1) + len(words2)
    if total_len == 0:
        similarity = 0.0
    else:
        similarity = (2 * lcs_len / total_len) * 100

    # Risk level thresholds based on user request (Industry Standard)
    if similarity < 25:
        risk = "Low"
        color = "green"
    elif similarity < 50:
        risk = "Moderate"
        color = "yellow"
    elif similarity < 75:
        risk = "High"
        color = "orange"
    else:
        risk = "Critical"
        color = "red"

    return {
        "similarity": round(similarity, 2),
        "lcs_length": lcs_len,
        "doc1_word_count": len(words1),
        "doc2_word_count": len(words2),
        "risk_level": risk,
        "color": color,
        "verdict": f"{risk} Risk - Possible Plagiarism" if similarity >= 25 else "Low Risk - Likely Original"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
