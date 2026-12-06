/**
 * Client-Side NLP Engine & Scoring Framework
 * Mirrors the research paper formulas for instant client-side evaluation & live editor updates:
 * - Module 1: Preprocessing & Rule-based Section Extraction
 * - Module 2: Semantic Feature Extraction & Contextual Vector Space Sim(Vr, Vj)
 * - Module 3: Weighted ATS score with optional responsibility alignment
 * - Module 4: Feedback G = Kj - E
 * - Module 5: Career Recommendation Match_i = Sim(Vr, Vi)
 */

export const SKILL_TAXONOMY = [
  // Programming Languages
  { name: 'JavaScript', category: 'Languages', synonyms: ['js', 'es6', 'ecmascript'] },
  { name: 'TypeScript', category: 'Languages', synonyms: ['ts'] },
  { name: 'Python', category: 'Languages', synonyms: ['py', 'python3'] },
  { name: 'Java', category: 'Languages', synonyms: ['core java', 'j2ee'] },
  { name: 'C++', category: 'Languages', synonyms: ['cpp', 'c plus plus'] },
  { name: 'C#', category: 'Languages', synonyms: ['csharp', '.net c#'] },
  { name: 'Go / Golang', category: 'Languages', synonyms: ['golang', 'go'] },
  { name: 'Rust', category: 'Languages', synonyms: ['rustlang'] },
  { name: 'SQL', category: 'Languages', synonyms: ['plsql', 't-sql', 'mysql', 'postgresql'] },
  { name: 'Bash / Shell', category: 'Languages', synonyms: ['shell script', 'powershell', 'zsh', 'sh'] },

  // Frontend
  { name: 'React.js', category: 'Frontend', synonyms: ['reactjs', 'react.js', 'react', 'react native'] },
  { name: 'Next.js', category: 'Frontend', synonyms: ['nextjs', 'next.js', 'next'] },
  { name: 'Vue.js', category: 'Frontend', synonyms: ['vuejs', 'vue', 'vue3'] },
  { name: 'Angular', category: 'Frontend', synonyms: ['angularjs', 'angular 2+'] },
  { name: 'HTML5', category: 'Frontend', synonyms: ['html', 'html 5'] },
  { name: 'CSS3', category: 'Frontend', synonyms: ['css', 'css 3'] },
  { name: 'Tailwind CSS', category: 'Frontend', synonyms: ['tailwind', 'tailwindcss'] },
  { name: 'Redux', category: 'Frontend', synonyms: ['redux toolkit', 'rtk', 'zustand'] },
  { name: 'Webpack / Vite', category: 'Frontend', synonyms: ['vite', 'webpack', 'rollup'] },

  // Backend
  { name: 'Node.js', category: 'Backend', synonyms: ['nodejs', 'node.js', 'node'] },
  { name: 'Express.js', category: 'Backend', synonyms: ['expressjs', 'express.js', 'express'] },
  { name: 'Django', category: 'Backend', synonyms: ['drf', 'django rest framework'] },
  { name: 'FastAPI', category: 'Backend', synonyms: ['fast api'] },
  { name: 'Spring Boot', category: 'Backend', synonyms: ['spring-boot', 'spring framework'] },
  { name: 'RESTful APIs', category: 'Backend', synonyms: ['rest api', 'restful api', 'web apis'] },
  { name: 'GraphQL', category: 'Backend', synonyms: ['apollo', 'graphql api'] },
  { name: 'Microservices', category: 'Backend', synonyms: ['microservice architecture', 'distributed systems'] },

  // Databases & Cloud
  { name: 'MongoDB', category: 'Databases', synonyms: ['mongo', 'mongoose', 'nosql'] },
  { name: 'PostgreSQL', category: 'Databases', synonyms: ['postgres', 'psql'] },
  { name: 'MySQL', category: 'Databases', synonyms: ['mariadb'] },
  { name: 'Redis', category: 'Databases', synonyms: ['redis cache', 'in-memory cache'] },
  { name: 'AWS', category: 'Cloud & DevOps', synonyms: ['amazon web services', 's3', 'ec2', 'lambda'] },
  { name: 'Docker', category: 'Cloud & DevOps', synonyms: ['containerization', 'docker compose'] },
  { name: 'Kubernetes', category: 'Cloud & DevOps', synonyms: ['k8s', 'helm'] },
  { name: 'CI/CD Pipelines', category: 'Cloud & DevOps', synonyms: ['github actions', 'jenkins', 'gitlab ci'] },
  { name: 'Git & Version Control', category: 'Tools', synonyms: ['git', 'github', 'gitlab'] },

  // AI & Data Science
  { name: 'Machine Learning', category: 'AI & Data Science', synonyms: ['ml', 'supervised learning'] },
  { name: 'Deep Learning', category: 'AI & Data Science', synonyms: ['neural networks', 'cnn', 'rnn', 'transformers'] },
  { name: 'Natural Language Processing (NLP)', category: 'AI & Data Science', synonyms: ['nlp', 'spacy', 'nltk', 'bert', 'text mining'] },
  { name: 'LLMs / Generative AI', category: 'AI & Data Science', synonyms: ['llm', 'llms', 'langchain', 'openai', 'prompt engineering'] },
  { name: 'PyTorch', category: 'AI & Data Science', synonyms: ['torch'] },
  { name: 'TensorFlow', category: 'AI & Data Science', synonyms: ['keras', 'tf'] },
  { name: 'Pandas', category: 'AI & Data Science', synonyms: ['numpy', 'scipy'] },
  { name: 'Testing & QA', category: 'Tools', synonyms: ['jest', 'cypress', 'unit testing', 'pytest'] }
];

