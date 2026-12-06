import { useState } from 'react';
import { Check, CheckCircle2, X, XCircle } from 'lucide-react';

export default function SkillMatrix({ analysisResult }) {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('ALL');

  if (!analysisResult) return null;

  const { extractedSkills = [], skillGap = {} } = analysisResult;
  const matchedSkills = skillGap.matchedSkills || [];
  const missingSkills = skillGap.missingSkills || [];
  const skillBreakdown = analysisResult.atsScore?.breakdown?.technicalSkills || {};

  const categories = [
    'ALL',
    'Languages',
    'Frontend',
    'Backend',
    'Databases',
    'Cloud & DevOps',
    'AI & Data Science',
    'Tools',
  ];

  const filteredExtracted = extractedSkills.filter((skill) => {
    if (activeCategoryFilter === 'ALL') return true;
    return skill.category?.toLowerCase().includes(activeCategoryFilter.toLowerCase());
  });

  return (
    <div className="bg-card p-6 sm:p-7 rounded-xl space-y-6 border border-line shadow-[var(--shadow-card)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-ink">
            Skill Matrix &amp; Gap Analysis
          </h3>
          <p className="text-xs text-ink-secondary">
            Technical competencies extracted from your resume and compared against your target role requirements.
          </p>
        </div>

        {/* Summary Counters */}
        <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
          <span className="px-2.5 py-1 rounded-md bg-tone-success-bg text-tone-success-text border border-tone-success-border font-medium inline-flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            <span>{matchedSkills.length} Matched</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-tone-error-bg text-tone-error-text border border-tone-error-border font-medium inline-flex items-center gap-1.5">
            <X className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            <span>{missingSkills.length} Missing</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-surface text-ink-secondary border border-line font-medium">
            {skillBreakdown.exactMatches?.length || 0} exact · {skillBreakdown.semanticMatches?.length || 0} semantic
          </span>
          <span className="px-2.5 py-1 rounded-md bg-surface text-ink border border-line font-medium inline-flex items-center gap-1.5">
            <span>{extractedSkills.length} Total extracted</span>
          </span>
        </div>
      </div>

      {/* 2-Column Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Matched Skills */}
        <div className="space-y-3 bg-surface p-4 sm:p-5 rounded-xl border border-line">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-tone-success-text flex items-center gap-1.5 uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Matched Target Skills</span>
            </h4>
            <span className="text-xs text-ink-muted">{matchedSkills.length} found</span>
          </div>

          {matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {matchedSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-card text-ink border border-line inline-flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-tone-success-text" strokeWidth={2.2} aria-hidden="true" />
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-muted italic m-0">
              No direct keyword overlap detected with target requirements.
            </p>
          )}
        </div>

        {/* Missing Skill Gaps */}
        <div className="space-y-3 bg-surface p-4 sm:p-5 rounded-xl border border-line">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-tone-error-text flex items-center gap-1.5 uppercase tracking-wide">
              <XCircle className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Missing Skill Gaps</span>
            </h4>
            <span className="text-xs text-tone-error-text font-medium">{missingSkills.length} missing</span>
          </div>

          {missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {missingSkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-card text-ink border border-line inline-flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5 text-tone-error-text" strokeWidth={2.2} aria-hidden="true" />
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-tone-success-text font-medium flex items-center gap-1.5 m-0">
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              <span>100% target skill alignment—no missing gaps.</span>
            </p>
          )}
        </div>
      </div>

      {/* Extracted Profile Skills */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-xs font-semibold text-ink uppercase tracking-wide">
            All Extracted Resume Skills
          </h4>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = activeCategoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors border ${
                    active
                      ? 'bg-accent-soft text-accent-ink border-accent-border'
                      : 'bg-surface text-ink-secondary hover:text-ink border-line'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-surface border border-line max-h-44 overflow-y-auto">
          {filteredExtracted.length > 0 ? (
            filteredExtracted.map((skill, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-card text-ink border border-line"
              >
                {skill.name}
                {skill.category && (
                  <span className="ml-1.5 text-[10px] font-sans text-ink-muted">
                    {skill.category}
                  </span>
                )}
              </span>
            ))
          ) : (
            <p className="text-xs text-ink-muted m-0">No extracted skills in this category.</p>
          )}
        </div>
      </div>
    </div>
  );
}
