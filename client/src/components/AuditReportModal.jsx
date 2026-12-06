import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  Loader2,
  Printer,
  X,
  XCircle,
} from 'lucide-react';
import { downloadElementAsPdf } from '../services/pdfGenerator';

export default function AuditReportModal({ analysisResult, onClose }) {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const reportRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!analysisResult || !analysisResult.atsScore) return null;

  const {
    atsScore,
    candidate,
    targetJob,
    skillGap,
    geminiInsights,
    careerRecommendations,
  } = analysisResult;

  const breakdown = atsScore.breakdown || {};
  const scoreFactors = [
    'responsibilityAlignment',
    'technicalSkills',
    'semanticSimilarity',
    'experienceProjects',
    'resumeStructure'
  ].filter(key => breakdown[key]).map(key => ({
    label: `${breakdown[key].label} (${Math.round(breakdown[key].weight * 100)}%)`,
    val: breakdown[key].percentage,
    sub: key === 'technicalSkills'
      ? `${breakdown[key].matched?.length || 0} skills`
      : key === 'responsibilityAlignment'
        ? `${analysisResult.responsibilityMatch?.matchedCount || 0} responsibilities matched`
        : 'Weighted evidence score'
  }));
  const candidateName =
    candidate?.name && candidate.name.trim().length > 1 ? candidate.name.trim() : 'Candidate Profile';
  const candidateEmail = candidate?.email || null;
  const candidatePhone = candidate?.phone || null;
  const targetRole = targetJob?.title || 'Full Stack MERN Developer';

  const isGeminiVerified =
    geminiInsights?.source &&
    geminiInsights.source.toLowerCase().includes('gemini') &&
    !geminiInsights.source.toLowerCase().includes('synthesized');

  const topRecs = careerRecommendations?.top3 || careerRecommendations?.top5 || [];

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      const safeName = candidateName.replace(/\s+/g, '_');
      const fileName = `ATS_Audit_Report_${safeName}.pdf`;
      await downloadElementAsPdf(reportRef.current, fileName, analysisResult);
    } catch (err) {
      console.error('Download PDF error:', err);
      alert('PDF generation failed. Try the Print button instead.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    if (!reportRef.current) {
      window.print();
      return;
    }

    const printWindow = window.open('', '_blank', 'width=950,height=1200');
    if (!printWindow) {
      window.print();
      return;
    }

    const reportHtml = reportRef.current.outerHTML;
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((el) => el.outerHTML)
      .join('\n');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ATS Audit Report - ${candidateName}</title>
          ${styles}
          <style>
            body {
              margin: 0;
              padding: 12mm;
              background: #ffffff !important;
              color: #202923 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            #audit-print-root {
              width: 100% !important;
              max-width: 100% !important;
              border: none !important;
              padding: 0 !important;
              background: #ffffff !important;
              color: #202923 !important;
              box-sizing: border-box !important;
            }
          </style>
        </head>
        <body>
          ${reportHtml}
          <script>
            window.onload = function() {
              window.focus();
              window.print();
              setTimeout(() => { window.close(); }, 1000);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[95vh] flex flex-col bg-card border border-line rounded-xl shadow-[var(--shadow-modal)] overflow-hidden"
      >
        {/* Top Bar */}
        <div className="no-print flex items-center justify-between px-5 py-3.5 bg-surface border-b border-line shrink-0 gap-3">
          <div className="min-w-0">
            <span id="audit-modal-title" className="font-semibold text-sm text-ink block truncate">
              ATS Audit Report
            </span>
            <span className="text-[11px] text-ink-secondary block truncate">
              Full evaluation summary &amp; PDF export
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-2 rounded-lg bg-card hover:bg-elevated text-ink text-xs font-medium flex items-center gap-1.5 transition-colors border border-line"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close audit report"
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-elevated transition-colors"
            >
              <X className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Root */}
        <div
          ref={reportRef}
          id="audit-print-root"
          className="flex-1 overflow-y-auto p-6 sm:p-8 bg-canvas text-ink space-y-6 print:p-0 print:space-y-4"
        >
          {/* 1. Header & Score */}
          <div className="border-b border-line pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-block px-2.5 py-1 rounded-md bg-accent-soft border border-accent-border text-accent-ink text-[11px] font-mono font-semibold">
                OFFICIAL ATS AUDIT REPORT
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-ink leading-tight m-0">
                {candidateName}
              </h1>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs sm:text-sm text-ink-secondary m-0">
                  Target Role: <strong className="font-semibold text-ink">{targetRole}</strong> • {new Date().toLocaleDateString()}
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-medium border ${
                    isGeminiVerified
                      ? 'bg-accent-soft text-accent-ink border-accent-border'
                      : 'bg-surface text-ink-secondary border-line'
                  }`}
                >
                  {isGeminiVerified ? 'AI Verified' : 'NLP Synthesized'}
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right bg-surface p-4 rounded-xl border border-line shrink-0">
              <div className="text-3xl font-semibold font-mono text-accent-ink leading-none tabular-nums">
                {atsScore.percentage}%
              </div>
              <div className="text-[11px] text-ink-secondary font-medium mt-1.5">Aggregate ATS Score</div>
              <div className="text-xs font-semibold text-ink mt-0.5">{atsScore.tier}</div>
            </div>
          </div>

          {/* 2. Candidate Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {candidateEmail && (
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-ink-muted block text-[10px] font-medium">Email</span>
                <span className="font-medium text-ink text-xs truncate block mt-0.5">{candidateEmail}</span>
              </div>
            )}
            {candidatePhone && (
              <div className="p-3 rounded-lg bg-surface border border-line">
                <span className="text-ink-muted block text-[10px] font-medium">Phone</span>
                <span className="font-medium text-ink text-xs truncate block mt-0.5">{candidatePhone}</span>
              </div>
            )}
            <div className="p-3 rounded-lg bg-surface border border-line">
              <span className="text-ink-muted block text-[10px] font-medium">Verification</span>
              <span className="font-medium text-tone-success-text inline-flex items-center gap-1 text-xs mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                <span>NLP Verified</span>
              </span>
            </div>
          </div>

          {/* 3. Weighted ATS Breakdown */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-ink uppercase tracking-wider m-0">
              Multi-Factor ATS Scoring
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {scoreFactors.map((item) => (
                <div key={item.label} className="p-3.5 rounded-xl bg-surface border border-line text-center space-y-1">
                  <div className="text-[11px] text-ink-secondary font-medium">{item.label}</div>
                  <span className="text-2xl font-semibold text-ink font-mono block leading-tight tabular-nums">
                    {item.val}%
                  </span>
                  <span className="text-[11px] text-ink-muted block">{item.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Skill Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-surface border border-line space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-tone-success-text text-xs flex items-center gap-1.5 uppercase">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                  <span>Matched Skills ({skillGap?.matchedSkills?.length || 0})</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(skillGap?.matchedSkills || []).map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 rounded bg-card text-ink font-mono text-[11px] border border-line inline-flex items-center gap-1"
                  >
                    <Check className="w-3 h-3 text-tone-success-text" strokeWidth={2.2} aria-hidden="true" />
                    <span>{s}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-line space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-tone-error-text text-xs flex items-center gap-1.5 uppercase">
                  <XCircle className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                  <span>Skill Gaps ({skillGap?.missingSkills?.length || 0})</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(skillGap?.missingSkills || []).length > 0 ? (
                  skillGap.missingSkills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 rounded bg-card text-tone-error-text font-mono text-[11px] border border-tone-error-border inline-flex items-center gap-1"
                    >
                      <span>{s}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-tone-success-text">100% target role skill alignment.</span>
                )}
              </div>
            </div>
          </div>

          {/* 5. Recruiter Assessment */}
          {geminiInsights && (
            <div className="p-4 sm:p-5 rounded-xl bg-surface border border-line space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-semibold text-ink uppercase tracking-wide">
                  Executive Recruiter Assessment
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-accent-soft text-accent-ink border border-accent-border">
                  {geminiInsights.recruiterHiringVerdict || 'Strong Contender'}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed m-0">
                {geminiInsights.executiveCritique ||
                  'Candidate profile demonstrates a strong technical foundation for the target engineering role.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-line">
                {geminiInsights.keyStrengths && (
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold text-tone-success-text block">Key Strengths</span>
                    <ul className="space-y-1 text-ink-secondary m-0 p-0 list-none">
                      {geminiInsights.keyStrengths.slice(0, 2).map((st, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-tone-success-text shrink-0 mt-0.5" strokeWidth={2.2} aria-hidden="true" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {geminiInsights.criticalWeaknesses && (
                  <div className="space-y-1.5 text-xs">
                    <span className="font-semibold text-tone-error-text block">Actionable Improvements</span>
                    <ul className="space-y-1 text-ink-secondary m-0 pl-4 list-disc">
                      {geminiInsights.criticalWeaknesses.slice(0, 2).map((cw, i) => (
                        <li key={i}>
                          {cw}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. Rewritten Bullets */}
          {geminiInsights?.rewrittenBulletPoints?.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-ink uppercase tracking-wide m-0">
                Rewritten Impact Bullet Points
              </h3>

              <div className="space-y-2 text-xs">
                {geminiInsights.rewrittenBulletPoints.slice(0, 2).map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-surface border border-line space-y-1.5">
                    <div className="text-[11px] text-tone-error-text">
                      <span className="font-semibold">Original:</span> "{item.original}"
                    </div>
                    <div className="text-[11px] font-medium text-ink">
                      <span className="text-accent-ink font-semibold">Optimized:</span> "{item.optimized || item.improved}"
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. Career Trajectories */}
          {topRecs.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-ink uppercase tracking-wide m-0">
                Top Matched Career Trajectories
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {topRecs.slice(0, 3).map((rec, rIdx) => (
                  <div key={rIdx} className="p-3 rounded-xl bg-surface border border-line">
                    <span className="font-semibold text-ink block truncate">{rec.title}</span>
                    <span className="text-[11px] text-accent-ink font-medium">
                      {rec.matchPercentage || 80}% trajectory fit
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-4 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span>Generated on {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span className="font-mono font-medium text-ink-secondary">Official ATS Audit Report • ATSInsight</span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="no-print p-3.5 bg-surface border-t border-line flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-card hover:bg-elevated text-ink text-xs font-medium transition-colors border border-line"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