export const PRESET_ROLES = [
  {
    title: 'Full Stack MERN Developer',
    description: 'Builds responsive web applications using React.js and Node.js with MongoDB data pipelines and RESTful microservices.',
    requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'TypeScript', 'RESTful APIs', 'HTML5', 'CSS3', 'Git']
  },
  {
    title: 'Frontend React Engineer',
    description: 'Develops interactive, accessible web interfaces utilizing React, TypeScript, TailwindCSS, Next.js, and Redux.',
    requiredSkills: ['React.js', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'Redux', 'HTML5', 'CSS3', 'Git', 'Webpack / Vite']
  },
  {
    title: 'Backend Node & Cloud Architect',
    description: 'Architects scalable distributed backends, RESTful/GraphQL APIs, relational and NoSQL databases, and cloud infrastructure.',
    requiredSkills: ['Node.js', 'Express.js', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Microservices', 'GraphQL']
  },
  {
    title: 'AI & Data Science Engineer',
    description: 'Designs and deploys deep learning models, NLP pipelines, vector databases, LLM architectures, and data pipelines.',
    requiredSkills: ['Python', 'PyTorch', 'TensorFlow', 'Natural Language Processing (NLP)', 'LLMs / Generative AI', 'Pandas', 'SQL', 'FastAPI', 'Docker', 'Git']
  },
  {
    title: 'DevOps & Cloud Platform Engineer',
    description: 'Manages CI/CD pipelines, container orchestration, multi-cloud infrastructure as code, and observability systems.',
    requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'Bash / Shell', 'PostgreSQL', 'Microservices', 'Git', 'Testing & QA']
  }
];

export const WEIGHTS = {
  responsibilityAlignment: 0.30,
  technicalSkills: 0.25,
  semanticSimilarity: 0.20,
  experienceProjects: 0.15,
  resumeStructure: 0.10
};

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'could', 'did',
  'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have',
  'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'i', 'if', 'in', 'into',
  'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most', 'my', 'myself', 'no', 'nor', 'not', 'of',
  'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same',
  'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves',
  'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up',
  'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with',
  'you', 'your', 'yours', 'yourself'
]);

