import { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  CalendarDays,
  Download,
  FileCheck2,
  Gauge,
  History,
  Layers,
  ListChecks,
  PenLine,
  RotateCcw,
} from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import UploadAnalysisPanel from './components/UploadAnalysisPanel';
import ScorecardOverview from './components/ScorecardOverview';
import GeminiInsightsCard from './components/GeminiInsightsCard';
import SkillMatrix from './components/SkillMatrix';
import ResponsibilityMatchCard from './components/ResponsibilityMatchCard';
import PersonalizedFeedbackDeck from './components/PersonalizedFeedbackDeck';
import CareerRecommendationsDeck from './components/CareerRecommendationsDeck';
import ProjectRecommendationsCard from './components/ProjectRecommendationsCard';
import AuditReportModal from './components/AuditReportModal';
import HistoryView from './components/HistoryView';
import { analyzeResumeApi, analyzeResumeFileApi } from './services/api';
import { analyzeResumeClient } from './services/clientNlpEngine';
import { generateStructuredPdf } from './services/pdfGenerator';

const FEATURE_ITEMS = [
  {
    icon: Gauge,
    title: 'ATS Score Analysis',
    description:
      'See how your resume aligns with the role, skills, and responsibilities that matter.',
  },
  {
    icon: FileCheck2,
    title: 'Resume Content Evaluation',
    description:
      'Review structure, clarity, action verbs, and measurable outcomes.',
  },
  {
    icon: Briefcase,
    title: 'Job Description Matching',
    description:
      'Compare job duties with experience evidenced in your resume.',
  },
  {
    icon: Layers,
    title: 'Skill Gap Detection',
    description:
      'Separate exact matches, related experience, and genuine skill gaps.',
  },
  {
    icon: PenLine,
    title: 'AI Resume Improvement',
    description:
      'Improve relevant resume bullets and identify useful project ideas.',
  },
  {
    icon: ListChecks,
    title: 'Resume Feedback',
    description:
      'Get a short, prioritized plan for your next resume revision.',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Upload or paste your resume',
    description:
      'Upload a PDF, DOCX, or TXT file, or paste your resume text.',
  },
  {
    number: '02',
    title: 'Configure target role and skills',
    description:
      'Choose a role and tailor the required skills list.',
  },
  {
    number: '03',
    title: 'Add job responsibilities',
    description:
      'Add job duties to compare them with your experience.',
  },
  {
    number: '04',
    title: 'Review scores and apply improvements',
    description:
      'Review your score, improve bullets, and download the report.',
  },
];

