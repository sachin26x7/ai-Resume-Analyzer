const { normalizeSkill } = require('./skillOntology');

const WEIGHTS = {
  responsibilityAlignment: 0.30,
  technicalSkills: 0.25,
  semanticSimilarity: 0.20,
  experienceProjects: 0.15,
  resumeStructure: 0.10
};

function calculateKeywordScore(extractedSkills, requiredKeywords, resumeText = '') {
  const resumeSkills = new Set(
    extractedSkills.map(skill => normalizeSkill(typeof skill === 'string' ? skill : skill.name).toLowerCase())
  );
  const matched = [];
  const exactMatches = [];
  const semanticMatches = [];
  const missing = [];

  for (const required of requiredKeywords || []) {
    const name = (typeof required === 'string' ? required : required.name).trim();
    if (resumeSkills.has(normalizeSkill(name).toLowerCase())) {
      matched.push(name);
      (resumeText.toLowerCase().includes(name.toLowerCase()) ? exactMatches : semanticMatches).push(name);
    } else {
      missing.push(name);
    }
  }

  return {
    score: requiredKeywords?.length ? matched.length / requiredKeywords.length : 1,
    matchedSkills: matched,
    exactMatches,
    semanticMatches,
    partialMatches: [],
    missingSkills: missing,
    totalRequired: requiredKeywords?.length || 0,
    totalMatched: matched.length
  };
}

function calculateSectionCompletenessScore(sectionCompletenessRatio) {
  return Number(Math.min(Math.max(sectionCompletenessRatio, 0.25), 1).toFixed(3));
}

function computeATSScore(params) {
  const {
    extractedSkills = [],
    jobRequiredSkills = [],
    semanticSimilarity = 0,
    sectionCompletenessRatio = 0,
    formattingScore = 0,
    keywordAlignmentScore = 1,
    resumeText = '',
    responsibilityScore = null,
    experienceProjectsScore = null
  } = params;
  const keywordResult = calculateKeywordScore(extractedSkills, jobRequiredSkills, resumeText);
  const skillScore = keywordResult.score;
  const semanticScore = Math.min(Math.max(semanticSimilarity, 0), 1);
  const structureScore = calculateSectionCompletenessScore(sectionCompletenessRatio) * 0.6
    + Math.min(Math.max(formattingScore, 0), 1) * 0.3
    + Math.min(Math.max(keywordAlignmentScore, 0), 1) * 0.1;
  const experienceScore = experienceProjectsScore === null
    ? semanticScore * 0.6 + calculateSectionCompletenessScore(sectionCompletenessRatio) * 0.4
    : Math.min(Math.max(experienceProjectsScore, 0), 1);

  const hasResponsibilities = Number.isFinite(responsibilityScore);
  const weights = hasResponsibilities
    ? { ...WEIGHTS }
    : {
        technicalSkills: 0.25 / 0.70,
        semanticSimilarity: 0.20 / 0.70,
        experienceProjects: 0.15 / 0.70,
        resumeStructure: 0.10 / 0.70
      };
  const scores = {
    responsibilityAlignment: hasResponsibilities ? Math.min(Math.max(responsibilityScore, 0), 1) : null,
    technicalSkills: skillScore,
    semanticSimilarity: semanticScore,
    experienceProjects: experienceScore,
    resumeStructure: structureScore
  };

  const weightedTotal = Object.entries(weights).reduce(
    (total, [category, weight]) => total + scores[category] * weight,
    0
  );
  const percentage = Math.round(weightedTotal * 100);
  let tier = 'Needs Improvement';
  let tierColor = 'amber';
  if (percentage >= 85) {
    tier = 'ATS Compliant & Highly Competitive';
    tierColor = 'emerald';
  } else if (percentage >= 70) {
    tier = 'Good Match (Minor Tweaks Needed)';
    tierColor = 'blue';
  } else if (percentage >= 50) {
    tier = 'Average (Skill & Structure Gaps)';
    tierColor = 'yellow';
  } else {
    tier = 'High Risk of ATS Rejection';
    tierColor = 'rose';
  }

  const breakdown = {};
  const labels = {
    responsibilityAlignment: 'Job Responsibility Alignment',
    technicalSkills: 'Technical Skills Matching',
    semanticSimilarity: 'Semantic Similarity',
    experienceProjects: 'Relevant Experience & Projects',
    resumeStructure: 'Resume Keywords & Structure'
  };
  for (const [category, weight] of Object.entries(weights)) {
    const score = scores[category];
    breakdown[category] = {
      label: labels[category],
      rawScore: Number(score.toFixed(3)),
      percentage: Math.round(score * 100),
      weight: Number(weight.toFixed(4)),
      weightedContribution: Number((score * weight).toFixed(3))
    };
  }
  breakdown.technicalSkills.matchedCount = keywordResult.totalMatched;
  breakdown.technicalSkills.totalRequired = keywordResult.totalRequired;
  breakdown.technicalSkills.matched = keywordResult.matchedSkills;
  breakdown.technicalSkills.exactMatches = keywordResult.exactMatches;
  breakdown.technicalSkills.semanticMatches = keywordResult.semanticMatches;
  breakdown.technicalSkills.partialMatches = keywordResult.partialMatches;
  breakdown.technicalSkills.missing = keywordResult.missingSkills;

  return {
    overallScore: Number(weightedTotal.toFixed(3)),
    percentage,
    tier,
    tierColor,
    explanation: hasResponsibilities
      ? 'Weighted across job responsibilities (30%), technical skills (25%), semantic similarity (20%), relevant experience and projects (15%), and resume structure (10%).'
      : 'The optional responsibility weight was redistributed proportionally across technical skills, semantic similarity, relevant experience and projects, and resume structure.',
    breakdown,
    weights
  };
}

module.exports = {
  WEIGHTS,
  calculateKeywordScore,
  calculateSectionCompletenessScore,
  computeATSScore
};
