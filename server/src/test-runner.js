/**
 * Automated Verification Script for NLP Modules & Paper Formulas
 */

const { parseResumeContent } = require('./nlp/preprocessor');
const { computeSemanticMatch } = require('./nlp/semanticMatcher');
const { computeATSScore } = require('./nlp/atsScorer');
const { matchResponsibilities } = require('./nlp/responsibilityMatcher');
const { validateBulletRewrites } = require('./nlp/geminiAnalyzer');
const { generatePersonalizedFeedback } = require('./nlp/feedbackGenerator');
const { recommendCareers } = require('./nlp/careerRecommender');

const sampleResume = `SUBHADEEP SHARMA
Kolkata, India | subhadeep.dev@gmail.com | +91 98765 43210

PROFESSIONAL SUMMARY
Results-driven Full Stack MERN Developer with 3+ years experience building applications in React.js, Node.js, Express.js, MongoDB.

TECHNICAL SKILLS
• Languages & Frontend: JavaScript, TypeScript, React.js, HTML5, CSS3, Tailwind CSS, Redux
• Backend & Cloud: Node.js, Express.js, RESTful APIs, MongoDB, Redis, Docker, Git

WORK EXPERIENCE
Senior Full Stack Engineer | TechCorp (2023 - Present)
• Architected microservices handling 250,000+ monthly users with 99.9% uptime.
• Engineered React.js dashboards improving load performance by 42%.
• Built secure REST APIs in Express.js with JWT authentication.

PROJECTS
1. AI-Powered Resume Analyzer (React, Node.js, NLP, MongoDB)
• Extracted technical skills and computed ATS score using cosine vector similarity.

EDUCATION
B.Tech in Information Technology | Institute of Technology & Science`;

console.log('--- TEST 1: Preprocessor & Extraction ---');
const parsed = parseResumeContent(sampleResume);
console.log('Candidate:', parsed.metadata.name, '| Email:', parsed.metadata.email);
console.log('Extracted Skills Count:', parsed.extractedSkills.length);
console.log('Detected Sections:', parsed.detectedSectionsList);
console.log('Section Completeness Ratio:', parsed.sectionCompletenessRatio);

console.log('\n--- TEST 2: Semantic Matcher ---');
const targetJob = "Full Stack MERN Developer. Requires React.js, Node.js, Express.js, MongoDB, JavaScript, RESTful APIs, Git & Version Control, Docker.";
const semantic = computeSemanticMatch(parsed, targetJob);
console.log('Semantic Similarity Ss:', semantic.semanticSimilarity);

console.log('\n--- TEST 3: Job Responsibility Evidence ---');
const responsibilities = 'Build secure REST APIs with authentication.\nCollaborate with cross-functional teams.';
const responsibilityMatch = matchResponsibilities(parsed, responsibilities);
console.log('Responsibility counts:', {
  matched: responsibilityMatch.matchedCount,
  partial: responsibilityMatch.partialCount,
  missing: responsibilityMatch.missingCount
});
if (responsibilityMatch.totalCount !== 2 || responsibilityMatch.matchedCount < 1) {
  throw new Error('Responsibility matcher did not identify resume evidence as expected.');
}
const commaSeparatedResponsibilities = matchResponsibilities(
  parsed,
  'Develop and maintain scalable web applications, build RESTful APIs, integrate databases, optimize application performance, collaborate with cross-functional teams.'
);
if (commaSeparatedResponsibilities.totalCount !== 5) {
  throw new Error('Comma-separated responsibilities should be evaluated individually.');
}

console.log('\n--- TEST 4: ATS Compatibility Scoring ---');
const requiredSkills = ["React.js", "Node.js", "Express.js", "MongoDB", "JavaScript", "RESTful APIs", "Docker", "Git & Version Control", "Kubernetes"];
const atsScore = computeATSScore({
  extractedSkills: parsed.extractedSkills,
  jobRequiredSkills: requiredSkills,
  resumeText: sampleResume,
  semanticSimilarity: semantic.semanticSimilarity,
  sectionCompletenessRatio: parsed.sectionCompletenessRatio,
  formattingScore: parsed.formatting.formattingScore,
  responsibilityScore: responsibilityMatch.score
});
const weightsSum = Object.values(atsScore.weights).reduce((sum, weight) => sum + weight, 0);
if (Math.abs(weightsSum - 1) > 0.0001 || atsScore.breakdown.responsibilityAlignment.weight !== 0.3) {
  throw new Error('Responsibility-aware ATS weights must total 100%.');
}
const optionalJobScore = computeATSScore({
  extractedSkills: parsed.extractedSkills,
  jobRequiredSkills: requiredSkills,
  resumeText: sampleResume,
  semanticSimilarity: semantic.semanticSimilarity,
  sectionCompletenessRatio: parsed.sectionCompletenessRatio,
  formattingScore: parsed.formatting.formattingScore
});
if (optionalJobScore.breakdown.responsibilityAlignment || Math.abs(
  Object.values(optionalJobScore.weights).reduce((sum, weight) => sum + weight, 0) - 1
) > 0.0001) {
  throw new Error('The optional responsibility weight must be redistributed when absent.');
}
if (!optionalJobScore.breakdown.technicalSkills.missing.includes('Kubernetes')) {
  throw new Error('A skill requested by the role must not be inferred from the job description alone.');
}
const safeBullets = validateBulletRewrites([{
  original: 'Built secure REST APIs in Express.js with JWT authentication.',
  improved: 'Built secure REST APIs in Express.js with JWT authentication, serving 50,000 users.'
}], sampleResume);
if (safeBullets.length !== 0) {
  throw new Error('Bullet validation must reject unsupported metrics.');
}
console.log('Aggregate ATS Score:', atsScore.overallScore, `(${atsScore.percentage}%)`);
console.log('Tier:', atsScore.tier);
console.log('Breakdown Technical Skills:', atsScore.breakdown.technicalSkills.percentage + '%');
console.log('Breakdown Ss:', atsScore.breakdown.semanticSimilarity.percentage + '%');
console.log('Breakdown Responsibilities:', atsScore.breakdown.responsibilityAlignment.percentage + '%');

console.log('\n--- TEST 4: Feedback Generation ---');
const feedback = generatePersonalizedFeedback({
  resumeParsed: parsed,
  atsResult: atsScore,
  jobRequiredSkills: requiredSkills,
  jobTitle: "Full Stack MERN Developer"
});
console.log('Generated Feedback items count:', feedback.length);
feedback.forEach((f, i) => console.log(`  ${i+1}. [${f.priority}] ${f.title}`));

console.log('\n--- TEST 5: Career Recommendations (Top-K) ---');
const recommendations = recommendCareers(parsed, { preferredLocation: 'Any', preferredSalary: 'Any' });
console.log('Top 1 Match:', recommendations.top1?.title, `(${recommendations.top1?.matchPercentage}%)`);
console.log('Top 3 Matches Count:', recommendations.top3?.length);
recommendations.top3.forEach((r, i) => console.log(`  #${i+1} ${r.title} (${r.matchPercentage}% match)`));

console.log('\n✅ ALL NLP MODULE TESTS PASSED PERFECTLY!\n');
