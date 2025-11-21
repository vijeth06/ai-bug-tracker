const fileTypePatterns = {
  'Apache Access Log': [
    /^\d+\.\d+\.\d+\.\d+ - - \[.*?\] "(?:GET|POST|PUT|DELETE)/m,
    /^::1 - - \[.*?\] "(?:GET|POST)/m
  ],
  'Apache Error Log': [
    /^\[.*?\] \[.*?:.*?\] \[pid \d+\]/m,
    /^\[.*?\] \[.*?\] \[client/m
  ],
  'Nginx Access Log': [
    /^\d+\.\d+\.\d+\.\d+ - .*? \[.*?\] "(?:GET|POST|PUT|DELETE).*?" \d+ \d+/m
  ],
  'Nginx Error Log': [
    /^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2} \[.*?\] \d+#\d+:/m
  ],
  'Node.js Stack Trace': [
    /at\s+(?:.*?\s+)?\(.*?:\d+:\d+\)/m,
    /Error:\s+.*?\n\s+at/m,
    /UnhandledPromiseRejectionWarning/m,
    /DeprecationWarning/m
  ],
  'Python Traceback': [
    /Traceback \(most recent call last\):/m,
    /File ".*?", line \d+, in/m,
    /^\s+raise\s+\w+Error/m
  ],
  'Java Stack Trace': [
    /Exception in thread/m,
    /at\s+[\w.$]+\([\w.]+:\d+\)/m,
    /Caused by:/m,
    /java\.lang\.\w+Exception/m
  ],
  'PHP Error Log': [
    /PHP (?:Fatal error|Warning|Notice):/m,
    /in \/.*?\.php on line \d+/m,
    /Stack trace:/m
  ],
  'MySQL Error Log': [
    /\[ERROR\] InnoDB:/m,
    /\[ERROR\] mysqld:/m,
    /\[Warning\] .*? \[MY-\d+\]/m
  ],
  'PostgreSQL Error Log': [
    /ERROR:\s+/m,
    /FATAL:\s+/m,
    /STATEMENT:\s+/m,
    /LOG:\s+database system/m
  ],
  'Docker Log': [
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z/m,
    /level=(?:error|warn|info|debug)/m
  ],
  'Kubernetes Log': [
    /E\d{4} \d{2}:\d{2}:\d{2}\.\d+/m,
    /W\d{4} \d{2}:\d{2}:\d{2}\.\d+/m,
    /Failed to.*?pod/m
  ],
  'Windows Event Log': [
    /Event ID:\s*\d+/m,
    /Source:\s+\w+/m,
    /Level:\s+(?:Error|Warning|Information)/m
  ],
  'Syslog': [
    /^\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\s+\w+/m,
    /<\d+>/m
  ],
  'Application Error': [
    /(?:ERROR|FATAL|CRITICAL):/m,
    /Exception:|Error:/m,
    /failed|failure/i
  ]
};

export const detectFileType = (content) => {
  if (!content || typeof content !== 'string') {
    return { type: 'Unknown', confidence: 0 };
  }

  const detectionResults = [];

  for (const [type, patterns] of Object.entries(fileTypePatterns)) {
    let matchCount = 0;
    
    for (const pattern of patterns) {
      if (pattern.test(content)) {
        matchCount++;
      }
    }

    if (matchCount > 0) {
      const confidence = (matchCount / patterns.length) * 100;
      detectionResults.push({ type, confidence, matchCount });
    }
  }

  if (detectionResults.length === 0) {
    return { type: 'Unknown', confidence: 0 };
  }

  detectionResults.sort((a, b) => {
    if (b.confidence !== a.confidence) {
      return b.confidence - a.confidence;
    }
    return b.matchCount - a.matchCount;
  });

  const bestMatch = detectionResults[0];
  
  return {
    type: bestMatch.type,
    confidence: Math.round(bestMatch.confidence),
    alternativeTypes: detectionResults.slice(1, 3).map(r => r.type)
  };
};

export const getFileTypeContext = (fileType) => {
  const contexts = {
    'Apache Access Log': 'HTTP web server access log showing request patterns and response codes',
    'Apache Error Log': 'Apache web server error log containing server-side issues',
    'Nginx Access Log': 'Nginx web server access log with request/response information',
    'Nginx Error Log': 'Nginx web server error log with server-side errors',
    'Node.js Stack Trace': 'JavaScript runtime error with call stack information',
    'Python Traceback': 'Python exception with traceback showing execution flow',
    'Java Stack Trace': 'Java exception with stack trace showing method calls',
    'PHP Error Log': 'PHP runtime errors, warnings, and notices',
    'MySQL Error Log': 'MySQL database server error log',
    'PostgreSQL Error Log': 'PostgreSQL database server error log',
    'Docker Log': 'Container runtime log from Docker',
    'Kubernetes Log': 'Kubernetes cluster and pod logs',
    'Windows Event Log': 'Windows system event log entries',
    'Syslog': 'Unix/Linux system log entries',
    'Application Error': 'Generic application error log'
  };

  return contexts[fileType] || 'Log file of unknown type';
};
