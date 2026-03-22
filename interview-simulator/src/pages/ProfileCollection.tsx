import { useState } from 'react';
import { useInterview, type CandidateProfile } from '../context/InterviewContext';
import * as pdfjsLib from 'pdfjs-dist';
import './ProfileCollection.css';
import './ProfileCollectionAdditions.css';

// Initialize PDF.js worker securely for ES Module environments (v4+)
if (!pdfjsLib.GlobalWorkerOptions.workerPort) {
  const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url);
  pdfjsLib.GlobalWorkerOptions.workerPort = new Worker(workerUrl, { type: 'module' });
}

export default function ProfileCollection() {
  const { startInterview, goHome, isolatedRoundTarget } = useInterview();
  const [formData, setFormData] = useState<CandidateProfile>({
    role: '',
    tier: '',
    experience: '',
    domain: '',
    difficulty: '',
    resumeText: '',
    atsScore: null
  });

  const [isParsing, setIsParsing] = useState(false);
  const [pdfFileName, setPdfFileName] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert("Please upload a valid PDF file.");
      return;
    }

    setPdfFileName(file.name);
    setIsParsing(true);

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
      
      // Calculate realistic Mock ATS Score based on text length and form data match
      const wordCount = fullText.split(/\s+/).length;
      let score = 50; // base score
      if (wordCount > 200) score += 15;
      if (wordCount > 400) score += 10;
      
      const roleTarget = formData.role.toLowerCase();
      const domainTarget = formData.domain.toLowerCase();
      
      if (roleTarget && fullText.toLowerCase().includes(roleTarget)) score += 10;
      if (domainTarget && fullText.toLowerCase().includes(domainTarget)) score += 10;
      if (fullText.toLowerCase().includes('experience') || fullText.toLowerCase().includes('project')) score += 5;
      
      // Cap at 98 for realism
      score = Math.min(score, 98);
      
      // Add slight randomness 0-2%
      score += Math.floor(Math.random() * 2);
      
      // ensure we don't go over 100
      score = Math.min(score, 99);

      setFormData(prev => ({ ...prev, resumeText: fullText, atsScore: score }));
    } catch (error: any) {
      console.error("Error parsing PDF:", error);
      alert("Failed to read PDF. You can paste your resume text manually. Reason: " + (error?.message || error));
    } finally {
      setIsParsing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startInterview(formData);
  };

  return (
    <div className="profile-wrapper">
      <div className="profile-card glass-panel animate-fade-in">
        <div className="profile-header" style={{ position: 'relative' }}>
          <button 
            type="button"
            onClick={goHome} 
            className="btn-secondary" 
            style={{ position: 'absolute', top: '-1rem', left: '-1rem', padding: '0.4rem 0.8rem', fontSize: '0.8rem', border: 'none', background: 'transparent' }}
          >
            &larr; Back to Hub
          </button>
          <div className="logo-mark mx-auto">∞</div>
          <h2 className="gradient-text">Calibrating Apex AI</h2>
          <p>Please provide your candidate profile to initialize the simulation matrix.</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label>Target Role</label>
            <input 
              type="text" 
              name="role" 
              className="input-field" 
              placeholder="e.g. SDE, Data Analyst, Product Manager..." 
              required 
              value={formData.role} 
              onChange={handleChange} 
            />
          </div>

          <div className="form-group">
            <label>Target Company Tier</label>
            <select name="tier" className="input-field" required value={formData.tier} onChange={handleChange}>
              <option value="" disabled>Select Tier</option>
              <option value="FAANG">FAANG / Top Tech</option>
              <option value="Growth Startup">Growth Startup</option>
              <option value="Mid-tier MNC">Mid-tier MNC</option>
              <option value="Govt / PSU">Govt / PSU</option>
            </select>
          </div>

          <div className="form-group double">
            <div className="sub-group">
              <label>Experience</label>
              <input 
                type="text" 
                name="experience" 
                className="input-field" 
                placeholder="e.g. 3rd Year, 2 YOE" 
                required 
                value={formData.experience} 
                onChange={handleChange} 
              />
            </div>
            
            <div className="sub-group">
              <label>Domain</label>
              <input 
                type="text" 
                name="domain" 
                className="input-field" 
                placeholder="e.g. CS, ECE" 
                required 
                value={formData.domain} 
                onChange={handleChange} 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Difficulty Level</label>
            <div className="radio-group">
              {['Beginner', 'Intermediate', 'Advanced'].map(level => (
                <label key={level} className={`radio-label ${formData.difficulty === level ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="difficulty" 
                    value={level} 
                    checked={formData.difficulty === level} 
                    onChange={handleChange} 
                    required
                  />
                  {level}
                </label>
              ))}
            </div>
          </div>

          {/* Conditionally show Resume Upload only for Full Pipeline (-99), Technical (2), or HR/Managerial (6) */}
          {(isolatedRoundTarget === null || isolatedRoundTarget === -99 || isolatedRoundTarget === 2 || isolatedRoundTarget === 6) && (
            <div className="form-group">
              <label>Upload Resume (PDF format) <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 'normal' }}>- Used for context & ATS</span></label>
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
                    {isParsing ? 'Analyzing your profile...' : (pdfFileName || 'Drag & Drop PDF here or Click to Browse')}
                  </span>
                </label>
              </div>
              
              {formData.atsScore !== null && (
                <div className="ats-score-badge animate-fade-in">
                  <div className="ats-circle" style={{ '--score': formData.atsScore } as any}>
                    {formData.atsScore}%
                  </div>
                  <div className="ats-info">
                    <strong>ATS Confidence Score</strong>
                    <p>Based on keyword match with {formData.role || 'your target role'}</p>
                  </div>
                </div>
              )}
              
              {!pdfFileName && (
                <textarea 
                  name="resumeText"
                  className="input-field mt-3"
                  placeholder="Or paste your Resume / CV text here... (Optional)"
                  rows={2}
                  value={formData.resumeText}
                  onChange={(e) => handleChange(e as any)}
                />
              )}
            </div>
          )}

          <button type="submit" className="btn-primary start-btn" disabled={isParsing}>
            {isParsing ? 'ANALYZING PROFILE...' : 'START INTERVIEW'}
          </button>
        </form>
      </div>
    </div>
  );
}
