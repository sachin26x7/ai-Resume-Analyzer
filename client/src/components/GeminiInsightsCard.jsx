import { useState } from 'react';
import {
  Check,
  Copy,
} from 'lucide-react';

export default function GeminiInsightsCard({ geminiInsights }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!geminiInsights) return null;

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const {
    executiveCritique,
    recruiterHiringVerdict = 'Strong Contender',
    keyStrengths = [],
    criticalWeaknesses = [],
    jobSpecificRecommendations = [],
    rewrittenBulletPoints = [],
  } = geminiInsights;

  let verdictStyle = 'bg-accent-soft text-accent-ink border-accent-border';
  if (recruiterHiringVerdict.includes('Revisions')) {
    verdictStyle = 'bg-tone-error-bg text-tone-error-text border-tone-error-border';
  } else if (recruiterHiringVerdict.includes('Edits') || recruiterHiringVerdict.includes('Minor')) {
    verdictStyle = 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border';
  }

  return (
    <div className="bg-card p-6 sm:p-7 rounded-xl border border-line shadow-[var(--shadow-card)] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-ink">
            AI Resume Critique &amp; Bullet Optimization
          </h3>
          <p className="text-xs text-ink-secondary">
            Recruiter context and grounded bullet-point rewrites from your resume.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <span className="text-xs text-ink-muted font-medium">Verdict:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${verdictStyle}`}>
            {recruiterHiringVerdict}
          </span>
        </div>
      </div>

      {/* Executive Critique */}
      {executiveCritique && (
        <div className="p-4 sm:p-5 rounded-xl bg-surface border border-line space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink uppercase tracking-wide">
            <span>Executive Recruiter Summary</span>
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed m-0">
            {executiveCritique}
          </p>
        </div>
      )}

      {/* Strengths vs Areas for Improvement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-surface border border-line space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-tone-success-text uppercase tracking-wide">
            <span>Key Strengths</span>
          </div>
          <ul className="space-y-2.5 m-0 p-0 list-none">
            {keyStrengths.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-[13px] text-ink flex items-start gap-2.5 leading-relaxed">
                <Check className="w-3.5 h-3.5 text-tone-success-text shrink-0 mt-1" strokeWidth={2.2} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-surface border border-line space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-tone-error-text uppercase tracking-wide">
            <span>Critical Areas to Improve</span>
          </div>
          <ul className="space-y-2.5 m-0 pl-4 list-disc">
            {criticalWeaknesses.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-[13px] text-ink leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {jobSpecificRecommendations.length > 0 && (
        <div className="p-4 sm:p-5 rounded-xl bg-surface border border-line space-y-3">
          <h4 className="text-xs font-semibold text-ink uppercase tracking-wide m-0">
            Job-specific recommendations
          </h4>
          <ul className="space-y-2 m-0 pl-4 list-disc">
            {jobSpecificRecommendations.map((item, index) => (
              <li key={index} className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rewritten Bullet Points */}
      {rewrittenBulletPoints.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold text-ink uppercase tracking-wide">
              Evidence-Based Resume Bullet Rewrites
            </h4>
            <span className="text-[11px] text-ink-muted font-medium">1-click copy</span>
          </div>

          <div className="space-y-3">
            {rewrittenBulletPoints.map((item, idx) => {
              const optimizedBullet = item.optimized || item.improved || item.original || '';
              const rationale = item.rationale || item.reason;
              const isCopied = copiedIndex === idx;

              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-surface border border-line grid grid-cols-1 md:grid-cols-2 gap-3"
                >
                  <div className="p-3.5 rounded-lg bg-card border border-line space-y-1.5">
                    <span className="text-[10px] font-semibold text-tone-error-text uppercase tracking-wider font-mono block">
                      Original bullet
                    </span>
                    <p className="text-xs text-ink-secondary leading-relaxed m-0">
                      "{item.original}"
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-card border border-accent-border space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold text-accent-ink uppercase tracking-wider font-mono">
                        Optimized bullet
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(optimizedBullet, idx)}
                        className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-accent-soft hover:bg-accent hover:text-white text-accent-ink border border-accent-border flex items-center gap-1.5 transition-colors"
                        title="Copy optimized bullet"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" strokeWidth={1.85} aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-ink font-mono leading-relaxed m-0">
                      "{optimizedBullet}"
                    </p>
                    {rationale && (
                      <p className="text-[11px] text-ink-secondary pt-1 border-t border-line m-0">
                        <strong className="font-medium text-ink">Why it works:</strong> {rationale}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
