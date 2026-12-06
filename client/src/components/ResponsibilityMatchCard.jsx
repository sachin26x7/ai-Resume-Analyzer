export default function ResponsibilityMatchCard({ responsibilityMatch, jobKeywords = [] }) {
  if (!responsibilityMatch) return null;

  const counts = [
    {
      label: 'Matched',
      value: responsibilityMatch.matchedCount,
      color: 'text-tone-success-text',
      cardClass: 'bg-tone-success-bg/60 border-tone-success-border',
    },
    {
      label: 'Partially matched',
      value: responsibilityMatch.partialCount,
      color: 'text-tone-warning-text',
      cardClass: 'bg-tone-warning-bg/60 border-tone-warning-border',
    },
    {
      label: 'Unsupported',
      value: responsibilityMatch.missingCount,
      color: 'text-tone-error-text',
      cardClass: 'bg-tone-error-bg/60 border-tone-error-border',
    },
  ];
  const keywords = responsibilityMatch.keywordAnalysis || {};

  return (
    <section className="bg-card p-6 sm:p-7 rounded-xl border border-line shadow-[var(--shadow-card)] space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-line pb-4">
        <div>
          <h3 className="text-base font-semibold text-ink m-0">Job Responsibility Matching</h3>
          <p className="text-xs text-ink-secondary mt-1 mb-0">
            {responsibilityMatch.totalCount} responsibilities evaluated against evidence in your resume.
          </p>
        </div>
        <span className="px-3 py-1 rounded-md bg-accent-soft border border-accent-border text-xs font-semibold font-mono text-accent-ink self-start sm:self-auto">
          {Math.round(responsibilityMatch.score * 100)}% alignment
        </span>
      </header>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {counts.map((count) => (
          <div key={count.label} className={`rounded-lg border p-3.5 text-center ${count.cardClass}`}>
            <div className={`text-xl font-bold tabular-nums ${count.color}`}>{count.value}</div>
            <div className="text-xs text-ink-secondary font-medium mt-0.5">{count.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {responsibilityMatch.matches.map((item, index) => {
          const pct = item.relevancePercentage ?? 0;
          const barColor = 'bg-accent';

          return (
            <article
              key={`${item.responsibility}-${index}`}
              className="rounded-lg bg-surface border border-line p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="text-sm font-medium text-ink m-0 leading-snug">{item.responsibility}</h4>
                <span className="shrink-0 text-xs font-mono font-semibold text-ink-secondary tabular-nums">
                  {pct}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`Responsibility relevance ${pct}%`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 rounded-full bg-elevated overflow-hidden"
              >
                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-ink-secondary m-0 leading-relaxed">{item.explanation}</p>
              {item.evidence && (
                <blockquote className="border-l-2 border-accent pl-3 text-xs text-ink m-0 leading-relaxed">
                  “{item.evidence}”
                </blockquote>
              )}
              {item.suggestion && (
                <p className="text-xs text-ink-muted m-0 leading-relaxed">{item.suggestion}</p>
              )}
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {[
          {
            title: 'Important job keywords found',
            items: jobKeywords.filter((item) => item.present).map((item) => item.keyword),
            tone: 'bg-tone-success-bg text-tone-success-text border-tone-success-border',
          },
          {
            title: 'Important job keywords missing',
            items: jobKeywords.filter((item) => !item.present).map((item) => item.keyword),
            tone: 'bg-tone-error-bg text-tone-error-text border-tone-error-border',
          },
          {
            title: 'Keywords found',
            items: keywords.importantFound,
            tone: 'bg-accent-soft text-accent-ink border-accent-border',
          },
          {
            title: 'Semantic keyword matches',
            items: keywords.semanticMatches,
            tone: 'bg-surface text-ink-secondary border-line',
          },
          {
            title: 'Keywords not evidenced',
            items: keywords.importantMissing,
            tone: 'bg-tone-error-bg text-tone-error-text border-tone-error-border',
          },
          {
            title: 'Recommended only if accurate',
            items: keywords.recommendedToInclude,
            tone: 'bg-tone-warning-bg text-tone-warning-text border-tone-warning-border',
          },
        ]
          .filter((group) => group.items?.length > 0)
          .map((group) => (
            <div key={group.title} className="space-y-2">
              <h4 className="text-xs font-semibold text-ink-secondary m-0">{group.title}</h4>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((keyword) => (
                  <span
                    key={keyword}
                    className={`px-2 py-1 rounded-md border text-[11px] font-mono ${group.tone}`}
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          ))}
      </div>

      {jobKeywords.length > 0 && (
        <p className="text-[11px] text-ink-muted border-t border-line pt-3 m-0">
          Resume keyword overlap is contextual: job-posting terms alone are never counted as candidate evidence.
        </p>
      )}
    </section>
  );
}
