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

  const factorDetails = [
    {
      key: 'responsibilityAlignment',
      title: 'Job Responsibility Alignment',
      meta: `${analysisResult.responsibilityMatch?.matchedCount || 0} of ${analysisResult.responsibilityMatch?.totalCount || 0} responsibilities matched`,
    },
    {
      key: 'technicalSkills',
      title: 'Technical Skills Matching',
      meta: `${breakdown?.technicalSkills?.matched?.length || 0} matched skills`,
    },
    {
      key: 'semanticSimilarity',
      title: 'Semantic Similarity',
      meta: 'Contextual resume-to-role alignment',
    },
    {
      key: 'experienceProjects',
      title: 'Relevant Experience & Projects',
      meta: 'Evidence and relevant sections',
    },
    {
      key: 'resumeStructure',
      title: 'Resume Keywords & Structure',
      meta: 'Resume sections and readability',
    },
  ].filter((factor) => breakdown[factor.key]);

  const factors = factorDetails.map((factor) => ({
    ...factor,
    percentage: breakdown[factor.key].percentage,
    weight: `${Math.round(breakdown[factor.key].weight * 100)}%`,
    contribution: Number((breakdown[factor.key].weightedContribution || 0) * 100).toFixed(1),
  }));

  return (
    <div className="space-y-4">
      {/* Candidate Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-5 rounded-xl border border-line shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center text-accent-ink font-semibold text-sm shrink-0">
            {candidate?.name?.trim()?.charAt(0)?.toUpperCase() || 'C'}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink truncate m-0">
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
          className="px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shrink-0"
        >
          <Printer className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
          <span>Export ATS Audit Report</span>
        </button>
      </div>

      {/* Main Scorecard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Radial ATS Score Gauge */}
        <div className="lg:col-span-4 bg-card p-6 rounded-xl border border-line flex flex-col items-center justify-center text-center shadow-[var(--shadow-card)]">
          <div className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-3">
            Aggregate ATS Score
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
                style={{ transition: 'stroke-dashoffset 700ms ease, stroke 250ms ease' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-ink tracking-tight tabular-nums">
                {percentage}<span className="text-lg text-ink-secondary font-medium">%</span>
              </span>
              <span className="text-[11px] font-mono text-ink-muted mt-0.5">
                {(atsScore.overallScore * 10).toFixed(1)} / 10.0
              </span>
            </div>
          </div>

          <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${tierBadgeClass}`}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ringColor }} />
            <span>{atsScore.tier}</span>
          </div>

          <p className="text-[11.5px] text-ink-muted mt-3 max-w-[270px] leading-relaxed mb-0">
            {atsScore.explanation}
          </p>
        </div>

        {/* Weighted ATS Criteria Breakdown */}
        <div className="lg:col-span-8 bg-card p-5 sm:p-6 rounded-xl border border-line shadow-[var(--shadow-card)]">
          <div className="score-breakdown-heading">
            <h4>Score Breakdown</h4>
            <span>Weighted contribution</span>
          </div>
          {factors.map((factor) => (
            <div key={factor.key} className="score-factor-row">
              <div className="score-factor-meta">
                <div>
                  <h4 className="text-sm font-semibold text-ink leading-tight">
                    {factor.title}
                  </h4>
                  <span className="text-xs text-ink-muted">{factor.meta}</span>
                </div>
                <span className="score-factor-value">{factor.percentage}%</span>
              </div>

              <div
                className="score-factor-track"
                role="progressbar"
                aria-label={`${factor.title} score`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={factor.percentage}
              >
                <span style={{ width: `${factor.percentage}%` }} />
              </div>

              <div className="score-factor-contribution">
                <span>Weight {factor.weight}</span>
                <span>+{factor.contribution} pts</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