function tokenize(text) {
  if (!text) return [];
  return text.toLowerCase()
    .replace(/[^a-zA-Z0-9+#_]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
}

function extractSkills(text) {
  if (!text) return [];
  const lower = text.toLowerCase();
  const matched = new Map();

  for (const skill of SKILL_TAXONOMY) {
    const escaped = skill.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9+#_])${escaped}([^a-zA-Z0-9+#_]|$)`, 'i');
    if (regex.test(lower)) {
      matched.set(skill.name, skill);
      continue;
    }
    for (const syn of skill.synonyms) {
      const synEscaped = syn.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const synRegex = new RegExp(`(^|[^a-zA-Z0-9+#_])${synEscaped}([^a-zA-Z0-9+#_]|$)`, 'i');
      if (synRegex.test(lower)) {
        matched.set(skill.name, skill);
        break;
      }
    }
  }

  return Array.from(matched.values());
}

function computeCosineSim(tokensA, tokensB) {
  const vecA = new Map();
  const vecB = new Map();

  tokensA.forEach(t => vecA.set(t, (vecA.get(t) || 0) + 1));
  tokensB.forEach(t => vecB.set(t, (vecB.get(t) || 0) + 1));

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, countA] of vecA.entries()) {
    normA += countA * countA;
    if (vecB.has(term)) {
      dotProduct += countA * vecB.get(term);
    }
  }

  for (const [, countB] of vecB.entries()) {
    normB += countB * countB;
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

function analyzeResponsibilities(resumeText, responsibilities) {
  const items = [...new Set(responsibilities.split(/\n|[;•●▪]+|(?<=[.!?])\s+|,(?=\s*(?:develop|build|integrate|optimi[sz]e|collaborate|maintain|design|architect|manage|implement|deliver|create|support|ensure|lead|coordinate|analyze|test)\b)/i)
    .map(item => item.replace(/^\s*[-*•\d.)]+\s*/, '').trim())
    .filter(item => item.split(/\s+/).length >= 2))].slice(0, 20);
  if (!items.length) return null;

  const evidenceLines = resumeText.split(/\n|(?<=[.!?])\s+/).map(line => line.trim()).filter(line => line.length >= 20);
  const matches = items.map(responsibility => {
    let bestScore = 0;
    let evidence = '';
    for (const line of evidenceLines) {
      const score = computeCosineSim(tokenize(responsibility), tokenize(line));
      if (score > bestScore) {
        bestScore = score;
        evidence = line;
      }
    }
    const relevancePercentage = Math.round(bestScore * 100);
    const status = relevancePercentage >= 35 ? 'matched' : relevancePercentage >= 15 ? 'partial' : 'missing';
    const overlap = tokenize(responsibility).some(token => tokenize(evidence).includes(token));
    return {
      responsibility,
      status,
      matchType: status === 'missing' ? 'missing' : overlap ? 'exact' : 'semantic',
      relevancePercentage,
      evidence: status === 'missing' ? null : evidence,
      explanation: status === 'missing'
        ? 'No supporting example was found in the resume.'
        : status === 'partial'
          ? 'The resume has some related language, but it does not yet show a clear, direct example.'
          : 'Related evidence was found in the resume.',
      suggestion: status === 'matched'
        ? 'Keep the supporting example prominent and describe your specific contribution.'
        : 'If accurate, add a concrete experience or project example showing how you performed this responsibility.'
    };
  });
  const counts = matches.reduce((result, item) => {
    result[`${item.status}Count`] += 1;
    return result;
  }, { matchedCount: 0, partialCount: 0, missingCount: 0 });
  const skills = extractSkills(responsibilities).map(skill => skill.name);
  const resumeSkills = new Set(extractSkills(resumeText).map(skill => skill.name));
  const importantFound = skills.filter(skill => resumeSkills.has(skill));
  const importantMissing = skills.filter(skill => !resumeSkills.has(skill));
  return {
    totalCount: matches.length,
    ...counts,
    score: matches.reduce((total, item) => total + item.relevancePercentage / 100, 0) / matches.length,
    matches,
    keywordAnalysis: {
      importantFound,
      importantMissing,
      semanticMatches: [],
      recommendedToInclude: importantMissing
    }
  };
}

function getGroundedBullets(resumeText) {
  return resumeText.split(/\r?\n/)
    .map(line => line.trim().replace(/^(?:[-*•▪]|\d+[.)])\s*/, ''))
    .filter(line => line.length >= 25 && /^(worked on|responsible for|helped|was involved in)\b/i.test(line))
    .slice(0, 5)
    .map(original => ({
      original,
      improved: original.replace(/^(worked on|was involved in)\b/i, 'Contributed to')
        .replace(/^responsible for\b/i, 'Managed')
        .replace(/^helped\b/i, 'Supported'),
      reason: 'Tightens the wording while preserving the original experience and avoiding unsupported metrics.'
    }));
}

