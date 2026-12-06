import { useState, useRef } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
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
  jobResponsibilities,
  setJobResponsibilities,
  jobRequiredSkills,
  setJobRequiredSkills,
  setPreferences,
  analysisResult,
}) {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'text'
  const [newSkillInput, setNewSkillInput] = useState('');
  const [newResponsibilityInput, setNewResponsibilityInput] = useState('');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [fileError, setFileError] = useState(null);
  const [textError, setTextError] = useState(null);
  const [roleError, setRoleError] = useState(null);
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

  const openFilePicker = () => {
    if (!fileInputRef.current) return;
    fileInputRef.current.value = '';
    fileInputRef.current.click();
  };

  const handleSelectPreset = (idx) => {
    setSelectedPresetIndex(idx);
    setRoleError(null);
    if (idx >= 0 && idx < PRESET_ROLES.length) {
      const preset = PRESET_ROLES[idx];
      setTargetJobTitle(preset.title);
      setTargetJobDescription(preset.description);
      setJobRequiredSkills([...preset.requiredSkills]);
    }
  };

  const handleToggleChecklistSkill = (skill) => {
    const exists = jobRequiredSkills.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (exists) {
      setJobRequiredSkills(jobRequiredSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase()));
    } else {
      setJobRequiredSkills([...jobRequiredSkills, skill]);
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

  const handleAddResponsibilityLine = () => {
    const line = newResponsibilityInput.trim();
    if (!line) return;
    const prefix = jobResponsibilities.trim() ? `${jobResponsibilities.trim()}\n` : '';
    const formatted = line.startsWith('•') || line.startsWith('-') ? line : `• ${line}`;
    setJobResponsibilities(`${prefix}${formatted}`.slice(0, 12000));
    setNewResponsibilityInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTextError(null);
    setRoleError(null);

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

    if (!targetJobTitle.trim()) {
      setRoleError('Please enter a target job title before running analysis.');
      return;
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
    setRoleError(null);
    setNewResponsibilityInput('');
    onClearAnalysisError?.();
    handleSelectPreset(0);
    setJobResponsibilities('');
    setPreferences({ preferredLocation: 'Any', preferredSalary: 'Any' });
    onReset();
  };

  const wordCount = resumeText.split(/\s+/).filter(Boolean).length;
  const hasResumeInput = Boolean(selectedFile || resumeText.trim());
  const activeStep = analysisResult || isAnalyzing ? 3 : hasResumeInput ? 2 : 1;

  const steps = [
    { title: 'Upload', compactTitle: 'Upload' },
    { title: 'Job description', compactTitle: 'Job details' },
    { title: 'Results', compactTitle: 'Results' },
  ];

  return (
    <div className="bg-card rounded-xl border border-line shadow-[var(--shadow-card)] overflow-hidden">
      {/* Stepper Bar */}
      <ol
        className="grid grid-cols-3 gap-2 sm:gap-4 px-4 sm:px-7 py-4 bg-surface border-b border-line m-0 list-none"
        aria-label="Resume analysis steps"
      >
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < activeStep || (stepNumber === activeStep && Boolean(analysisResult));
          const isActive = stepNumber === activeStep && !analysisResult;

          return (
            <li
              key={step.title}
              aria-current={isActive ? 'step' : undefined}
              className="flex flex-col gap-1.5 min-w-0"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-7 h-7 rounded-full border text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                    isComplete || isActive
                      ? 'bg-accent-soft border-accent-border text-accent-ink'
                      : 'bg-card border-line text-ink-muted'
                  }`}
                >
                  {isComplete ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    stepNumber
                  )}
                </span>
                {index < steps.length - 1 && (
                  <span
                    className={`hidden sm:block h-px flex-1 transition-colors ${
                      stepNumber < activeStep ? 'bg-accent' : 'bg-line'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
              <span
                className={`hidden sm:block text-xs font-medium truncate ${
                  isActive || isComplete ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {step.title}
              </span>
              <span
                className={`sm:hidden text-[11px] font-medium truncate ${
                  isActive || isComplete ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {step.compactTitle}
              </span>
            </li>
          );
        })}
      </ol>

      <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* LEFT COLUMN: Resume Upload & Job Responsibilities */}
          <div className="flex flex-col gap-5 min-w-0 lg:col-span-6">
            <section className="space-y-4 min-w-0" aria-labelledby="resume-upload-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink block">
                  Candidate Document
                </span>
                <h3 id="resume-upload-heading" className="text-sm font-semibold text-ink m-0 mt-0.5">
                  01. Upload or Paste Resume
                </h3>
              </div>

              <div className="inline-flex p-1 rounded-lg bg-surface border border-line text-xs" role="group" aria-label="Resume input method">
                <button
                  type="button"
                  aria-pressed={activeTab === 'upload'}
                  onClick={() => setActiveTab('upload')}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                    activeTab === 'upload'
                      ? 'bg-card text-ink border border-line shadow-sm'
                      : 'text-ink-secondary hover:text-ink border border-transparent'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  aria-pressed={activeTab === 'text'}
                  onClick={() => setActiveTab('text')}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                    activeTab === 'text'
                      ? 'bg-card text-ink border border-line shadow-sm'
                      : 'text-ink-secondary hover:text-ink border border-transparent'
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {activeTab === 'upload' && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  className="hidden"
                  aria-label="Choose a resume file"
                />

                {!selectedFile ? (
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Choose a resume file, or drag and drop it here"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={openFilePicker}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openFilePicker();
                      }
                    }}
                    className={`border border-dashed rounded-xl p-7 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-3.5 min-h-[248px] ${
                      isDragging
                        ? 'border-accent bg-accent-soft'
                        : 'border-line-hover bg-surface hover:border-accent hover:bg-elevated/60'
                    }`}
                  >
                    <span className="w-11 h-11 rounded-lg bg-card border border-line text-accent-ink flex items-center justify-center">
                      <Upload className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>

                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-ink m-0">
                        Drag and drop your resume here
                      </p>
                      <p className="text-xs text-ink-secondary m-0">
                        Supports PDF, DOCX, and TXT files up to 10 MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openFilePicker();
                      }}
                      className="px-4 py-2 rounded-lg bg-card hover:bg-elevated text-ink border border-line text-xs font-medium transition-colors"
                    >
                      Browse File
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-surface border border-brand-border flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-lg bg-tone-success-bg border border-tone-success-border text-tone-success-text flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate m-0">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-ink-secondary mt-0.5 mb-0">
                          {(selectedFile.size / 1024).toFixed(1)} KB · Uploaded and ready for analysis
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={openFilePicker}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-card border border-transparent hover:border-line transition-colors"
                      >
                        Replace
                      </button>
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
                  </div>
                )}

                {(fileError || analysisError) && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 text-xs text-tone-error-text bg-tone-error-bg p-3 rounded-lg border border-tone-error-border"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />
                    <span>{fileError || analysisError}</span>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'text' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-ink-secondary">
                  <label htmlFor="resume-text-input" className="font-medium">
                    Plain resume text
                  </label>
                  <span className="font-mono text-ink-muted">
                    {wordCount} {wordCount === 1 ? 'word' : 'words'}
                  </span>
                </div>
                <textarea
                  id="resume-text-input"
                  rows={12}
                  value={resumeText}
                  onChange={handleResumeTextChange}
                  placeholder="Paste resume content including Summary, Work Experience, Technical Skills, Projects, and Education..."
                  className={`w-full rounded-xl p-3.5 text-xs font-mono leading-relaxed resize-y border bg-field text-ink ${
                    textError ? 'border-tone-error-border' : 'border-line'
                  }`}
                />
                {(textError || analysisError) && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 text-xs text-tone-error-text bg-tone-error-bg p-3 rounded-lg border border-tone-error-border"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />
                    <span>{textError || analysisError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Resume Processing Summary */}
            <div className="p-4 rounded-xl bg-surface border border-line space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-accent-ink" strokeWidth={1.85} aria-hidden="true" />
                  <span>Upload Status</span>
                </span>
                <span
                  className={`font-medium ${
                    hasResumeInput ? 'text-tone-success-text' : 'text-ink-muted'
                  }`}
                >
                  {selectedFile
                    ? 'File attached'
                    : resumeText.trim()
                      ? `${wordCount} words ready`
                      : 'Waiting for resume'}
                </span>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed m-0">
                Your resume is parsed into structured sections, scored across 5 ATS criteria, and
                compared against your selected skills and job responsibilities.
              </p>
            </div>
            </section>

            <section
              className="p-5 rounded-xl bg-surface border border-line space-y-3"
              aria-labelledby="responsibilities-heading"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-line">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink block">
                    Target Job Posting
                  </span>
                  <h3 id="responsibilities-heading" className="text-sm font-semibold text-ink m-0 mt-0.5">
                    03. Job Responsibilities
                  </h3>
                  <p className="text-xs text-ink-secondary mt-1 mb-0">
                    Paste duties from the job posting to evaluate responsibility alignment and keyword coverage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setJobResponsibilities('')}
                  disabled={!jobResponsibilities}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-ink-secondary hover:text-ink hover:bg-card border border-transparent hover:border-line transition-colors inline-flex items-center gap-1 shrink-0 disabled:opacity-40 disabled:pointer-events-none"
                  aria-label="Clear job responsibilities"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              <textarea
                id="job-responsibilities"
                rows={5}
                maxLength={12000}
                value={jobResponsibilities}
                onChange={(e) => setJobResponsibilities(e.target.value)}
                placeholder="Paste job responsibilities here (one per line or bulleted), e.g.&#10;• Architect and maintain scalable RESTful APIs in Node.js&#10;• Build responsive React interfaces with TypeScript&#10;• Optimize PostgreSQL and MongoDB query performance"
                className="w-full rounded-lg p-3 text-xs leading-relaxed bg-field text-ink border border-line resize-y"
              />

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newResponsibilityInput}
                  onChange={(e) => setNewResponsibilityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddResponsibilityLine();
                    }
                  }}
                  placeholder="Add a responsibility bullet..."
                  aria-label="Add a job responsibility line"
                  className="flex-1 min-w-0 rounded-lg px-3 py-1.5 text-xs bg-field text-ink border border-line"
                />
                <button
                  type="button"
                  onClick={handleAddResponsibilityLine}
                  disabled={!newResponsibilityInput.trim()}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-card hover:bg-elevated text-ink border border-line transition-colors shrink-0 disabled:opacity-45 disabled:pointer-events-none"
                >
                  Add line
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-ink-muted">
                <span>Optional, recommended for 30% responsibility scoring</span>
                <span className="font-mono tabular-nums">
                  {jobResponsibilities.length.toLocaleString()} / 12,000 characters
                </span>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Target Role & Required Skills */}
          <div className="flex flex-col gap-5 min-w-0 lg:col-span-6">
            {/* 02. Target Role & Skills */}
            <section
              className="workspace-role-section p-5 rounded-xl bg-surface border border-line space-y-4"
              aria-labelledby="role-skills-heading"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink block">
                    Target Position
                  </span>
                  <h3 id="role-skills-heading" className="text-sm font-semibold text-ink m-0 mt-0.5">
                    02. Target Role &amp; Required Skills
                  </h3>
                </div>
                <span className="text-xs font-mono text-ink-muted">
                  {jobRequiredSkills.length} selected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="target-role-select" className="text-xs font-medium text-ink-secondary block">
                    Role preset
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

                <div className="space-y-1.5">
                  <label htmlFor="target-job-title-input" className="text-xs font-medium text-ink-secondary block">
                    Target job title
                  </label>
                  <input
                    id="target-job-title-input"
                    type="text"
                    value={targetJobTitle}
                    onChange={(e) => {
                      setRoleError(null);
                      setTargetJobTitle(e.target.value);
                    }}
                    placeholder="e.g. Full Stack MERN Developer"
                    className={`w-full rounded-lg px-3 py-2 text-xs bg-field text-ink border ${
                      roleError ? 'border-tone-error-border' : 'border-line'
                    }`}
                  />
                </div>
              </div>

              {roleError && (
                <p role="alert" className="text-xs text-tone-error-text m-0">
                  {roleError}
                </p>
              )}

              <div className="space-y-1.5">
                <label htmlFor="job-description-input" className="text-xs font-medium text-ink-secondary block">
                  Job description
                </label>
                <textarea
                  id="job-description-input"
                  rows={3}
                  value={targetJobDescription}
                  onChange={(e) => setTargetJobDescription(e.target.value)}
                  placeholder="Paste the job posting or describe the role's scope, qualifications, and expectations..."
                  className="w-full rounded-lg px-3 py-2 text-xs leading-relaxed bg-field text-ink border border-line resize-y"
                />
                <p className="text-[11px] text-ink-muted m-0">
                  Optional role context. Add day-to-day duties in Job Responsibilities below.
                </p>
              </div>

              {/* Custom Skill Entry */}
              <div className="space-y-2">
                <label htmlFor="custom-skill-input" className="text-xs font-medium text-ink-secondary block">
                  Add custom skill
                </label>
                <div className="flex gap-2">
                  <input
                    id="custom-skill-input"
                    type="text"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={handleKeyDownSkill}
                    placeholder="e.g. GraphQL, Terraform, Next.js..."
                    className="flex-1 min-w-0 rounded-lg px-3 py-2 text-xs bg-field text-ink border border-line"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill()}
                    disabled={!newSkillInput.trim()}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-card hover:bg-elevated text-ink border border-line transition-colors inline-flex items-center gap-1.5 shrink-0 disabled:opacity-45 disabled:pointer-events-none"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Selected Skill Tags */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-ink-secondary block">
                  Selected skill tags
                </span>
                <div className="p-3 rounded-lg bg-card border border-line min-h-[56px]">
                  {jobRequiredSkills.length === 0 ? (
                    <p className="text-xs text-tone-warning-text m-0">
                      No skills selected yet. Add a custom skill or toggle skills in the checklist below.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {jobRequiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-md text-[11px] font-mono font-medium bg-accent-soft text-accent-ink border border-accent-border"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="p-0.5 rounded hover:bg-card transition-colors"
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
              </div>

              {/* Required Skills Checklist */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-ink-secondary block">
                  Required skills checklist
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SUGGESTIONS.slice(0, 12).map((skill) => {
                    const checked = jobRequiredSkills.some(
                      (s) => s.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => handleToggleChecklistSkill(skill)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono inline-flex items-center gap-1 border transition-colors ${
                          checked
                            ? 'bg-accent-soft text-accent-ink border-accent-border font-medium'
                            : 'bg-card text-ink-secondary hover:text-ink border-line'
                        }`}
                      >
                        {checked ? (
                          <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                        ) : (
                          <Plus className="w-3 h-3 text-ink-muted" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>{skill}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* Loading Progress / Processing Skeleton State */}
        {isAnalyzing && (
          <div
            role="status"
            aria-live="polite"
            className="analysis-progress-state p-4 sm:p-5 rounded-xl bg-accent-soft border border-accent-border text-xs text-accent-ink"
          >
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={2} aria-hidden="true" />
              <div>
                <p className="font-semibold m-0">Analyzing resume for {targetJobTitle}...</p>
                <p className="text-ink-secondary mt-1 mb-0">Your report will be ready shortly.</p>
              </div>
            </div>
            <ol className="analysis-progress-steps grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 m-0 p-0 list-none" aria-label="Analysis stages">
              {['Parsing resume', 'Matching skills', 'Scoring', 'Generating suggestions'].map((label, index) => (
                <li key={label}>
                  <span className="font-mono text-ink-muted">{String(index + 1).padStart(2, '0')}</span>
                  {label}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Workspace Footer Bar */}
        <div className="pt-5 border-t border-line flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-ink-muted m-0">
            {hasResumeInput
              ? 'Ready to evaluate resume against target role, skills, and job responsibilities.'
              : 'Add a resume file or paste resume text above to enable analysis.'}
          </p>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              disabled={isAnalyzing}
              className="px-4 py-2.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink bg-surface hover:bg-elevated border border-line inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              disabled={isAnalyzing || !hasResumeInput}
              className="px-6 py-2.5 rounded-lg text-xs font-semibold text-white bg-accent hover:bg-accent-hover inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                  <span>Analyzing Resume...</span>
                </>
              ) : (
                <>
                  <span>Run ATS Analysis</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
