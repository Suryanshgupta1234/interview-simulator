import { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import * as pdfjsLib from 'pdfjs-dist';
import './ProfileCollection.css'; // Reusing styles

// Initialize PDF.js worker securely for ES Module environments (v4+)
if (!pdfjsLib.GlobalWorkerOptions.workerPort) {
  const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url);
  pdfjsLib.GlobalWorkerOptions.workerPort = new Worker(workerUrl, { type: 'module' });
}

export default function ATSChecker() {
  const { goHome } = useInterview();
  const [role, setRole] = useState('');
  const [domain, setDomain] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [pdfFileName, setPdfFileName] = useState('');
  const [score, setScore] = useState<number | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert("Please upload a valid PDF file.");
      return;
    }

    setPdfFileName(file.name);
    setIsParsing(true);
    setScore(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
      
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map((item: any) => item.str).join(' ');
        fullText += pageText + ' ';
      }
      
      const wordCount = fullText.split(/\s+/).length;
      let calculated = 50; 
      if (wordCount > 200) calculated += 15;
      if (wordCount > 400) calculated += 10;
      
      if (role && fullText.toLowerCase().includes(role.toLowerCase())) calculated += 10;
      if (domain && fullText.toLowerCase().includes(domain.toLowerCase())) calculated += 10;
      if (fullText.toLowerCase().includes('experience') || fullText.toLowerCase().includes('project')) calculated += 5;
      
      calculated = Math.min(calculated, 98);
      calculated += Math.floor(Math.random() * 2);
      calculated = Math.min(calculated, 99);

      setScore(calculated);
    } catch (error: any) {
      console.error("Error parsing PDF:", error);
      alert("Failed to read PDF. You can try again. Reason: " + (error?.message || error));
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="profile-container animate-fade-in">
      <div className="setup-card glass-panel" style={{ maxWidth: '700px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
           <h2 className="gradient-text" style={{ margin: 0 }}>ATS Resume Checker</h2>
           <button onClick={goHome} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>&larr; Back to Hub</button>
        </div>
        <p className="subtitle">Evaluate your resume's keyword match against your target role instantly.</p>

        <div className="form-group">
          <label>Target Role (e.g. Frontend Engineer, Product Manager)</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Target Role" 
            value={role} 
            onChange={(e) => setRole(e.target.value)} 
          />
        </div>

        <div className="form-group">
          <label>Target Domain (e.g. React, Finance, Python)</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Target Domain" 
            value={domain} 
            onChange={(e) => setDomain(e.target.value)} 
          />
        </div>

        <div className="form-group" style={{ marginTop: '2rem' }}>
          <label>Upload Resume (PDF format)</label>
          <div className={`file-upload-area ${isParsing ? 'parsing' : ''}`}>
            <input 
              type="file" 
              accept="application/pdf" 
              onChange={handleFileUpload} 
              className="file-input"
              id="resume-upload"
            />
            <label htmlFor="resume-upload" className="file-label">
              <span className="upload-icon">📄</span>
              <span className="upload-text">
                {isParsing ? 'Analyzing layout and keywords...' : (pdfFileName || 'Drop PDF here to scan')}
              </span>
            </label>
          </div>
          
          {score !== null && (
            <div className="ats-score-badge animate-fade-in" style={{ marginTop: '2rem', padding: '2rem' }}>
              <div className="ats-circle" style={{ '--score': score, width: '100px', height: '100px', fontSize: '2rem' } as any}>
                {score}%
              </div>
              <div className="ats-info" style={{ marginLeft: '1rem' }}>
                <strong style={{ fontSize: '1.25rem' }}>ATS Match Score</strong>
                <p style={{ marginTop: '0.5rem' }}>{score > 75 ? "Excellent keyword tracking." : "You need to add more relevant keywords to pass automated screens."}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
