import { generateHash } from './hashing.js';

export const extractErrors = (logContent) => {
  const errors = [];
  const lines = logContent.split('\n');
  
  const errorPatterns = [
    /ERROR/i,
    /FATAL/i,
    /CRITICAL/i,
    /Exception/i,
    /Traceback/i,
    /at\s+[\w.$]+\(/,
    /^\s*File\s+".*",\s+line\s+\d+/,
    /\w+Error:/,
    /\w+Exception:/,
    /failed/i,
    /cannot/i,
    /unable to/i
  ];
  
  let currentError = [];
  let inErrorBlock = false;
  let errorStartLine = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isErrorLine = errorPatterns.some(pattern => pattern.test(line));
    
    if (isErrorLine && !inErrorBlock) {
      inErrorBlock = true;
      errorStartLine = i;
      currentError = [line];
    } else if (inErrorBlock) {
      const isContextLine = 
        line.trim().startsWith('at ') ||
        line.trim().startsWith('File ') ||
        line.includes('Traceback') ||
        line.includes('caused by') ||
        /^\s+/.test(line) ||
        line.trim().length === 0;
      
      if (isContextLine || errorPatterns.some(pattern => pattern.test(line))) {
        currentError.push(line);
      } else {
        if (currentError.length > 0) {
          const errorContent = currentError.join('\n').trim();
          if (errorContent.length > 20) {
            const errorHash = generateHash(errorContent);
            errors.push({
              hash: errorHash,
              content: errorContent,
              startLine: errorStartLine,
              endLine: i - 1
            });
          }
        }
        currentError = [];
        inErrorBlock = false;
        
        if (errorPatterns.some(pattern => pattern.test(line))) {
          inErrorBlock = true;
          errorStartLine = i;
          currentError = [line];
        }
      }
    }
  }
  
  if (currentError.length > 0) {
    const errorContent = currentError.join('\n').trim();
    if (errorContent.length > 20) {
      const errorHash = generateHash(errorContent);
      errors.push({
        hash: errorHash,
        content: errorContent,
        startLine: errorStartLine,
        endLine: lines.length - 1
      });
    }
  }
  
  return errors;
};

export const findNewErrors = (currentErrors, existingErrors) => {
  const existingHashes = new Set(existingErrors.map(e => e.errorHash));
  return currentErrors.filter(error => !existingHashes.has(error.hash));
};
