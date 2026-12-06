const { preprocessTokens } = require('./preprocessor');
const { buildFrequencyVector, computeCosineSimilarity } = require('./semanticMatcher');
const { extractOntologySkills } = require('./skillOntology');

const GENERIC_TERMS = new Set([
  'ability', 'experience', 'work', 'working', 'responsible', 'responsibilities',
  'develop', 'maintain', 'build', 'create', 'support', 'ensure', 'strong',
  'including', 'using', 'team', 'teams', 'role', 'skills'
]);
const CONCEPT_GROUPS = {
  deliver: ['develop', 'build', 'engineer', 'create', 'implement', 'produce'],
  maintain: ['maintain', 'support', 'operate', 'administer'],
  optimize: ['optimize', 'improve', 'enhance', 'accelerate', 'streamline'],
  integrate: ['integrate', 'connect', 'interface', 'combine'],
  collaborate: ['collaborate', 'coordinate', 'partner', 'work together'],
  design: ['design', 'architect', 'structure', 'plan'],
  analyze: ['analyze', 'evaluate', 'assess', 'investigate'],
  secure: ['secure', 'protect', 'harden', 'safeguard'],
  troubleshoot: ['troubleshoot', 'resolve', 'debug', 'fix'],
  test: ['test', 'validate', 'verify', 'quality assurance'],
  scale: ['scale', 'scalable', 'grow', 'high traffic'],
  application: ['application', 'applications', 'app', 'apps', 'software'],
  database: ['database', 'databases', 'data store', 'data stores']
};

function splitResponsibilities(text) {
  return [...new Set(
    text.split(/\n|[;•●▪]+|(?<=[.!?])\s+|,(?=\s*(?:develop|build|integrate|optimi[sz]e|collaborate|maintain|design|architect|manage|implement|deliver|create|support|ensure|lead|coordinate|analyze|test)\b)/i)
      .map(item => item.replace(/^\s*[-*•\d.)]+\s*/, '').trim())
      .filter(item => item.split(/\s+/).length >= 2)
  )].slice(0, 20);
}

function splitEvidence(text) {
  return text.split(/\n|(?<=[.!?])\s+/)
    .map(item => item.replace(/^\s*[-*•\d.)]+\s*/, '').trim())
    .filter(item => item.length >= 20)
    .slice(0, 250);
}

function getSimilarity(requirement, evidence) {
  const requirementVector = buildFrequencyVector(expandConceptTokens(requirement));
  const evidenceVector = buildFrequencyVector(expandConceptTokens(evidence));
  const lexical = computeCosineSimilarity(requirementVector, evidenceVector);
  const requiredSkills = extractOntologySkills(requirement);
  const evidenceSkills = new Set(extractOntologySkills(evidence).map(skill => skill.name));
  const sharedSkills = requiredSkills.filter(skill => evidenceSkills.has(skill.name));
  const skillCoverage = requiredSkills.length ? sharedSkills.length / requiredSkills.length : 0;
  return {
    score: Math.min(1, lexical * (requiredSkills.length ? 0.65 : 1) + skillCoverage * (requiredSkills.length ? 0.35 : 0)),
    sharedSkills,
    lexical
  };
}

function expandConceptTokens(text) {
  const tokens = preprocessTokens(text);
  const expanded = [...tokens];
  for (const [concept, variants] of Object.entries(CONCEPT_GROUPS)) {
    if (variants.some(variant => preprocessTokens(variant).some(token => tokens.includes(token)))) {
      expanded.push(concept);
    }
  }
  return expanded;
}

function matchResponsibilities(resumeParsed, responsibilities) {
  const items = splitResponsibilities(responsibilities);
  if (!items.length) return null;

  const experienceEvidence = [
    resumeParsed.sections?.experience || '',
    resumeParsed.sections?.projects || ''
  ].join('\n');
  const evidenceLines = splitEvidence(experienceEvidence);
  const allResumeLines = splitEvidence(resumeParsed.rawText);
  const evidencePool = evidenceLines.length ? evidenceLines : allResumeLines;
  const matches = items.map(responsibility => {
    let best = { score: 0, evidence: '', sharedSkills: [], lexical: 0 };
    for (const evidence of evidencePool) {
      const similarity = getSimilarity(responsibility, evidence);
      if (similarity.score > best.score) best = { ...similarity, evidence };
    }

    const relevancePercentage = Math.round(best.score * 100);
    const status = relevancePercentage >= 35 ? 'matched' : relevancePercentage >= 15 ? 'partial' : 'missing';
    const exactKeywordMatch = preprocessTokens(responsibility)
      .some(token => preprocessTokens(best.evidence).includes(token));
    const matchType = status === 'missing' ? 'missing' : exactKeywordMatch ? 'exact' : 'semantic';
    return {
      responsibility,
      status,
      matchType,
      relevancePercentage,
      evidence: status === 'missing' ? null : best.evidence,
      explanation: status === 'missing'
        ? 'No supporting example was found in the resume’s experience or projects.'
        : status === 'partial'
          ? 'The resume has some related language, but it does not yet show a clear, direct example.'
          : `Related evidence was found in the resume${best.sharedSkills.length ? `, including ${best.sharedSkills.map(skill => skill.name).join(', ')}` : ''}.`,
      suggestion: status === 'matched'
        ? 'Keep the supporting example prominent and describe your specific contribution.'
        : 'If accurate, add a concrete experience or project example showing how you performed this responsibility.',
      matchedSkills: best.sharedSkills.map(skill => skill.name)
    };
  });

  const counts = matches.reduce((result, item) => {
    result[`${item.status}Count`] += 1;
    return result;
  }, { matchedCount: 0, partialCount: 0, missingCount: 0 });

  const responsibilitySkills = extractOntologySkills(responsibilities);
  const resumeSkillNames = new Set(resumeParsed.extractedSkills.map(skill => skill.name));
  const keywordAnalysis = {
    importantFound: [],
    importantMissing: [],
    semanticMatches: []
  };
  for (const skill of responsibilitySkills) {
    const exact = new RegExp(`(^|[^a-zA-Z0-9_+#])${escapeRegExp(skill.matchedTerm)}([^a-zA-Z0-9_+#]|$)`, 'i')
      .test(resumeParsed.rawText);
    if (resumeSkillNames.has(skill.name)) {
      (exact ? keywordAnalysis.importantFound : keywordAnalysis.semanticMatches).push(skill.name);
    } else {
      keywordAnalysis.importantMissing.push(skill.name);
    }
  }
  keywordAnalysis.recommendedToInclude = keywordAnalysis.importantMissing;

  return {
    totalCount: matches.length,
    ...counts,
    score: matches.reduce((total, item) => total + item.relevancePercentage / 100, 0) / matches.length,
    matches,
    keywordAnalysis
  };
}

function extractJobKeywords(text, resumeText) {
  const words = preprocessTokens(text);
  const genericTokens = new Set([...GENERIC_TERMS].flatMap(term => preprocessTokens(term)));
  const frequency = new Map();
  for (const word of words) {
    if (!genericTokens.has(word)) frequency.set(word, (frequency.get(word) || 0) + 1);
  }
  const resumeWords = new Set(preprocessTokens(resumeText));
  return [...frequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([keyword]) => ({
      keyword,
      present: resumeWords.has(keyword),
      matchType: resumeWords.has(keyword) ? 'exact' : 'missing'
    }));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  splitResponsibilities,
  matchResponsibilities,
  extractJobKeywords
};
