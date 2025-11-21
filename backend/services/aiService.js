import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const analyzeLog = async (logContent, fileTypeContext = '', patternAnalysis = null) => {
  try {
    let contextualInfo = '';
    
    if (fileTypeContext) {
      contextualInfo += `\nFile Type: ${fileTypeContext}`;
    }
    
    if (patternAnalysis && patternAnalysis.detectedPatterns.length > 0) {
      contextualInfo += `\n\nPre-detected Error Patterns:`;
      patternAnalysis.detectedPatterns.forEach(pattern => {
        contextualInfo += `\n- ${pattern.description} (${pattern.occurrences} occurrence(s), severity: ${pattern.severity})`;
      });
    }
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert software debugger specializing in log analysis across multiple platforms and technologies. Analyze error logs with deep understanding of common failure patterns, root causes, and best practices for resolution. Provide structured, actionable insights in JSON format.'
        },
        {
          role: 'user',
          content: `Analyze ALL errors in the following log file comprehensively. Provide accurate, context-aware analysis based on the file type and detected patterns.${contextualInfo}

Log Content:
${logContent}

Provide your analysis in the following JSON format (respond ONLY with valid JSON, no additional text):
{
  "issue_type": "Brief name summarizing the primary error(s) found",
  "root_cause": "Detailed explanation of what caused these error(s). If multiple errors exist, explain each one and any relationships between them.",
  "suggested_fix": "Step-by-step solution to fix ALL issues as a single string with numbered steps",
  "severity": "Low|Medium|High|Critical",
  "categories": ["tag1", "tag2", "tag3"],
  "summary": "A simple, human-friendly explanation in 2-3 sentences describing what happened across all errors, what caused them, and what the impact was. Use plain language, avoid technical jargon."
}

CRITICAL Rules:
- Analyze ALL errors in the log file, not just the first one
- Consider the file type context and pre-detected patterns to improve accuracy
- If multiple errors exist, summarize them comprehensively and identify relationships
- issue_type: Keep it concise (e.g., "Multiple Database Errors", "NullPointerException and Connection Timeout") - MUST be a string
- root_cause: Explain WHY these errors occurred, covering all distinct errors found. Reference file type if relevant - MUST be a string
- suggested_fix: Provide actionable steps to resolve ALL issues as a SINGLE STRING with numbered steps (e.g., "1. Fix database connection. 2. Handle null references. 3. Update configuration.") Include platform-specific solutions when applicable - MUST be a string, NOT an array
- severity: Choose the HIGHEST severity among all errors: Low, Medium, High, or Critical - MUST be a string
- categories: Array of 2-5 descriptive tags classifying ALL errors found (e.g., ["backend", "database", "timeout"], ["frontend", "null-error", "crash"]). Choose from: backend, frontend, database, network, security, performance, crash, null-error, memory, api, authentication, configuration, dependency, or similar relevant tags - MUST be an array of strings
- summary: A simple explanation for non-technical users covering ALL errors in 2-3 sentences (e.g., "The application encountered multiple issues including database timeouts and authentication failures. These happened because the database server was overloaded and some user credentials were invalid. As a result, users experienced login problems and data access failures.") - MUST be a string`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 1024,
      response_format: { type: 'json_object' }
    });

    const analysisText = chatCompletion.choices[0]?.message?.content?.trim();
    
    if (!analysisText) {
      throw new Error('No response from Groq API');
    }

    const analysis = JSON.parse(analysisText);

    if (!analysis.issue_type || !analysis.root_cause || !analysis.suggested_fix || !analysis.severity) {
      throw new Error('Invalid response structure from Groq');
    }

    if (Array.isArray(analysis.suggested_fix)) {
      analysis.suggested_fix = analysis.suggested_fix.map((step, i) => `${i + 1}. ${step}`).join(' ');
    }
    if (Array.isArray(analysis.root_cause)) {
      analysis.root_cause = analysis.root_cause.join(' ');
    }
    if (Array.isArray(analysis.issue_type)) {
      analysis.issue_type = analysis.issue_type.join(' ');
    }

    if (!analysis.categories || !Array.isArray(analysis.categories)) {
      analysis.categories = [];
    }

    const validSeverities = ['Low', 'Medium', 'High', 'Critical'];
    if (!validSeverities.includes(analysis.severity)) {
      analysis.severity = 'Medium';
    }

    return {
      success: true,
      analysis
    };

  } catch (error) {
    console.error('Groq API Error:', error.message);
    
    return {
      success: false,
      error: error.message,
      analysis: {
        issue_type: 'Analysis Failed',
        root_cause: `Unable to analyze log: ${error.message}`,
        suggested_fix: 'Please try again or check your Groq API key configuration.',
        severity: 'Medium',
        categories: [],
        summary: 'The system was unable to analyze this log file. Please try uploading it again or check your configuration.'
      }
    };
  }
};

export const testOpenAIConnection = async () => {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Hello' }],
      model: 'llama-3.3-70b-versatile',
      max_tokens: 10
    });
    return chatCompletion.choices[0]?.message?.content?.length > 0;
  } catch (error) {
    console.error('Groq connection test failed:', error.message);
    return false;
  }
};
