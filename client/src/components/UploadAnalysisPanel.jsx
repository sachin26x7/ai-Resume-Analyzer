import { useState, useRef } from 'react';
import {
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { PRESET_ROLES } from '../services/clientNlpEngine';

const POPULAR_SUGGESTIONS = [
  'React.js', 'Node.js', 'Express.js', 'TypeScript', 'JavaScript', 'Python',
  'Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'MongoDB', 'Docker',
  'Kubernetes', 'AWS', 'Azure', 'GCP', 'GraphQL', 'RESTful APIs',
  'Microservices', 'Redux', 'Tailwind CSS', 'Git', 'CI/CD Pipelines'
];

export default function UploadAnalysisPanel({
  onAnalyze,
  onReset,
  analysisError,
  onClearAnalysisError,
  isAnalyzing,
  resumeText,
  setResumeText,
  selectedFile,
  setSelectedFile,
  targetJobTitle,
  setTargetJobTitle,
  targetJobDescription,
  setTargetJobDescription,
  jobRequiredSkills,
  setJobRequiredSkills,
  preferences,
  setPreferences,
}) {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'text'
  const [newSkillInput, setNewSkillInput] = useState('');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [fileError, setFileError] = useState(null);
  const [textError, setTextError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Returns a human-readable error string if text looks like a non-resume document.
  const detectNonResumeDocument = (text) => {
    const hardRejectPatterns = [
      { pattern: /\b(invoice|bill\s*no\.?|billing\s+address|amount\s+due|payment\s+due|total\s+amount|gst\s+number|tax\s+invoice|receipt\s+no)\b/i, label: 'invoice or bill' },
      { pattern: /\b(question\s+paper|exam\s+paper|answer\s+key|roll\s+no\.?|exam\s+instructions|time\s+allowed|maximum\s+marks|section\s+[a-z]:\s*(attempt|answer))\b/i, label: 'exam question paper' },
      { pattern: /\b(chapter\s+\d+|table\s+of\s+contents|textbook|syllabus|lesson\s+plan|lecture\s+notes|assignment\s+no\.?|course\s+material|study\s+guide)\b/i, label: 'study material or textbook' },
      { pattern: /\b(marksheet|mark\s+sheet|grade\s+card|result\s+card|semester\s+result|cgpa\s+details\s+by\s+subject|subject\s+code\s+.{0,20}marks\s+obtained)\b/i, label: 'marksheet or grade card' },
      { pattern: /\b(newspaper|article\s+by|editorial|published\s+in|volume\s+\d+,?\s+issue\s+\d+|copyright\s+\d{4}\s+all\s+rights\s+reserved)\b/i, label: 'newspaper or article' },
      { pattern: /\b(utility\s+bill|electricity\s+bill|water\s+bill|mobile\s+bill|meter\s+reading|units\s+consumed|customer\s+id\s*:)\b/i, label: 'utility bill' },
      { pattern: /\b(bank\s+statement|account\s+summary|transaction\s+date|debit|credit|opening\s+balance|closing\s+balance|ifsc\s+code)\b/i, label: 'bank statement' },
    ];

    for (const { pattern, label } of hardRejectPatterns) {
      if (pattern.test(text)) {
        return `This document appears to be a ${label}, not a resume. Please upload your Resume or CV.`;
      }
    }

    const wordCount = text.match(/\S+/g)?.length || 0;
    if (wordCount > 100) {
      const hasResumeSection = /\b(experience|education|skills|projects|summary|objective|work\s+history|employment|qualifications)\b/i.test(text);
      const hasContactOrIdentity = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text)
        || /\b(linkedin|github)\.com\b/i.test(text)
        || /(?:\+?\d[\d\s().-]{8,}\d)/.test(text)
        || /\b(resume|curriculum\s+vitae|cv)\b/i.test(text);
      const hasCareerLanguage = /\b(developed|engineered|managed|designed|deployed|worked|built|led|implemented|responsible)\b/i.test(text);

      if (!hasResumeSection && !hasContactOrIdentity && !hasCareerLanguage) {
        return 'This document does not appear to be a Resume or CV. Please upload a document with sections like Experience, Skills, and Education.';
      }
    }

    return null;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file) => {
    setFileError(null);
    onClearAnalysisError?.();
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    const validExts = ['.pdf', '.docx', '.txt'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();

    if (!validTypes.includes(file.type) && !validExts.includes(fileExt)) {
      setFileError('Please upload a valid PDF, DOCX, or TXT resume file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError('File size exceeds the 10 MB limit.');
      return;
    }

    if (file.type === 'text/plain' || fileExt === '.txt') {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target.result;
        const docError = detectNonResumeDocument(text);
        if (docError) {
          setFileError(docError);
          return;
        }
        setSelectedFile(file);
        setResumeText(text);
      };
      reader.readAsText(file);
    } else {
      setSelectedFile(file);
      if (!resumeText) {
        setResumeText(`[Parsed from ${file.name}] Technical Profile and Experience`);
      }
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectPreset = (idx) => {
    setSelectedPresetIndex(idx);
    if (idx >= 0 && idx < PRESET_ROLES.length) {
      const preset = PRESET_ROLES[idx];
      setTargetJobTitle(preset.title);
      setTargetJobDescription(preset.description);
      setJobRequiredSkills([...preset.requiredSkills]);
    }
  };

  const handleAddSkill = (skillToAdd) => {
    const s = (skillToAdd || newSkillInput).trim();
    if (!s) return;
    if (!jobRequiredSkills.some((existing) => existing.toLowerCase() === s.toLowerCase())) {
      setJobRequiredSkills([...jobRequiredSkills, s]);
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setJobRequiredSkills(jobRequiredSkills.filter((s) => s !== skillToRemove));
  };

  const handleKeyDownSkill = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTextError(null);
    if (!selectedFile && !resumeText.trim()) {
      const message = 'Upload a resume file or paste your resume text to begin analysis.';
      if (activeTab === 'text') setTextError(message);
      else setFileError(message);
      return;
    }
    if (!selectedFile && resumeText.trim()) {
      const docError = detectNonResumeDocument(resumeText);
      if (docError) {
        setTextError(docError);
        return;
      }
    }
    onAnalyze();
  };

  const handleResumeTextChange = (e) => {
    setTextError(null);
    setResumeText(e.target.value);
  };

  const handleReset = () => {
    handleRemoveFile();
    setResumeText('');
    setTextError(null);
    onClearAnalysisError?.();
    handleSelectPreset(0);
    setPreferences({ preferredLocation: 'Any', preferredSalary: 'Any' });
    onReset();
  };

  const wordCount = resumeText.split(/\s+/).filter(Boolean).length;

  return (
    <div id="upload-panel">
      <div className="bg-card rounded-xl border border-line shadow-[var(--shadow-card)] overflow-hidden">
        {/* Step Overview Strip */}
        <div className="px-6 py-3.5 bg-surface border-b border-line flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-secondary">
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-accent-soft text-accent-ink border border-accent-border text-[11px] font-semibold grid place-items-center">
                1
              </span>
              <span className="font-medium text-ink">Add resume</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-elevated text-ink-secondary border border-line text-[11px] font-semibold grid place-items-center">
                2
              </span>
              <span>Target role &amp; skills</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-elevated text-ink-secondary border border-line text-[11px] font-semibold grid place-items-center">
                3
              </span>
              <span>Instant ATS score &amp; critique</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {['PDF', 'DOCX', 'TXT'].map((fmt) => (
              <span
                key={fmt}
                className="px-2 py-0.5 rounded border border-line bg-card text-[10px] font-mono font-medium text-ink-secondary"
              >
                {fmt}
              </span>
            ))}
            <span className="text-[11px] text-ink-muted ml-1">Max 10 MB</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* LEFT COLUMN: Resume Input */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">1. Upload or paste your resume</h3>
                </div>

                <div className="inline-flex p-1 rounded-lg bg-surface border border-line text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === 'upload'
                        ? 'bg-card text-ink border border-line shadow-sm'
                        : 'text-ink-secondary hover:text-ink border border-transparent'
                    }`}
                  >
                    Upload file
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('text')}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      activeTab === 'text'
                        ? 'bg-card text-ink border border-line shadow-sm'
                        : 'text-ink-secondary hover:text-ink border border-transparent'
                    }`}
                  >
                    Paste text
                  </button>
                </div>
              </div>

              {/* TAB 1: FILE DROPZONE */}
              {activeTab === 'upload' && (
                <div className="space-y-3">
                  {!selectedFile ? (
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label="Choose a resume file, or drag and drop it here"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`border border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 min-h-[210px] ${
                        isDragging
                          ? 'border-accent bg-accent-soft'
                          : 'border-line-hover bg-surface hover:border-accent hover:bg-elevated/60'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileChange}
                        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                        className="hidden"
                      />
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-ink">
                          Drop your resume here, or <span className="text-accent-ink underline underline-offset-4">browse files</span>
                        </p>
                        <p className="text-xs text-ink-muted">
                          Supports PDF, DOCX, and TXT up to 10 MB
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-surface border border-line flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            {(selectedFile.size / 1024).toFixed(1)} KB • Ready for ATS analysis
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="p-2 rounded-lg text-ink-muted hover:text-tone-error-text hover:bg-tone-error-bg transition-colors"
                        title="Remove uploaded resume"
                        aria-label="Remove uploaded resume"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {(fileError || analysisError) && (
                    <div
                      role="alert"
                      className="text-xs text-tone-error-text bg-tone-error-bg p-3 rounded-lg border border-tone-error-border"
                    >
                      <span>{fileError || analysisError}</span>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PASTE TEXT */}
              {activeTab === 'text' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-ink-secondary">
                    <label htmlFor="resume-text-input">Paste your plain resume text:</label>
                    <span className="font-mono text-ink-muted">{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
                  </div>
                  <textarea
                    id="resume-text-input"
                    rows={8}
                    value={resumeText}
                    onChange={handleResumeTextChange}
                    placeholder="Paste resume text including Summary, Experience, Skills, Projects, and Education..."
                    className={`w-full rounded-xl p-3.5 text-xs font-mono leading-relaxed resize-y border bg-field text-ink ${
                      textError ? 'border-tone-error-border' : 'border-line'
                    }`}
                  />
                  {(textError || analysisError) && (
                    <div
                      role="alert"
                      className="text-xs text-tone-error-text bg-tone-error-bg p-3 rounded-lg border border-tone-error-border"
                    >
                      <span>{textError || analysisError}</span>
                    </div>
                  )}
                </div>
              )}

              {/* What Happens Next / Tips */}
              <div className="p-3.5 rounded-lg bg-surface border border-line text-xs text-ink-secondary leading-relaxed">
                <p className="m-0">
                  <strong className="font-semibold text-ink">What happens next:</strong> Your resume is scored on keyword alignment, semantic similarity, section structure, and measurable impact—then paired with rewritten bullets and role recommendations.
                </p>
              </div>
            </div>

            {/* RIGHT COLUMN: Target Role & Skills */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">2. Target role &amp; skills</h3>
                </div>
                <span className="text-[11px] font-medium text-ink-muted">Customizable</span>
              </div>

              {/* Role Selector */}
              <div className="space-y-1.5">
                <label htmlFor="target-role-select" className="text-xs font-medium text-ink-secondary block">
                  Target industry role
                </label>
                <select
                  id="target-role-select"
                  value={selectedPresetIndex}
                  onChange={(e) => handleSelectPreset(Number(e.target.value))}
                  className="w-full rounded-lg px-3 py-2 text-xs font-medium bg-field text-ink border border-line"
                >
                  {PRESET_ROLES.map((role, idx) => (
                    <option key={idx} value={idx}>
                      {role.title}
                    </option>
                  ))}
                  <option value={-1}>+ Custom Target Role...</option>
                </select>
              </div>

              {/* Custom Role Inputs */}
              {selectedPresetIndex === -1 && (
                <div className="space-y-2 pt-0.5 animate-fadeIn">
                  <input
                    type="text"
                    value={targetJobTitle}
                    onChange={(e) => setTargetJobTitle(e.target.value)}
                    placeholder="e.g. AI Research Engineer or DevOps Lead"
                    className="w-full rounded-lg px-3 py-2 text-xs bg-field text-ink border border-line"
                  />
                  <textarea
                    rows={2}
                    value={targetJobDescription}
                    onChange={(e) => setTargetJobDescription(e.target.value)}
                    placeholder="Paste job description keywords & responsibilities..."
                    className="w-full rounded-lg px-3 py-2 text-xs bg-field text-ink border border-line"
                  />
                </div>
              )}

              {/* Required Skills Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="custom-skill-input" className="text-xs font-medium text-ink-secondary">
                    Required skills ({jobRequiredSkills.length})
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    id="custom-skill-input"
                    type="text"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={handleKeyDownSkill}
                    placeholder="Add skill (e.g. Docker, GraphQL)..."
                    className="flex-1 rounded-lg px-3 py-1.5 text-xs bg-field text-ink border border-line"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill()}
                    disabled={!newSkillInput.trim()}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-elevated hover:bg-accent hover:text-white text-ink border border-line hover:border-accent transition-colors shrink-0 disabled:opacity-45 disabled:pointer-events-none"
                  >
                    Add
                  </button>
                </div>

                {/* Active Skill Chips */}
                <div className="p-2.5 rounded-lg bg-surface border border-line min-h-[72px] max-h-36 overflow-y-auto">
                  {jobRequiredSkills.length === 0 ? (
                    <p className="text-xs text-ink-muted text-center py-3 m-0">
                      No target skills added. Type above or pick from suggestions below.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {jobRequiredSkills.map((skill, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-md text-[11px] font-mono bg-accent-soft text-accent-ink border border-accent-border font-medium"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="p-0.5 rounded hover:bg-tone-error-bg hover:text-tone-error-text transition-colors"
                            title={`Remove ${skill}`}
                            aria-label={`Remove ${skill}`}
                          >
                            <X className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Add Suggestions */}
                <div className="space-y-1.5 pt-0.5">
                  <span className="text-[11px] font-medium text-ink-muted block">Quick-add skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_SUGGESTIONS.filter(
                      (s) => !jobRequiredSkills.some((existing) => existing.toLowerCase() === s.toLowerCase())
                    )
                      .slice(0, 7)
                      .map((sug, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={() => handleAddSkill(sug)}
                          className="px-2 py-1 rounded-md text-[11px] font-mono bg-card text-ink-secondary hover:text-ink hover:border-line-hover border border-line transition-colors"
                        >
                          + {sug}
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label htmlFor="pref-location" className="text-xs font-medium text-ink-secondary">
                    Preferred location
                  </label>
                  <select
                    id="pref-location"
                    value={preferences.preferredLocation}
                    onChange={(e) => setPreferences({ ...preferences, preferredLocation: e.target.value })}
                    className="w-full rounded-lg px-2.5 py-2 text-xs bg-field text-ink border border-line"
                  >
                    <option value="Any">Any / Global</option>
                    <option value="Remote">Remote Only</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Bengaluru">Bengaluru, India</option>
                    <option value="Kolkata">Kolkata, India</option>
                    <option value="San Francisco">San Francisco, USA</option>
                    <option value="New York">New York, USA</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pref-salary" className="text-xs font-medium text-ink-secondary">
                    Compensation tier
                  </label>
                  <select
                    id="pref-salary"
                    value={preferences.preferredSalary}
                    onChange={(e) => setPreferences({ ...preferences, preferredSalary: e.target.value })}
                    className="w-full rounded-lg px-2.5 py-2 text-xs bg-field text-ink border border-line"
                  >
                    <option value="Any">Market Standard</option>
                    <option value="High">Top Tier ($120k+ / ₹18LPA+)</option>
                    <option value="Senior">Executive Tier ($160k+ / ₹25LPA+)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Loading Progress Banner */}
          {isAnalyzing && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-lg bg-accent-soft border border-accent-border flex items-center gap-3 text-xs text-accent-ink"
            >
              <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2} aria-hidden="true" />
              <div>
                <span className="font-semibold">Analyzing resume against {targetJobTitle}...</span>
                <span className="text-ink-secondary ml-1.5">
                  Extracting skills, scoring ATS compatibility, and generating recruiter feedback.
                </span>
              </div>
            </div>
          )}

          {/* Footer Action Bar */}
          <div className="pt-4 border-t border-line flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">
              Results appear directly below with exportable PDF audit report.
            </span>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleReset}
                disabled={isAnalyzing}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg font-medium text-xs text-ink-secondary hover:text-ink bg-surface hover:bg-elevated border border-line transition-colors disabled:opacity-50"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium text-xs text-white bg-accent hover:bg-accent-hover flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                    <span>Analyzing resume...</span>
                  </>
                ) : (
                  <span>Run ATS analysis</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