export default function App() {
  const [activeView, setActiveView] = useState('main');
  const [activeSection, setActiveSection] = useState('overview');
  const previousView = useRef('main');
  const historyReturnScroll = useRef(0);
  const [activeResultTab, setActiveResultTab] = useState('overview');
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [targetJobTitle, setTargetJobTitle] = useState('Full Stack MERN Developer');
  const [targetJobDescription, setTargetJobDescription] = useState(
    'Builds responsive web applications using React.js and Node.js with MongoDB data pipelines and RESTful microservices.'
  );
  const [jobResponsibilities, setJobResponsibilities] = useState('');
  const [jobRequiredSkills, setJobRequiredSkills] = useState([
    'React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'TypeScript', 'RESTful APIs', 'HTML5', 'CSS3', 'Git & Version Control'
  ]);
  const [preferences, setPreferences] = useState({
    preferredLocation: 'Any',
    preferredSalary: 'Any',
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [resultActionError, setResultActionError] = useState('');

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    setActiveSection(sectionId);
    if (window.location.hash !== `#${sectionId}`) {
      window.history.pushState(null, '', `#${sectionId}`);
    }
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navigateToSection = (sectionId) => {
    if (activeView === 'main') {
      scrollToSection(sectionId);
      return;
    }
    setActiveView('main');
    window.setTimeout(() => scrollToSection(sectionId), 0);
  };

  const navigateToView = (viewId) => {
    if (viewId === 'history' && activeView !== 'history') {
      previousView.current = activeView;
      if (activeView === 'main') historyReturnScroll.current = window.scrollY;
    }
    setActiveView(viewId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const returnFromHistory = () => {
    const returnView = previousView.current === 'history' ? 'main' : previousView.current;
    setActiveView(returnView);
    requestAnimationFrame(() => {
      window.scrollTo({
        top: returnView === 'main' ? historyReturnScroll.current : 0,
        behavior: 'auto',
      });
    });
  };

  useEffect(() => {
    const sectionId = window.location.hash.slice(1);
    if (!sectionId) return undefined;
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
    return undefined;
  }, []);

  useEffect(() => {
    if (activeView !== 'main') return undefined;
    const sections = ['overview', 'features', 'how-it-works', 'upload-panel']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const updateActiveSection = () => {
      const activationLine = window.innerHeight * 0.3;
      const currentSection = sections
        .map((section) => ({ section, top: section.getBoundingClientRect().top }))
        .filter(({ top }) => top <= activationLine)
        .sort((a, b) => b.top - a.top)[0];
      const nextSection = currentSection?.section.id || 'overview';
      setActiveSection((current) => current === nextSection ? current : nextSection);
    };

    const observer = new IntersectionObserver(updateActiveSection, {
      rootMargin: `-${Math.round(window.innerHeight * 0.2)}px 0px -${Math.round(window.innerHeight * 0.65)}px 0px`,
      threshold: 0,
    });

    sections.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    updateActiveSection();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [activeView]);

  // Analyze Resume Function
  const handleAnalyze = async (resumeTextOverride = null, forceTextAnalysis = false) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    const textToAnalyze = resumeTextOverride ?? resumeText;
    try {
      let result;
      if (selectedFile && !forceTextAnalysis) {
        try {
          result = await analyzeResumeFileApi(
            selectedFile,
            targetJobTitle,
            targetJobDescription,
            jobRequiredSkills,
            preferences,
            textToAnalyze,
            jobResponsibilities
          );
        } catch (err) {
          if (err.isApiError) throw err;
          if (!selectedFile.name.toLowerCase().endsWith('.txt')) {
            throw new Error(
              'The analysis server is unavailable. PDF and DOCX text extraction requires a server connection.'
            );
          }
          console.warn('Backend server unreachable, running client NLP fallback...');
          result = analyzeResumeClient(
            textToAnalyze,
            targetJobTitle,
            targetJobDescription,
            jobRequiredSkills,
            preferences,
            jobResponsibilities
          );
        }
      } else {
        try {
          result = await analyzeResumeApi(
            textToAnalyze,
            targetJobTitle,
            targetJobDescription,
            jobRequiredSkills,
            preferences,
            jobResponsibilities
          );
        } catch (err) {
          if (err.isApiError) throw err;
          console.warn('Backend server unreachable, running client NLP fallback...');
          result = analyzeResumeClient(
            textToAnalyze,
            targetJobTitle,
            targetJobDescription,
            jobRequiredSkills,
            preferences,
            jobResponsibilities
          );
        }
      }

      setAnalysisResult(result);
      if (result.resumeText) setResumeText(result.resumeText);
      setHistoryRefreshKey((k) => k + 1);
      setActiveResultTab('overview');
      setActiveView('results');
    } catch (error) {
      console.error('Analysis error:', error);
      setAnalysisError(error.message || 'Please check the backend server connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddProject = async (project) => {
    const currentResumeText = analysisResult?.resumeText || resumeText;
    const projectTitle = (project.title || '').trim();
    if (!projectTitle || currentResumeText.toLowerCase().includes(projectTitle.toLowerCase())) return;

    const projectEntry = [
      '',
      'PROJECTS',
      projectTitle,
      project.description,
      `Technologies: ${(project.techStack || []).join(', ')}`,
      `Keywords: ${(project.githubKeywords || []).join(', ')}`,
    ]
      .filter(Boolean)
      .join('\n');
    const updatedResumeText = `${currentResumeText.trim()}\n${projectEntry}`;

    setSelectedFile(null);
    setResumeText(updatedResumeText);
    await handleAnalyze(updatedResumeText, true);
  };

  const handleSelectHistoryItem = (historyItem) => {
    setAnalysisResult(historyItem);
    if (historyItem.resumeText) {
      setResumeText(historyItem.resumeText);
    }
    if (historyItem.targetJob?.title) {
      setTargetJobTitle(historyItem.targetJob.title);
    }
    if (historyItem.targetJob?.description) {
      setTargetJobDescription(historyItem.targetJob.description);
    }
    setJobResponsibilities(historyItem.targetJob?.responsibilities || '');
    if (historyItem.targetJob?.requiredSkills && Array.isArray(historyItem.targetJob.requiredSkills)) {
      setJobRequiredSkills(historyItem.targetJob.requiredSkills);
    }
    if (historyItem.preferences) {
      setPreferences(historyItem.preferences);
    }
    setActiveResultTab('overview');
    setResultActionError('');
    navigateToView('results');
  };

  const resultTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'skills', label: 'Skills' },
    { id: 'keywords', label: 'Keywords' },
    { id: 'bullets', label: 'Bullet improvements' },
    ...(analysisResult?.careerRecommendations
      ? [{ id: 'opportunities', label: 'Opportunities' }]
      : []),
  ];

  const handleDownloadReport = async () => {
    const candidateName = (analysisResult?.candidate?.name || targetJobTitle || 'ATSInsight')
      .trim()
      .replace(/[^a-z0-9-_]+/gi, '_');
    try {
      await generateStructuredPdf(analysisResult, `ATS_Analysis_${candidateName}.pdf`);
      setResultActionError('');
    } catch (error) {
      console.error('Failed to download the ATS report:', error);
      setResultActionError('The PDF could not be generated. Please try again.');
    }
  };

  const handleAnalyzeAnother = () => {
    setAnalysisResult(null);
    setSelectedFile(null);
    setResumeText('');
    setResultActionError('');
    navigateToSection('upload-panel');
  };

  const resultDateValue = analysisResult?.createdAt || analysisResult?.timestamp;
  const resultDate = resultDateValue && !Number.isNaN(new Date(resultDateValue).getTime())
    ? new Date(resultDateValue).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : 'Date unavailable';
  const resultScore = analysisResult?.atsScore?.percentage ?? 0;
  const resultRole = analysisResult?.targetJob?.title || targetJobTitle;
  const keywordItems = analysisResult?.jobKeywords || [];

  return (
    <div className="app-shell min-h-screen flex flex-col relative bg-canvas text-ink transition-colors">
      <Navbar
        activeView={activeView}
        activeSection={activeSection}
        onNavigateToSection={navigateToSection}
        onOpenHistory={() => navigateToView('history')}
      />

      <main className={`app-main${activeView === 'main' ? '' : ' view-panel-hidden'}`}>
        <HeroSection
          onScrollToUpload={() => navigateToSection('upload-panel')}
          onExploreFeatures={() => navigateToSection('features')}
        />

        {/* Features Section */}
        <section id="features" className="public-section bg-card">
          <div className="site-container">
            <div className="section-heading">
              <span className="eyebrow">Capabilities</span>
              <h2>Clear feedback for every application.</h2>
              <p>Focused tools to compare your experience with the role you want.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
              {FEATURE_ITEMS.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="feature-card h-full p-6 rounded-xl bg-canvas flex flex-col gap-5"
                  >
                    <Icon className="w-5 h-5 text-accent-ink" strokeWidth={1.6} aria-hidden="true" />
                    <div>
                      <h3 className="text-[20px] font-semibold text-ink m-0 leading-snug">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-ink-secondary leading-relaxed mt-2 mb-0">
                        {feature.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="public-section bg-surface">
          <div className="site-container">
            <div className="section-heading">
              <span className="eyebrow">How It Works</span>
              <h2>From resume to a clearer next step.</h2>
              <p>Four simple steps from upload to a practical improvement plan.</p>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10 m-0 p-0 list-none">
              {WORKFLOW_STEPS.map((step, index) => (
                <li key={step.number} className="relative flex flex-col">
                  <div className="flex items-center gap-3 mb-3.5">
                    <span className="w-8 h-8 rounded-full bg-card border border-brand-border text-accent-ink font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                      {step.number}
                    </span>
                    {index < WORKFLOW_STEPS.length - 1 && (
                      <span
                        className="hidden lg:block h-px flex-1 bg-line"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="flex-1 p-6 rounded-xl bg-card border border-line">
                    <h3 className="text-[20px] font-semibold text-ink m-0 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[13px] text-ink-secondary leading-relaxed mt-2 mb-0">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Workspace Section */}
        <section id="upload-panel" className="public-section bg-canvas">
          <div className="site-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div className="section-heading">
                <span className="eyebrow">Analysis Workspace</span>
                <h2>Make your next application more focused.</h2>
                <p>Upload a resume, add the target job details, and review evidence-based feedback.</p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-line text-xs text-ink-secondary shrink-0 self-start md:self-auto">
                <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                <span>Supports PDF, DOCX &amp; TXT up to 10 MB</span>
              </div>
            </div>

            <UploadAnalysisPanel
              onAnalyze={handleAnalyze}
              onReset={() => setAnalysisResult(null)}
              analysisError={analysisError}
              onClearAnalysisError={() => setAnalysisError(null)}
              isAnalyzing={isAnalyzing}
              resumeText={resumeText}
              setResumeText={setResumeText}
              selectedFile={selectedFile}
              setSelectedFile={setSelectedFile}
              targetJobTitle={targetJobTitle}
              setTargetJobTitle={setTargetJobTitle}
              targetJobDescription={targetJobDescription}
              setTargetJobDescription={setTargetJobDescription}
              jobResponsibilities={jobResponsibilities}
              setJobResponsibilities={setJobResponsibilities}
              jobRequiredSkills={jobRequiredSkills}
              setJobRequiredSkills={setJobRequiredSkills}
              setPreferences={setPreferences}
              analysisResult={analysisResult}
            />
          </div>
        </section>
      </main>

        {analysisResult && activeView === 'results' && (
            <main id="results-section" className="results-page view-panel-active">
              <div className="site-container results-content">
                <header className="results-summary">
                  <div className="results-score">
                    <span className="eyebrow">Overall ATS score</span>
                    <strong>{resultScore}<span>%</span></strong>
                    <span className="results-verdict">{analysisResult.atsScore?.tier || 'Analysis complete'}</span>
                  </div>
                  <div className="results-summary-main">
                    <span className="eyebrow">Analysis complete</span>
                    <h1>{resultRole}</h1>
                    <p>{analysisResult.atsScore?.explanation || 'Your resume evaluation is ready.'}</p>
                    <div className="results-meta">
                      <span><CalendarDays size={15} aria-hidden="true" />{resultDate}</span>
                      <span>
                        {analysisResult.analysisId
                          ? 'Saved to history automatically'
                          : 'Offline result is not saved to server history'}
                      </span>
                    </div>
                  </div>
                  <div className="results-actions">
                    <button type="button" className="button button-primary" onClick={handleDownloadReport}>
                      <Download size={16} aria-hidden="true" />
                      Download PDF
                    </button>
                    <button type="button" className="button button-secondary" onClick={handleAnalyzeAnother}>
                      <RotateCcw size={16} aria-hidden="true" />
                      Analyze another
                    </button>
                    <button type="button" className="button button-ghost" onClick={() => navigateToView('history')}>
                      <History size={16} aria-hidden="true" />
                      View history
                    </button>
                    <button type="button" className="button button-ghost" onClick={() => setShowAuditModal(true)}>
                      Audit details
                    </button>
                  </div>
                </header>

                {resultActionError && <p className="form-error" role="alert">{resultActionError}</p>}

                <div className="results-tabs" role="tablist" aria-label="Analysis result sections">
                  {resultTabs.map((tab) => (
                    <button
                      type="button"
                      key={tab.id}
                      role="tab"
                      aria-selected={activeResultTab === tab.id}
                      aria-controls="results-tab-panel"
                      id={`results-tab-${tab.id}`}
                      className={`results-tab${activeResultTab === tab.id ? ' is-active' : ''}`}
                      onClick={() => setActiveResultTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div
                  id="results-tab-panel"
                  className="results-tab-panel"
                  role="tabpanel"
                  aria-labelledby={`results-tab-${activeResultTab}`}
                  tabIndex={0}
                >
                  {activeResultTab === 'overview' && (
                    <div className="results-tab-content">
                      <ScorecardOverview
                        analysisResult={analysisResult}
                        onOpenAuditModal={() => setShowAuditModal(true)}
                      />
                      {analysisResult.responsibilityMatch && (
                        <ResponsibilityMatchCard
                          responsibilityMatch={analysisResult.responsibilityMatch}
                          jobKeywords={analysisResult.jobKeywords}
                        />
                      )}
                    </div>
                  )}

                  {activeResultTab === 'skills' && <SkillMatrix analysisResult={analysisResult} />}

                  {activeResultTab === 'keywords' && (
                    <section className="results-data-panel" aria-labelledby="keyword-results-title">
                      <div className="results-panel-heading">
                        <span className="eyebrow">Keyword alignment</span>
                        <h2 id="keyword-results-title">Evidence from your resume</h2>
                        <p>Job-posting terms are marked only when supported by resume content.</p>
                      </div>
                      {keywordItems.length > 0 ? (
                        <ul className="keyword-results-list">
                          {keywordItems.map((item, index) => {
                            const matchLabel = item.present
                              ? item.matchType === 'semantic' ? 'Semantic match' : 'Exact match'
                              : 'Missing';
                            return (
                              <li key={`${item.keyword}-${index}`}>
                                <span>{item.keyword}</span>
                                <span className={`keyword-status${item.present ? ' is-match' : ' is-missing'}`}>
                                  {matchLabel}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="empty-copy">No job keywords were extracted from the supplied role details.</p>
                      )}
                    </section>
                  )}

                  {activeResultTab === 'bullets' && (
                    <div className="results-tab-content">
                      {analysisResult.geminiInsights && (
                        <GeminiInsightsCard geminiInsights={analysisResult.geminiInsights} />
                      )}
                      <PersonalizedFeedbackDeck analysisResult={analysisResult} />
                      {analysisResult.geminiInsights?.projectRecommendations?.length > 0 && (
                        <ProjectRecommendationsCard
                          geminiInsights={analysisResult.geminiInsights}
                          targetJobTitle={resultRole}
                          onAddProject={handleAddProject}
                        />
                      )}
                    </div>
                  )}

                  {activeResultTab === 'opportunities' && (
                    <CareerRecommendationsDeck
                      analysisResult={analysisResult}
                      targetJobTitle={resultRole}
                    />
                  )}
                </div>
              </div>
            </main>
        )}

        {activeView === 'history' && (
          <HistoryView
            refreshKey={historyRefreshKey}
            onClose={returnFromHistory}
            onNavigate={navigateToSection}
            onSelectHistoryItem={handleSelectHistoryItem}
          />
        )}

      {showAuditModal && analysisResult && activeView === 'results' && (
        <AuditReportModal
          analysisResult={analysisResult}
          onClose={() => setShowAuditModal(false)}
        />
      )}

      {/* Compact Editorial Footer */}
      <footer className={`bg-card border-t border-line${activeView === 'main' ? '' : ' view-panel-hidden'}`}>
        <div className="site-container py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <button
              type="button"
              className="footer-brand text-left p-0 border-0 bg-transparent cursor-pointer"
              aria-label="ATSInsight home"
              onClick={() => navigateToSection('overview')}
            >
              <strong>ATS</strong><span>Insight</span>
            </button>
            <p className="text-xs text-ink-muted m-0">
              Precision resume scoring, skill mapping, and role-aligned feedback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-secondary">
            <button type="button" onClick={() => navigateToSection('overview')} className="footer-link">
              Overview
            </button>
            <button type="button" onClick={() => navigateToSection('features')} className="footer-link">
              Features
            </button>
            <button type="button" onClick={() => navigateToSection('how-it-works')} className="footer-link">
              How It Works
            </button>
            <button type="button" onClick={() => navigateToSection('upload-panel')} className="footer-link">
              Workspace
            </button>
            <button type="button" onClick={() => navigateToView('history')} className="footer-link">
              History
            </button>
            <span className="text-ink-muted">© {new Date().getFullYear()} ATSInsight</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
