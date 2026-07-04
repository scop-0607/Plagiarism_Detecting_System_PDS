# Plagiarism Detecting System (PDS)

A professional, aesthetic Plagiarism Detection System built with **React** (Frontend) and **FastAPI** (Backend). The system utilizes the **Longest Common Subsequence (LCS)** algorithm to compare two documents and determine the similarity percentage, providing a risk-level assessment.

## 🚀 Features

- **Multi-format Support**: Upload `.pdf`, `.docx`, or `.txt` files.
- **Real-time Comparison**: Compare text-to-text, file-to-file, or text-to-file.
- **Accurate Algorithm**: Uses the Longest Common Subsequence (LCS) for precise character-matching logic.
- **Risk Assessment**: Categorizes similarity into Low, Moderate, High, and Critical risk levels.
- **Modern UI**: Sleek, responsive design with glassmorphism effects and smooth animations.

## 📁 Project Structure

```text
project_PDS/
├── backend/                # FastAPI Application
│   ├── main.py             # Server logic & LCS algorithm
│   └── requirements.txt    # Python dependencies
├── frontend/               # React + Vite Application
│   ├── src/                # Component logic & Styling
│   ├── public/             # Static assets
│   ├── package.json        # Frontend dependencies
│   └── vite.config.js      # Vite configuration
├── DATA/                   # Documentation and Sample data
│   └── Doc_PDS_80.pdf      # Project requirements/documentation
└── .gitignore              # Repository ignore rules
```

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Framer Motion, Axios, Lucide React.
- **Backend**: Python, FastAPI, Uvicorn, PyPDF, Python-Docx.
- **Algorithm**: Longest Common Subsequence (LCS).

## 🔧 Installation & Setup

### 1. Prerequisite
- Python 3.8+
- Node.js & npm

### 2. Backend Setup
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
The backend will run at `http://localhost:8000`.

### 3. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
The frontend will run at `http://localhost:5173`.

## 📈 Similarity Formula
The system calculates similarity using the following formula:
$Similarity = \frac{2 \times LCS(words1, words2)}{Length(words1) + Length(words2)} \times 100$

## 🛡️ License
This project is licensed under the MIT License.
