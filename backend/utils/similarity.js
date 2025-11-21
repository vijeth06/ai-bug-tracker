import { compareTwoStrings } from 'string-similarity';

export const calculateSimilarity = (str1, str2) => {
  return compareTwoStrings(str1, str2);
};

export const findSimilarLog = (content, recentLogs, threshold = 0.85) => {
  for (const log of recentLogs) {
    const similarity = calculateSimilarity(content, log.redactedContent);
    
    if (similarity >= threshold) {
      return {
        log,
        similarity: (similarity * 100).toFixed(2)
      };
    }
  }
  
  return null;
};

export const isSimilarEnoughForCache = (newContent, cachedContent, minSimilarity = 80) => {
  const similarity = calculateSimilarity(newContent, cachedContent);
  return (similarity * 100) >= minSimilarity;
};
