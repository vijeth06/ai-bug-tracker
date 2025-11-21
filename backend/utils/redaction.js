const redactionPatterns = [
  {
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    replacement: '[REDACTED_EMAIL]',
    priority: 1
  },
  {
    pattern: /https?:\/\/[^\s,\]}"'<>]+/g,
    replacement: '[REDACTED_URL]',
    priority: 1
  },
  {
    pattern: /wss?:\/\/[^\s,\]}"'<>]+/g,
    replacement: '[REDACTED_WEBSOCKET_URL]',
    priority: 1
  },
  {
    pattern: /s3:\/\/[^\s,\]}"'<>]+/g,
    replacement: '[REDACTED_S3_PATH]',
    priority: 1
  },
  {
    pattern: /(?:mysql|postgresql|postgres|mongodb):\/\/[^\s,\]}"'<>]+/gi,
    replacement: '[REDACTED_DB_URI]',
    priority: 1
  },
  {
    pattern: /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g,
    replacement: '[REDACTED_IP]',
    priority: 1
  },
  {
    pattern: /(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}/g,
    replacement: '[REDACTED_IPV6]',
    priority: 1
  },
  {
    pattern: /(?:bearer|authorization)[:\s]*['"]?bearer\s+[A-Za-z0-9_\-\.]{15,}['"]?/gi,
    replacement: '[REDACTED_BEARER_TOKEN]',
    priority: 1
  },
  {
    pattern: /\b[a-z]{2,3}_(?:live|test|prod|dev)_[A-Za-z0-9]{15,}\b/gi,
    replacement: '[REDACTED_API_KEY]',
    priority: 1
  },
  {
    pattern: /(?:api[_\s]?key|apikey|api_secret|x-api-key)[:\s]*['"]?[a-zA-Z0-9_\-\.]{15,}['"]?/gi,
    replacement: '[REDACTED_API_KEY]',
    priority: 1
  },
  {
    pattern: /(?:password|passwd|pwd|pass)[:\s]*['"]([^'"]{5,})['"]?/gi,
    replacement: '[REDACTED_PASSWORD]',
    priority: 1
  },
  {
    pattern: /['"]password['"]\s*:\s*['"]([^'"]+)['"]/gi,
    replacement: '"password": "[REDACTED_PASSWORD]"',
    priority: 1
  },
  {
    pattern: /(?:secret|client[_\s]?secret)[:\s]*['"]?[A-Za-z0-9_\-\.]{12,}['"]?/gi,
    replacement: '[REDACTED_SECRET]',
    priority: 1
  },
  {
    pattern: /\b(?:SSN|ssn|social.?security)\s*[:=]?\s*['"]?\d{3}[-\s]?\d{2}[-\s]?\d{4}['"]?/gi,
    replacement: '[REDACTED_SSN]',
    priority: 2
  },
  {
    pattern: /\b\d{3}[-\s]\d{2}[-\s]\d{4}\b/g,
    replacement: '[REDACTED_SSN]',
    priority: 2
  },
  {
    pattern: /(?:card[_\s]?number|credit[_\s]?card)[:\s]*['"]?[\*\s]*\d{4}[\*\s-]*\d{4}[\*\s-]*\d{4}[\*\s-]*\d{4}['"]?/gi,
    replacement: '[REDACTED_CREDIT_CARD]',
    priority: 2
  },
  {
    pattern: /\b\d{4}[-\s]\d{4}[-\s]\d{4}[-\s]\d{4}\b/g,
    replacement: '[REDACTED_CREDIT_CARD]',
    priority: 2
  },
  {
    pattern: /(?:card[_\s]?last4|last4|card_last_4)[:\s]*['"]?\d{4}['"]?/gi,
    replacement: '[REDACTED_CARD_LAST4]',
    priority: 2
  },
  {
    pattern: /\*{4}\s*\*{4}\s*\*{4}\s*\d{4}/g,
    replacement: '[REDACTED_CARD_MASKED]',
    priority: 2
  },
  {
    pattern: /(?:expiry|exp|expiration)[:\s]*['"]?\d{2}\/\d{2,4}['"]?/gi,
    replacement: '[REDACTED_CARD_EXPIRY]',
    priority: 2
  },
  {
    pattern: /(?:cvv|cvc|security[_\s]?code)[:\s]*['"]?\d{3,4}['"]?/gi,
    replacement: '[REDACTED_CVV]',
    priority: 2
  },
  {
    pattern: /(?:account[_\s]?number|bank[_\s]?account|acct)[:\s]*['"]?\d{8,17}['"]?/gi,
    replacement: '[REDACTED_ACCOUNT]',
    priority: 2
  },
  {
    pattern: /(?:routing[_\s]?number|routing)[:\s]*['"]?\d{9}['"]?/gi,
    replacement: '[REDACTED_ROUTING]',
    priority: 2
  },
  {
    pattern: /(?:phone|mobile|tel|telephone|cell)[:\s]*['"](\+?\d{1,4}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9})['"]?/gi,
    replacement: (match, p1) => match.replace(p1, '[REDACTED_PHONE]'),
    priority: 2
  },
  {
    pattern: /['"]phone['"]\s*:\s*['"](\+[0-9\-.\s]+)['"]/gi,
    replacement: '"phone": "[REDACTED_PHONE]"',
    priority: 2
  },
  {
    pattern: /\+\d{1,4}[-.\s]\d{1,4}[-.\s]\d{3,4}[-.\s]\d{3,9}/g,
    replacement: '[REDACTED_PHONE]',
    priority: 2
  },
  {
    pattern: /(?:customer[_\s]?id|cust)[:\s]*['"]?[A-Z_]{3,6}[_\-]?\d{5,}['"]?/gi,
    replacement: '[REDACTED_CUSTOMER_ID]',
    priority: 2
  },
  {
    pattern: /(?:transaction[_\s]?id|txn|order[_\s]?id)[:\s]*['"]?[A-Z]{3}[_\-][\w\-]+['"]?/gi,
    replacement: '[REDACTED_TRANSACTION_ID]',
    priority: 2
  },
  {
    pattern: /(?:user[_\s]?id|uid)[:\s]*['"]([a-zA-Z0-9_\-]{4,})['"]?/gi,
    replacement: (match, p1) => match.replace(p1, '[REDACTED_USER_ID]'),
    priority: 2
  },
  {
    pattern: /['"]user_id['"]\s*:\s*['"]([^'"]+)['"]/gi,
    replacement: '"user_id": "[REDACTED_USER_ID]"',
    priority: 2
  },
  {
    pattern: /(?:token|access[_\s]?token|refresh[_\s]?token)[:\s]*['"]?[A-Za-z0-9_\-\.]{25,}['"]?/gi,
    replacement: '[REDACTED_TOKEN]',
    priority: 2
  },
  {
    pattern: /(?:session[_\s]?id|session[_\s]?key|sess)[:\s]*['"]?[\w\-]{16,}['"]?/gi,
    replacement: '[REDACTED_SESSION]',
    priority: 2
  },
  {
    pattern: /(?:smtp[_\s]?pass|smtp[_\s]?password|smtp[_\s]?user)[:\s]*['"]?[^\s'",\]}{]{5,}['"]?/gi,
    replacement: '[REDACTED_SMTP_CREDENTIAL]',
    priority: 2
  },
  {
    pattern: /(?:cardholder|account[_\s]?holder|card[_\s]?name|name[_\s]?on[_\s]?card)[:\s]*['"]?[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}['"]?/gi,
    replacement: '[REDACTED_CARDHOLDER_NAME]',
    priority: 2
  },
  {
    pattern: /(?:task[_\s]?id|job[_\s]?id)[:\s]*['"]?[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}['"]?/gi,
    replacement: '[REDACTED_TASK_ID]',
    priority: 2
  },
  {
    pattern: /(?:key[_\s]?id)[:\s]*['"]?[a-zA-Z0-9_\-]{16,}['"]?/gi,
    replacement: '[REDACTED_KEY_ID]',
    priority: 2
  },
  {
    pattern: /(?:security[_\s]?question|security[_\s]?answer)[:\s]*['"]?[^'"}\],\n]{3,50}['"]?/gi,
    replacement: '[REDACTED_SECURITY_INFO]',
    priority: 2
  },
  {
    pattern: /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
    replacement: '[REDACTED_AADHAAR]',
    priority: 2
  },
  {
    pattern: /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/g,
    replacement: '[REDACTED_PAN]',
    priority: 2
  },
  {
    pattern: /\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?/g,
    replacement: '[REDACTED_TIMESTAMP]',
    priority: 2
  },
  {
    pattern: /\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}:\d{2}/g,
    replacement: '[REDACTED_TIMESTAMP]',
    priority: 2
  },
  {
    pattern: /(?:date[_\s]?of[_\s]?birth|dob|birthdate)[:\s]*['"]?(\d{4}-\d{2}-\d{2})['"]?/gi,
    replacement: (match, p1) => match.replace(p1, '[REDACTED_DOB]'),
    priority: 2
  },
  {
    pattern: /['"]date_of_birth['"]\s*:\s*['"](\d{4}-\d{2}-\d{2})['"]/gi,
    replacement: '"date_of_birth": "[REDACTED_DOB]"',
    priority: 2
  },
  {
    pattern: /(?:date[_\s]?range)[:\s]*['"]?(\d{4}-\d{2}-\d{2}\s+to\s+\d{4}-\d{2}-\d{2})['"]?/gi,
    replacement: (match, p1) => match.replace(p1, '[REDACTED_DATE_RANGE]'),
    priority: 2
  },
  {
    pattern: /\b\d{10,17}\b/g,
    replacement: '[REDACTED_ACCOUNT]',
    priority: 4
  },
  {
    pattern: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    replacement: '[REDACTED_PHONE]',
    priority: 4
  },
  {
    pattern: /\b\d{2}:\d{2}:\d{2}\b/g,
    replacement: '[REDACTED_TIME]',
    priority: 5
  },
  {
    pattern: /[A-Za-z]:\\(?:[^\\/:*?"<>|\r\n]+\\)*[^\\/:*?"<>|\r\n]*/g,
    replacement: '[REDACTED_PATH]',
    priority: 6
  },
  {
    pattern: /\/(?:[a-zA-Z0-9_\-\.]+\/){2,}[a-zA-Z0-9_\-\.]*\.?[a-z]{0,4}/g,
    replacement: '[REDACTED_PATH]',
    priority: 6
  }
];

export const redactSensitiveData = (content) => {
  let redactedContent = content;
  
  const sortedPatterns = redactionPatterns.sort((a, b) => (a.priority || 999) - (b.priority || 999));
  
  sortedPatterns.forEach(({ pattern, replacement }) => {
    redactedContent = redactedContent.replace(pattern, replacement);
  });
  
  return redactedContent;
};

export const getRedactionStats = (original, redacted) => {
  const stats = {};
  
  redactionPatterns.forEach(({ replacement }) => {
    if (typeof replacement === 'string') {
      const count = (redacted.match(new RegExp(replacement.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      if (count > 0) {
        stats[replacement] = count;
      }
    }
  });
  
  return stats;
};
