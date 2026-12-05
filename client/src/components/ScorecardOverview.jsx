import { Printer } from 'lucide-react';

export default function ScorecardOverview({ analysisResult, onOpenAuditModal }) {
  if (!analysisResult || !analysisResult.atsScore) return null;

  const { atsScore, candidate, targetJob, resumeFeatures } = analysisResult;
  const percentage = atsScore.percentage ?? 0;
  const breakdown = atsScore.breakdown || {};
  const strokeDashoffset = 440 - (440 * percentage) / 100;

  let ringColor = 'var(--brand-primary)';
  let tierBadgeClass = 'bg-accent-soft text-accent-ink border-accent-border';
  if (percentage < 50) {
    ringColor = 'var(--status-error-text)';
    tierBadgeClass = 'bg-tone-error-bg text-tone-error-text border-tone-error-border';
  } else if (percentage < 70) {
    ringColor = 'var(--status-warning-text)';
    tierBadgeClass = 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border';
  }

  const factors = [
    {
      title: 'Keyword Matching',
      code: 'Sk',
      weight: '30%',
      percentage: breakdown?.keywordMatch?.percentage || 0,
      meta: `${breakdown?.keywordMatch?.matched?.length || 0} matched skills`,
      contribution: Number((breakdown?.keywordMatch?.weightedContribution || 0) * 100).toFixed(1),
    },
    {
      title: 'Semantic Similarity',
      code: 'Ss',
      weight: '35%',
      percentage: breakdown?.semanticSimilarity?.percentage || 0,
      meta: 'Vector cosine alignment',
      contribution: Number((breakdown?.semanticSimilarity?.weightedContribution || 0) * 100).toFixed(1),
    },
    {
      title: 'Section Completeness',
      code: 'Sc',
      weight: '20%',
      percentage: breakdown?.sectionCompleteness?.percentage || 0,
      meta: 'Standard resume headers',
      contribution: Number((breakdown?.sectionCompleteness?.weightedContribution || 0) * 100).toFixed(1),
    },
    {
      title: 'Formatting & Readability',
      code: 'Sf',
      weight: '15%',
      percentage: breakdown?.formattingReadability?.percentage || 0,
      meta: 'Bullets & impact metrics',
      contribution: Number((breakdown?.formattingReadability?.weightedContribution || 0) * 100).toFixed(1),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Candidate Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-5 rounded-xl border border-line shadow-[var(--shadow-card)]">
        <div className="min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink truncate">
                {candidate?.name || 'Candidate Evaluation'}
              </h3>
              {targetJob?.title && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-surface text-ink-secondary font-medium border border-line truncate max-w-[260px]">
                  {targetJob.title}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary mt-1">
              {candidate?.email && <span>{candidate.email}</span>}
              {candidate?.phone && <span>{candidate.phone}</span>}
              {Number.isFinite(resumeFeatures?.totalWords) && (
                <span className="text-ink-muted">{resumeFeatures.totalWords} words analyzed</span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAuditModal}
          className="px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors shrink-0"
        >
          <Printer className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
          <span>Export ATS Audit Report</span>
        </button>
      </div>

      {/* Main Scorecard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Radial ATS Score Gauge */}
        <div className="lg:col-span-4 bg-card p-6 rounded-xl border border-line flex flex-col items-center justify-center text-center shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <span>Aggregate ATS Score</span>
          </div>

          <div className="relative w-40 h-40 my-1 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="var(--ring-track)"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke={ringColor}
                strokeWidth="10"
                strokeDasharray="440"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 800ms ease, stroke 300ms ease' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-semibold text-ink tracking-tight tabular-nums">
                {percentage}<span className="text-lg text-ink-secondary">%</span>
              </span>
              <span className="text-[11px] font-mono text-ink-muted mt-0.5">
                {(atsScore.overallScore * 10).toFixed(1)} / 10.0
              </span>
            </div>
          </div>

          <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${tierBadgeClass}`}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ringColor }} />
            <span>{atsScore.tier} Candidate</span>
          </div>

          <p className="text-[11px] text-ink-muted mt-3 max-w-[260px] leading-relaxed">
            Weighted score: 30% Keyword, 35% Semantic, 20% Structure, 15% Formatting.
          </p>
        </div>

        {/* 4-Factor Breakdown */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {factors.map((factor) => (
            <div
              key={factor.code}
              className="bg-card p-5 rounded-xl border border-line shadow-[var(--shadow-card)] flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-ink leading-tight">
                    {factor.title} <span className="text-ink-muted font-mono text-xs">({factor.code})</span>
                  </h4>
                  <span className="text-[11px] text-ink-muted">Weight: {factor.weight}</span>
                </div>
                <span className="text-base font-semibold font-mono text-ink tabular-nums">
                  {factor.percentage}%
                </span>
              </div>

              <div className="space-y-2">
                <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                  <div
                    className="bg-accent h-full rounded-full transition-all duration-500"
                    style={{ width: `${factor.percentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-ink-secondary">
                  <span>{factor.meta}</span>
                  <span className="font-mono font-medium text-accent-ink">+{factor.contribution} pts</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
