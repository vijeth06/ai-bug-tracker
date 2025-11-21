export const errorPatterns = {
  httpErrors: {
    pattern: /(?:HTTP|Status Code|Response).*?(?:4\d{2}|5\d{2})/gi,
    category: 'network',
    severity: 'Medium',
    description: 'HTTP error status codes detected'
  },
  
  databaseErrors: {
    pattern: /(?:database|sql|query|connection).*?(?:error|failed|timeout|refused)/gi,
    category: 'database',
    severity: 'High',
    description: 'Database connection or query errors'
  },
  
  nullPointerErrors: {
    pattern: /(?:null|undefined).*?(?:reference|pointer|object)|Cannot read property.*?of (?:null|undefined)|TypeError.*?(?:null|undefined)/gi,
    category: 'null-error',
    severity: 'Medium',
    description: 'Null or undefined reference errors'
  },
  
  authenticationErrors: {
    pattern: /(?:authentication|authorization|unauthorized|forbidden|access denied|invalid token|expired token)/gi,
    category: 'authentication',
    severity: 'High',
    description: 'Authentication or authorization failures'
  },
  
  memoryErrors: {
    pattern: /(?:out of memory|memory leak|heap|stack overflow|allocation failed)/gi,
    category: 'memory',
    severity: 'Critical',
    description: 'Memory-related errors'
  },
  
  timeoutErrors: {
    pattern: /(?:timeout|timed out|connection refused|ETIMEDOUT|ECONNREFUSED)/gi,
    category: 'network',
    severity: 'Medium',
    description: 'Connection timeout errors'
  },
  
  fileSystemErrors: {
    pattern: /(?:ENOENT|EACCES|EPERM|file not found|permission denied|no such file)/gi,
    category: 'configuration',
    severity: 'Medium',
    description: 'File system access errors'
  },
  
  apiErrors: {
    pattern: /(?:API|endpoint|REST).*?(?:error|failed|invalid|not found)/gi,
    category: 'api',
    severity: 'Medium',
    description: 'API request or response errors'
  },
  
  syntaxErrors: {
    pattern: /(?:SyntaxError|ParseError|Unexpected token|invalid syntax)/gi,
    category: 'crash',
    severity: 'High',
    description: 'Code syntax errors'
  },
  
  dependencyErrors: {
    pattern: /(?:module not found|cannot find module|missing dependency|version conflict)/gi,
    category: 'dependency',
    severity: 'High',
    description: 'Missing or conflicting dependencies'
  },
  
  performanceIssues: {
    pattern: /(?:slow|performance|bottleneck|high latency|response time exceeded)/gi,
    category: 'performance',
    severity: 'Medium',
    description: 'Performance degradation detected'
  },
  
  securityIssues: {
    pattern: /(?:injection|XSS|CSRF|vulnerability|insecure|breach|exploit)/gi,
    category: 'security',
    severity: 'Critical',
    description: 'Security vulnerabilities detected'
  }
};

export const analyzeErrorPatterns = (content) => {
  if (!content || typeof content !== 'string') {
    return {
      detectedPatterns: [],
      categorySuggestions: [],
      severitySuggestion: 'Medium',
      confidence: 0
    };
  }

  const detectedPatterns = [];
  const categories = new Set();
  let highestSeverity = 'Low';
  const severityLevels = { 'Low': 1, 'Medium': 2, 'High': 3, 'Critical': 4 };

  for (const [name, config] of Object.entries(errorPatterns)) {
    const matches = content.match(config.pattern);
    
    if (matches && matches.length > 0) {
      detectedPatterns.push({
        name,
        description: config.description,
        category: config.category,
        severity: config.severity,
        occurrences: matches.length
      });

      categories.add(config.category);

      if (severityLevels[config.severity] > severityLevels[highestSeverity]) {
        highestSeverity = config.severity;
      }
    }
  }

  const totalPatterns = detectedPatterns.length;
  const confidence = Math.min(100, (totalPatterns / 3) * 100);

  return {
    detectedPatterns,
    categorySuggestions: Array.from(categories),
    severitySuggestion: highestSeverity,
    confidence: Math.round(confidence),
    totalMatches: detectedPatterns.reduce((sum, p) => sum + p.occurrences, 0)
  };
};

export const calculateAnalysisConfidence = (content, aiAnalysis, patternAnalysis) => {
  let confidenceScore = 50;

  if (content.length < 100) {
    confidenceScore -= 20;
  } else if (content.length > 1000) {
    confidenceScore += 10;
  }

  const errorKeywords = ['error', 'exception', 'failed', 'fatal', 'critical'];
  const errorCount = errorKeywords.reduce((count, keyword) => {
    return count + (content.toLowerCase().match(new RegExp(keyword, 'g')) || []).length;
  }, 0);

  if (errorCount > 0) {
    confidenceScore += Math.min(20, errorCount * 5);
  }

  if (patternAnalysis && patternAnalysis.detectedPatterns.length > 0) {
    confidenceScore += Math.min(20, patternAnalysis.detectedPatterns.length * 5);
  }

  if (aiAnalysis) {
    if (aiAnalysis.issue_type && aiAnalysis.issue_type !== 'Unknown' && aiAnalysis.issue_type !== 'Analysis Failed') {
      confidenceScore += 10;
    }
    if (aiAnalysis.categories && aiAnalysis.categories.length >= 2) {
      confidenceScore += 5;
    }
    if (aiAnalysis.suggested_fix && aiAnalysis.suggested_fix.length > 50) {
      confidenceScore += 5;
    }
  }

  return Math.min(100, Math.max(0, Math.round(confidenceScore)));
};
