import { useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import UploadAnalysisPanel from './components/UploadAnalysisPanel';
import ScorecardOverview from './components/ScorecardOverview';
import GeminiInsightsCard from './components/GeminiInsightsCard';
import SkillMatrix from './components/SkillMatrix';
import PersonalizedFeedbackDeck from './components/PersonalizedFeedbackDeck';
import CareerRecommendationsDeck from './components/CareerRecommendationsDeck';
import ProjectRecommendationsCard from './components/ProjectRecommendationsCard';
import AuditReportModal from './components/AuditReportModal';
import HistoryModal from './components/HistoryModal';
import { analyzeResumeApi, analyzeResumeFileApi } from './services/api';
import { analyzeResumeClient } from './services/clientNlpEngine';

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [targetJobTitle, setTargetJobTitle] = useState('Full Stack MERN Developer');
  const [targetJobDescription, setTargetJobDescription] = useState(
    'Builds responsive web applications using React.js and Node.js with MongoDB data pipelines and RESTful microservices.'
  );
  const [jobRequiredSkills, setJobRequiredSkills] = useState([
    'React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'TypeScript', 'RESTful APIs', 'HTML5', 'CSS3', 'Git & Version Control'
  ]);
  const [preferences, setPreferences] = useState({
    preferredLocation: 'Any',
    preferredSalary: 'Any'
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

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
            textToAnalyze
          );
        } catch (err) {
          if (err.isApiError) throw err;
          console.warn('Backend server unreachable, running client NLP fallback...');
          result = analyzeResumeClient(textToAnalyze, targetJobTitle, targetJobDescription, jobRequiredSkills, preferences);
        }
      } else {
        try {
          result = await analyzeResumeApi(
            textToAnalyze,
            targetJobTitle,
            targetJobDescription,
            jobRequiredSkills,
            preferences
          );
        } catch (err) {
          if (err.isApiError) throw err;
          console.warn('Backend server unreachable, running client NLP fallback...');
          result = analyzeResumeClient(textToAnalyze, targetJobTitle, targetJobDescription, jobRequiredSkills, preferences);
        }
      }

      setAnalysisResult(result);
      if (result.resumeText) setResumeText(result.resumeText);
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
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
      `Keywords: ${(project.githubKeywords || []).join(', ')}`
    ].filter(Boolean).join('\n');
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
    if (historyItem.targetJob?.requiredSkills && Array.isArray(historyItem.targetJob.requiredSkills)) {
      setJobRequiredSkills(historyItem.targetJob.requiredSkills);
    }
    if (historyItem.preferences) {
      setPreferences(historyItem.preferences);
    }
    setShowHistoryModal(false);
    setTimeout(() => {
      const section = document.getElementById('results-section');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  const resultTabs = [
    { id: 'scorecard-overview', label: 'Scorecard' },
    ...(analysisResult?.geminiInsights ? [{ id: 'ai-insights', label: 'AI Critique' }] : []),
    ...(analysisResult?.geminiInsights?.projectRecommendations?.length ? [{ id: 'project-recommendations', label: 'Projects' }] : []),
    { id: 'skill-matrix', label: 'Skill Matrix' },
    { id: 'feedback-roadmap', label: 'Improvement Plan' },
    { id: 'career-opportunities', label: 'Opportunities' },
  ];

  return (
    <div className="app-shell min-h-screen flex flex-col relative transition-colors">
      <Navbar onOpenHistoryModal={() => setShowHistoryModal(true)} />

      <main className="flex-1">
        <HeroSection
          onScrollToUpload={() => document.getElementById('upload-panel')?.scrollIntoView({ behavior: 'smooth' })}
          onExploreFeatures={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
        />

        <section id="features" className="public-section feature-section">
          <div className="site-container">
            <div className="section-heading">
              <span className="eyebrow">Capabilities</span>
              <h2>Make every application more intentional.</h2>
              <p>Understand how your resume reads to an ATS and identify what to improve before you apply.</p>
            </div>
            <div className="feature-grid">
              <article className="feature-card">
                <h3>Transparent ATS scoring</h3>
                <p>See a weighted breakdown across keywords, semantic relevance, section completeness, and formatting.</p>
              </article>
              <article className="feature-card">
                <h3>Skill gap mapping</h3>
                <p>Compare your extracted experience against target role requirements to spot missing competencies immediately.</p>
              </article>
              <article className="feature-card">
                <h3>Actionable improvements</h3>
                <p>Receive rewritten impact bullet points, portfolio project ideas, and matched career openings.</p>
              </article>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="public-section process-section">
          <div className="site-container process-layout">
            <div className="section-heading">
              <span className="eyebrow">Workflow</span>
              <h2>From upload to a stronger application in three steps.</h2>
              <p>A focused, structured review of your resume tailored to the exact role you are targeting.</p>
            </div>
            <ol className="process-list">
              <li>
                <span>01</span>
                <div>
                  <h3>Upload or paste your resume</h3>
                  <p>Drop a PDF, DOCX, or TXT file (up to 10 MB) or paste plain resume text directly into the workspace.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <h3>Configure target role &amp; skills</h3>
                  <p>Pick a preset engineering role or define a custom job description and required skill checklist.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <h3>Review scores &amp; apply fixes</h3>
                  <p>Inspect your ATS score, copy AI-rewritten bullet points, close skill gaps, and export a full audit PDF.</p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section className="analysis-section">
          <div className="site-container">
            <div className="analysis-heading">
              <div>
                <span className="eyebrow">Resume workspace</span>
                <h2>Analyze your resume.</h2>
                <p>Upload your resume and select a target role to generate your ATS report and tailored recommendations.</p>
              </div>
              <span className="analysis-note">
                Evaluated directly against your selected role
              </span>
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
              jobRequiredSkills={jobRequiredSkills}
              setJobRequiredSkills={setJobRequiredSkills}
              preferences={preferences}
              setPreferences={setPreferences}
            />
          </div>
        </section>

        {analysisResult && (
          <section id="results-section" className="results-section animate-fadeIn">
            <div className="site-container space-y-6">
              <div className="results-heading mb-0">
                <div>
                  <span className="eyebrow">
                    Analysis complete
                  </span>
                  <h2>Resume insights</h2>
                  <p>Scores, skill alignment, and recommendations generated from your resume.</p>
                </div>
                {targetJobTitle && (
                  <span className="target-role-badge" title={targetJobTitle}>
                    <span className="text-ink-muted font-normal">Target:</span>
                    <span>{targetJobTitle}</span>
                  </span>
                )}
              </div>

              {/* Section Jump Bar */}
              <nav
                aria-label="Analysis report sections"
                className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-line"
              >
                {resultTabs.map((tab) => (
                  <a
                    key={tab.id}
                    href={`#${tab.id}`}
                    className="px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink rounded-md hover:bg-elevated transition-colors whitespace-nowrap"
                  >
                    {tab.label}
                  </a>
                ))}
              </nav>

              <div id="scorecard-overview" className="scroll-mt-24">
                <ScorecardOverview
                  analysisResult={analysisResult}
                  onOpenAuditModal={() => setShowAuditModal(true)}
                />
              </div>

              {analysisResult.geminiInsights && (
                <>
                  <div id="ai-insights" className="scroll-mt-24">
                    <GeminiInsightsCard geminiInsights={analysisResult.geminiInsights} />
                  </div>
                  <div id="project-recommendations" className="scroll-mt-24">
                    <ProjectRecommendationsCard
                      geminiInsights={analysisResult.geminiInsights}
                      targetJobTitle={targetJobTitle}
                      onAddProject={handleAddProject}
                    />
                  </div>
                </>
              )}

              <div id="skill-matrix" className="scroll-mt-24">
                <SkillMatrix analysisResult={analysisResult} />
              </div>

              <div id="feedback-roadmap" className="scroll-mt-24">
                <PersonalizedFeedbackDeck analysisResult={analysisResult} />
              </div>

              <div id="career-opportunities" className="scroll-mt-24">
                <CareerRecommendationsDeck
                  analysisResult={analysisResult}
                  targetJobTitle={targetJobTitle}
                />
              </div>
            </div>
          </section>
        )}
      </main>

      {showAuditModal && analysisResult && (
        <AuditReportModal
          analysisResult={analysisResult}
          onClose={() => setShowAuditModal(false)}
        />
      )}
      {showHistoryModal && (
        <HistoryModal
          onClose={() => setShowHistoryModal(false)}
          onSelectHistoryItem={handleSelectHistoryItem}
        />
      )}

      <footer className="site-footer">
        <div className="site-container footer-content">
          <a className="footer-brand" href="#" aria-label="ATSInsight home">ATS<span>Insight</span></a>
          <p>Structured resume feedback for your next opportunity.</p>
          <span>© {new Date().getFullYear()} ATSInsight</span>
        </div>
      </footer>
    </div>
  );
}
