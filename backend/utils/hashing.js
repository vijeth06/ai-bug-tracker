import crypto from 'crypto';

export const generateHash = (content) => {
  return crypto
    .createHash('sha256')
    .update(content.trim())
    .digest('hex');
};

export const normalizeContent = (content) => {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/\s+$/gm, '')
    .trim();
};