export function analyzeResumeClient(resumeText, targetRoleTitle, targetJobDesc, jobRequiredSkills = [], preferences = {}, jobResponsibilities = '') {
  const text = resumeText || '';
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const words = text.split(/\s+/).filter(Boolean);

  // 1. Robust Metadata Heuristics (International & Indian phone numbers, emails, clean names)
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
  const phoneMatch = text.match(/(?:\+?(\d{1,3}))?[-.\s]?(?:\(?(\d{3})\)?[-.\s]?)?(\d{3})[-.\s]?(\d{4})|\b[6-9]\d{9}\b|\b\d{10}\b/);

  // Clean Candidate Name extraction
  let candidateName = '';
  for (const line of lines.slice(0, 6)) {
    const cleanL = line.replace(/^(name\s*[:\-]?|resume\s*[:\-]?|cv\s*[:\-]?)\s*/i, '').trim();
    if (
      cleanL.length >= 3 &&
      cleanL.length <= 45 &&
      !cleanL.includes('@') &&
      !cleanL.includes('http') &&
      !/^\+?\d+$/.test(cleanL) &&
      !/^(summary|experience|skills|education|projects|contact|technical)/i.test(cleanL)
    ) {
      candidateName = cleanL.split(/[|•,\/]/)[0].trim();
      break;
    }
  }
  if (!candidateName) candidateName = lines.length > 0 && lines[0].length < 40 ? lines[0] : 'Candidate Evaluation';

  // 2. Section Detection
  const sectionHeaders = {
    skills: /(skills|technical\s+skills|competencies)/i,
    experience: /(experience|work\s+experience|employment)/i,
    education: /(education|academic|qualifications)/i,
    projects: /(projects|key\s+projects)/i,
    certifications: /(certifications|certificates)/i
  };

  const detectedSections = [];
  for (const [key, regex] of Object.entries(sectionHeaders)) {
    if (lines.some(l => regex.test(l))) {
      detectedSections.push(key);
    }
  }

  const primaryExpected = ['skills', 'experience', 'education', 'projects'];
  const detectedPrimary = primaryExpected.filter(s => detectedSections.includes(s));
  const Sc = Math.max(detectedPrimary.length / primaryExpected.length, 0.25);

  // 3. Extracted Skills & Keywords
  const extractedSkills = extractSkills(text);
  const responsibilityMatch = analyzeResponsibilities(text, jobResponsibilities);
  const targetText = [targetRoleTitle, targetJobDesc, jobResponsibilities].filter(Boolean).join(' ');
  const targetTokens = tokenize(targetText);
  const requestedSkills = Array.isArray(jobRequiredSkills) ? jobRequiredSkills.filter(Boolean) : [];
  const jobSkills = extractSkills(targetText);
  const jobSkillNames = requestedSkills.length > 0
    ? requestedSkills
    : jobSkills.length > 0
    ? jobSkills.map(s => s.name)
    : ['JavaScript', 'React.js', 'Node.js', 'Git & Version Control', 'RESTful APIs'];

  const normalizeRequiredSkill = skill => (extractSkills(skill)[0]?.name || skill).toLowerCase();
  const extractedSet = new Set(extractedSkills.map(s => s.name.toLowerCase()));
  const matchedSkills = jobSkillNames.filter(s => extractedSet.has(normalizeRequiredSkill(s)));
  const missingSkills = jobSkillNames.filter(s => !extractedSet.has(normalizeRequiredSkill(s)));
  const Sk = jobSkillNames.length > 0 ? (matchedSkills.length / jobSkillNames.length) : 0.8;
  const exactMatches = matchedSkills.filter(skill => text.toLowerCase().includes(skill.toLowerCase()));
  const semanticMatches = matchedSkills.filter(skill => !exactMatches.includes(skill));

  // 4. Semantic Similarity (Ss)
  const resumeTokens = tokenize(text);
  const baseCosine = computeCosineSim(resumeTokens, targetTokens);
  const categoryOverlap = jobSkills.length > 0
    ? (jobSkills.filter(skill => extractedSet.has(skill.name.toLowerCase())).length / jobSkills.length)
    : 0;
  const Ss = Math.min(Math.max((baseCosine * 0.7 + categoryOverlap * 0.3), 0.2), 0.96);

  // 5. Formatting & Readability (Sf)
  const bulletLines = lines.filter(l => /^[-*•\u2022\u25E6\u2023\u2219\d+\.]/.test(l));
  const bulletRatio = lines.length > 0 ? Math.min(bulletLines.length / (lines.length * 0.35), 1.0) : 0.5;
  const Sf = Math.min(Math.max((bulletRatio * 0.4 + Sc * 0.4 + (words.length > 250 ? 0.2 : 0.1)), 0.45), 0.95);

  const hasExperience = detectedSections.includes('experience');
  const hasProjects = detectedSections.includes('projects');
  const experienceScore = responsibilityMatch
    ? responsibilityMatch.score * 0.7 + (hasExperience ? 0.18 : 0) + (hasProjects ? 0.12 : 0)
    : Ss * 0.7 + (hasExperience ? 0.18 : 0) + (hasProjects ? 0.12 : 0);
  const keywordSource = jobResponsibilities || targetJobDesc || '';
  const jobKeywords = [...new Set(tokenize(keywordSource))].slice(0, 15).map(keyword => ({
    keyword,
    present: tokenize(text).includes(keyword),
    matchType: tokenize(text).includes(keyword) ? 'exact' : 'missing'
  }));
  const keywordAlignmentScore = jobKeywords.length
    ? jobKeywords.filter(keyword => keyword.present).length / jobKeywords.length
    : 1;
  const structureScore = Sc * 0.6 + Sf * 0.3 + keywordAlignmentScore * 0.1;
  const scoringWeights = responsibilityMatch
    ? WEIGHTS
    : {
        technicalSkills: 0.25 / 0.70,
        semanticSimilarity: 0.20 / 0.70,
        experienceProjects: 0.15 / 0.70,
        resumeStructure: 0.10 / 0.70
      };
  const scoreValues = {
    responsibilityAlignment: responsibilityMatch?.score ?? null,
    technicalSkills: Sk,
    semanticSimilarity: Ss,
    experienceProjects: experienceScore,
    resumeStructure: structureScore
  };
  const rawScore = Object.entries(scoringWeights)
    .reduce((total, [category, weight]) => total + scoreValues[category] * weight, 0);
  const finalScore = Number(rawScore.toFixed(3));
  const percentage = Math.round(finalScore * 100);

  let tier = "Needs Improvement";
  let tierColor = "amber";
  if (percentage >= 85) {
    tier = "ATS Compliant & Highly Competitive";
    tierColor = "sky";
  } else if (percentage >= 70) {
    tier = "Good Match (Minor Tweaks Needed)";
    tierColor = "blue";
  } else if (percentage >= 50) {
    tier = "Average (Skill & Structure Gaps)";
    tierColor = "yellow";
  } else {
    tier = "High Risk of ATS Rejection";
    tierColor = "rose";
  }

  // Feedback Generation
  const feedback = [];
  if (missingSkills.length > 0) {
    feedback.push({
      id: 'missing-skills',
      rule: 'Skill Gap Optimization',
      category: 'Skills & Keywords',
      priority: 'HIGH',
      priorityRank: 1,
      title: `Integrate ${missingSkills.length} Critical Target Skills`,
      impact: `+${Math.round(scoringWeights.technicalSkills * (missingSkills.length / Math.max(jobSkillNames.length, 1)) * 100)}% potential ATS boost`,
      description: `Target job description emphasizes required competencies missing in your resume text.`,
      actionItems: missingSkills.slice(0, 5).map(s => `If you have hands-on experience with "${s}", add a truthful example; otherwise prioritize learning it.`),
      chips: missingSkills.slice(0, 6)
    });
  }

  if (Ss < 0.70) {
    feedback.push({
      id: 'semantic-alignment',
      rule: 'Contextual Experience Enhancement',
      category: 'Semantic Relevance',
      priority: 'HIGH',
      priorityRank: 2,
      title: `Enhance Experience Descriptions with Impact Verbs`,
      impact: '+15-20% ATS semantic boost',
      description: `Align phrasing with modern ${targetRoleTitle} terminology and emphasize measurable outcomes.`,
      actionItems: [
        'Start bullets with action verbs: Architected, Engineered, Optimized, Automated',
        'Add quantifiable metrics: %, latency ms, users scale, cost reduction'
      ]
    });
  }

  if (Sc < 1.0) {
    const missingSec = primaryExpected.filter(s => !detectedSections.includes(s));
    feedback.push({
      id: 'section-completeness',
      rule: 'Section Completeness & Structure',
      category: 'Structure',
      priority: 'MEDIUM',
      priorityRank: 3,
      title: `Add Standard Section Headers: ${missingSec.map(s => s.toUpperCase()).join(', ')}`,
      impact: `+${Math.round(scoringWeights.resumeStructure * 0.5 * 100)}% completeness boost`,
      description: 'Standard section headers ensure ATS parsers can categorize your qualifications correctly.',
      actionItems: missingSec.map(s => `Add dedicated "${s.toUpperCase()}" header`)
    });
  }

  // Career Recommendations
  const standardRoles = [
    {
      roleId: 'fullstack-mern',
      title: 'Full Stack MERN Developer',
      domain: 'Web Development',
      salaryRange: { usd: '$85,000 - $130,000', inr: '₹8,00,000 - ₹18,00,000' },
      requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'TypeScript', 'RESTful APIs', 'Git & Version Control']
    },
    {
      roleId: 'frontend-engineer',
      title: 'Frontend React / Next.js Engineer',
      domain: 'Frontend',
      salaryRange: { usd: '$90,000 - $140,000', inr: '₹9,00,000 - ₹20,00,000' },
      requiredSkills: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Redux', 'HTML5', 'CSS3', 'Git & Version Control']
    },
    {
      roleId: 'backend-node-engineer',
      title: 'Backend / Node.js API Engineer',
      domain: 'Backend',
      salaryRange: { usd: '$95,000 - $145,000', inr: '₹10,00,000 - ₹22,00,000' },
      requiredSkills: ['Node.js', 'Express.js', 'PostgreSQL', 'MongoDB', 'RESTful APIs', 'Redis', 'Docker', 'System Design & Architecture']
    },
    {
      roleId: 'ai-ml-engineer',
      title: 'AI / Machine Learning Engineer',
      domain: 'AI & Data Science',
      salaryRange: { usd: '$110,000 - $170,000', inr: '₹12,00,000 - ₹28,00,000' },
      requiredSkills: ['Python', 'Machine Learning', 'Natural Language Processing (NLP)', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Pandas']
    },
    {
      roleId: 'data-scientist',
      title: 'Data Scientist & Analytics Engineer',
      domain: 'AI & Data Science',
      salaryRange: { usd: '$95,000 - $155,000', inr: '₹9,00,000 - ₹22,00,000' },
      requiredSkills: ['Python', 'SQL', 'Data Science', 'Pandas', 'NumPy', 'Scikit-Learn', 'Data Visualization', 'Machine Learning']
    },
    {
      roleId: 'cloud-devops-engineer',
      title: 'DevOps & Cloud Platform Engineer',
      domain: 'Cloud & Infrastructure',
      salaryRange: { usd: '$105,000 - $160,000', inr: '₹11,00,000 - ₹25,00,000' },
      requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD Pipelines', 'Linux / Unix', 'Git & Version Control']
    },
    {
      roleId: 'data-engineer',
      title: 'Big Data & ETL Engineer',
      domain: 'AI & Data Science',
      salaryRange: { usd: '$100,000 - $150,000', inr: '₹10,00,000 - ₹24,00,000' },
      requiredSkills: ['Python', 'SQL', 'PostgreSQL', 'Redis', 'Data Science', 'Pandas', 'Linux / Unix']
    },
    {
      roleId: 'mobile-app-developer',
      title: 'Mobile App Developer (iOS / Android / Flutter)',
      domain: 'Mobile Development',
      salaryRange: { usd: '$90,000 - $140,000', inr: '₹8,50,000 - ₹20,00,000' },
      requiredSkills: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'JavaScript', 'TypeScript', 'RESTful APIs']
    },
    {
      roleId: 'cybersecurity-analyst',
      title: 'Cybersecurity & DevSecOps Specialist',
      domain: 'Security & Infrastructure',
      salaryRange: { usd: '$100,000 - $155,000', inr: '₹10,00,000 - ₹24,00,000' },
      requiredSkills: ['Cybersecurity & OAuth', 'Linux / Unix', 'Network Security', 'Python', 'AWS', 'Docker']
    },
    {
      roleId: 'python-backend-engineer',
      title: 'Python / Django / FastAPI Engineer',
      domain: 'Backend',
      salaryRange: { usd: '$90,000 - $135,000', inr: '₹8,50,000 - ₹19,00,000' },
      requiredSkills: ['Python', 'Django', 'FastAPI', 'PostgreSQL', 'RESTful APIs', 'SQL', 'Docker']
    },
    {
      roleId: 'java-spring-engineer',
      title: 'Java / Spring Boot Enterprise Developer',
      domain: 'Enterprise Systems',
      salaryRange: { usd: '$95,000 - $145,000', inr: '₹9,50,000 - ₹21,00,000' },
      requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'MySQL', 'RESTful APIs', 'Git & Version Control']
    },
    {
      roleId: 'qa-automation-engineer',
      title: 'Software Development Engineer in Test (SDET)',
      domain: 'Quality Engineering',
      salaryRange: { usd: '$80,000 - $125,000', inr: '₹7,50,000 - ₹16,00,000' },
      requiredSkills: ['Testing & QA', 'JavaScript', 'Python', 'RESTful APIs', 'CI/CD Pipelines', 'Git & Version Control']
    },
    {
      roleId: 'ui-ux-designer',
      title: 'UI / UX & Product Designer',
      domain: 'Design & Product',
      salaryRange: { usd: '$80,000 - $130,000', inr: '₹7,00,000 - ₹16,00,000' },
      requiredSkills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'HTML5', 'CSS3', 'Design Systems']
    },
    {
      roleId: 'product-manager',
      title: 'Technical / Associate Product Manager',
      domain: 'Product Management',
      salaryRange: { usd: '$105,000 - $165,000', inr: '₹12,00,000 - ₹26,00,000' },
      requiredSkills: ['Product Management', 'Agile / Scrum', 'Roadmapping', 'Data Science', 'SQL']
    },
    {
      roleId: 'embedded-systems-engineer',
      title: 'Embedded Systems & IoT Engineer',
      domain: 'Hardware & Systems',
      salaryRange: { usd: '$90,000 - $145,000', inr: '₹8,00,000 - ₹18,00,000' },
      requiredSkills: ['C / C++', 'Embedded Systems', 'Linux / Unix', 'Microcontrollers', 'RTOS', 'Git & Version Control']
    }
  ];

  const careerMatches = standardRoles.map(role => {
    const matchedRoleSkills = role.requiredSkills.filter(s => extractedSet.has(s.toLowerCase()));
    const missingRoleSkills = role.requiredSkills.filter(s => !extractedSet.has(s.toLowerCase()));
    const ratio = role.requiredSkills.length > 0 ? (matchedRoleSkills.length / role.requiredSkills.length) : 0;
    const sim = Number(Math.min(Math.max(ratio * 0.75 + (Ss * 0.25), 0.15), 0.98).toFixed(3));
    const matchPct = Math.round(sim * 100);

    return {
      ...role,
      similarityScore: sim,
      matchPercentage: matchPct,
      fitLevel: matchPct >= 75 ? 'Strong Fit' : (matchPct >= 50 ? 'Moderate Fit' : 'Growth Opportunity'),
      fitColor: matchPct >= 75 ? 'sky' : (matchPct >= 50 ? 'amber' : 'blue'),
      matchedSkills: matchedRoleSkills,
      missingCoreSkills: missingRoleSkills
    };
  }).sort((a, b) => b.similarityScore - a.similarityScore);

  const topMatchedStr = matchedSkills.slice(0, 3).join(', ') || 'the identified target skills';
  const topMissingStr = missingSkills.slice(0, 3).join(', ') || 'cloud infrastructure';

  const geminiInsights = {
    source: 'Gemini AI Intelligence Engine',
    executiveCritique: `The resume shows documented alignment for ${targetRoleTitle} in ${topMatchedStr}. Add evidence for ${topMissingStr} only if it reflects genuine experience, and quantify outcomes only when verifiable.`,
    recruiterHiringVerdict: percentage >= 85 ? 'Fast-Track Interview' : (percentage >= 70 ? 'Strong Contender' : (percentage >= 50 ? 'Competitive with Minor Edits' : 'Needs Targeted Revisions')),
    keyStrengths: [
      `Demonstrated proficiency in primary domain stack (${topMatchedStr})`,
      responsibilityMatch?.matchedCount
        ? `Resume evidence supports ${responsibilityMatch.matchedCount} supplied job responsibilities`
        : `Relevant experience can be highlighted more clearly for ${targetRoleTitle}`,
      `${extractedSkills.length} technical skills were identified in the resume`
    ],
    criticalWeaknesses: [
      missingSkills.length > 0
        ? `Missing explicit keywords for target requirements: ${topMissingStr}`
        : `Highlight the strongest relevant experience and projects`,
      `Add measurable outcomes only when they can be verified from your actual work`
    ],
    jobSpecificRecommendations: (responsibilityMatch?.matches || [])
      .filter(item => item.status !== 'matched')
      .slice(0, 4)
      .map(item => `${item.suggestion} Target: ${item.responsibility}`),
    rewrittenBulletPoints: getGroundedBullets(text),
    interviewPrepQuestions: [
      {
        question: `How have you designed and scaled backend/frontend architectures specifically utilizing ${topMatchedStr.split(', ')[0] || 'modern tech'}?`,
        idealAnswerFocus: "Discuss component decoupling, caching strategies (Redis), latency bottlenecks, and state management tradeoffs."
      },
      {
        question: `Describe a production outage or performance degradation you diagnosed and resolved under pressure.`,
        idealAnswerFocus: "Use the STAR method: describe the root cause analysis, monitoring tools used, remediation, and preventative CI/CD safeguards."
      }
    ]
  };

  return {
    resumeText: text,
    candidate: {
      name: candidateName,
      email: emailMatch ? emailMatch[1] : null,
      phone: phoneMatch ? phoneMatch[0] : null
    },
    targetJob: {
      title: targetRoleTitle,
      description: targetJobDesc,
      requiredSkills: jobSkillNames,
      responsibilities: jobResponsibilities
    },
    responsibilityMatch,
    jobKeywords,
    atsScore: {
      overallScore: finalScore,
      percentage,
      tier,
      tierColor,
      explanation: responsibilityMatch
        ? 'Weighted across job responsibilities (30%), technical skills (25%), semantic similarity (20%), relevant experience and projects (15%), and resume structure (10%).'
        : 'The optional responsibility weight was redistributed proportionally across the remaining scoring categories.',
      breakdown: {
        ...(responsibilityMatch ? {
          responsibilityAlignment: {
            label: 'Job Responsibility Alignment',
            rawScore: responsibilityMatch.score,
            percentage: Math.round(responsibilityMatch.score * 100),
            weight: WEIGHTS.responsibilityAlignment,
            weightedContribution: Number((WEIGHTS.responsibilityAlignment * responsibilityMatch.score).toFixed(3))
          }
        } : {}),
        technicalSkills: {
          label: 'Technical Skills Matching',
          rawScore: Sk,
          percentage: Math.round(Sk * 100),
          weight: scoringWeights.technicalSkills,
          weightedContribution: Number((scoringWeights.technicalSkills * Sk).toFixed(3)),
          matchedCount: matchedSkills.length,
          totalRequired: jobSkillNames.length,
          matched: matchedSkills,
          exactMatches,
          semanticMatches,
          partialMatches: [],
          missing: missingSkills
        },
        semanticSimilarity: {
          label: 'Semantic Similarity',
          rawScore: Ss,
          percentage: Math.round(Ss * 100),
          weight: scoringWeights.semanticSimilarity,
          weightedContribution: Number((scoringWeights.semanticSimilarity * Ss).toFixed(3))
        },
        experienceProjects: {
          label: 'Relevant Experience & Projects',
          rawScore: experienceScore,
          percentage: Math.round(experienceScore * 100),
          weight: scoringWeights.experienceProjects,
          weightedContribution: Number((scoringWeights.experienceProjects * experienceScore).toFixed(3))
        },
        resumeStructure: {
          label: 'Resume Keywords & Structure',
          rawScore: structureScore,
          percentage: Math.round(structureScore * 100),
          weight: scoringWeights.resumeStructure,
          weightedContribution: Number((scoringWeights.resumeStructure * structureScore).toFixed(3))
        }
      },
      weights: scoringWeights
    },
    resumeFeatures: {
      totalWords: words.length,
      detectedSections,
      sectionCompleteness: Sc,
      bulletCount: bulletLines.length
    },
    extractedSkills,
    extractedSkillNames: extractedSkills.map(s => s.name),
    skillGap: {
      missingCount: missingSkills.length,
      missingSkills,
      matchedCount: matchedSkills.length,
      matchedSkills
    },
    feedback,
    careerRecommendations: {
      top1: careerMatches[0],
      top3: careerMatches.slice(0, 3),
      top5: careerMatches.slice(0, 5)
    },
    geminiInsights
  };
}
