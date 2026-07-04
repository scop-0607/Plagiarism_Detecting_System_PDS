import React, { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [theme, setTheme] = useState('light');
  const [doc1, setDoc1] = useState('');
  const [doc2, setDoc2] = useState('');
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fileInput1 = useRef(null);
  const fileInput2 = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleFileUpload = (e, setFile, setDoc) => {
    const file = e.target.files[0];
    if (file) {
      setFile(file);
      setDoc(file.name); // Show filename in textarea as placeholder/indicator
    }
  };

  const checkPlagiarism = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    
    // Doc 1
    if (file1) {
      formData.append('input_type1', 'file');
      formData.append('file1', file1);
    } else {
      formData.append('input_type1', 'text');
      formData.append('text1', doc1);
    }

    // Doc 2
    if (file2) {
      formData.append('input_type2', 'file');
      formData.append('file2', file2);
    } else {
      formData.append('input_type2', 'text');
      formData.append('text2', doc2);
    }

    try {
      const response = await fetch('http://localhost:8001/check', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to check plagiarism');
      }

      const data = await response.json();
      setResult(data);
      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (risk) => {
    switch (risk) {
      case 'Low': return '#22c55e'; // Green
      case 'Moderate': return '#eab308'; // Yellow
      case 'High': return '#f97316'; // Orange
      case 'Critical': return '#ef4444'; // Red
      default: return '#3b82f6';
    }
  };

  return (
    <div className="app-container">
      <header>
        <div className="logo-container">
          <h1>PDS.PLAGIARISM</h1>
        </div>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
        </button>
      </header>

      <main className="comparison-grid">
        <div className="doc-pane">
          <div className="pane-header">
            <h3>Document 1</h3>
            <button className="upload-btn" onClick={() => fileInput1.current.click()}>
              {file1 ? '📎 Change File' : '📁 Upload PDF/Docx'}
            </button>
            <input 
              type="file" 
              ref={fileInput1} 
              hidden 
              onChange={(e) => handleFileUpload(e, setFile1, setDoc1)} 
              accept=".pdf,.docx,.txt"
            />
          </div>
          <textarea 
            placeholder="Type or paste content here..."
            value={doc1}
            onChange={(e) => {
              setDoc1(e.target.value);
              setFile1(null); // Clear file if user starts typing
            }}
            readOnly={!!file1}
          />
        </div>

        <div className="doc-pane">
          <div className="pane-header">
            <h3>Document 2</h3>
            <button className="upload-btn" onClick={() => fileInput2.current.click()}>
              {file2 ? '📎 Change File' : '📁 Upload PDF/Docx'}
            </button>
            <input 
              type="file" 
              ref={fileInput2} 
              hidden 
              onChange={(e) => handleFileUpload(e, setFile2, setDoc2)} 
              accept=".pdf,.docx,.txt"
            />
          </div>
          <textarea 
            placeholder="Type or paste content here..."
            value={doc2}
            onChange={(e) => {
              setDoc2(e.target.value);
              setFile2(null);
            }}
            readOnly={!!file2}
          />
        </div>
      </main>

      <div className="controls">
        <button 
          className="check-btn" 
          onClick={checkPlagiarism}
          disabled={loading || (!doc1 && !file1) || (!doc2 && !file2)}
        >
          {loading ? <div className="loading-spinner"></div> : 'Check Plagiarism'}
        </button>
      </div>

      {error && <div className="error-msg" style={{color: '#ef4444', textAlign: 'center'}}>{error}</div>}

      {result && (
        <div id="results" className="results-card">
          <div className="score-display">
            <div 
              className="score-circle" 
              style={{ 
                '--percentage': `${result.similarity}%`, 
                '--score-color': getScoreColor(result.risk_level) 
              }}
            >
              <div className="score-text">
                {result.similarity}<span>% Match</span>
              </div>
            </div>
          </div>
          
          <div className="verdict-badge" style={{ background: getScoreColor(result.risk_level) }}>
            {result.verdict}
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{result.lcs_length}</div>
              <div className="stat-label">Matching Tokens</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{result.doc1_word_count}</div>
              <div className="stat-label">Doc 1 Words</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{result.doc2_word_count}</div>
              <div className="stat-label">Doc 2 Words</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
