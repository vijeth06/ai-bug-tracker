import Log from '../models/Log.js';
import { redactSensitiveData, getRedactionStats } from '../utils/redaction.js';
import { generateHash, normalizeContent } from '../utils/hashing.js';
import { findSimilarLog } from '../utils/similarity.js';
import { analyzeLog } from '../services/aiService.js';
import { detectFileType, getFileTypeContext } from '../utils/fileTypeDetector.js';
import { analyzeErrorPatterns, calculateAnalysisConfidence } from '../utils/errorPatterns.js';
import fs from 'fs/promises';

export const uploadLog = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const fileContent = await fs.readFile(req.file.path, 'utf-8');
    const normalizedContent = normalizeContent(fileContent);
    
    const fileHash = generateHash(normalizedContent);
    
    const existingLog = await Log.findOne({ fileHash });
    
    if (existingLog) {
      await fs.unlink(req.file.path);
      
      existingLog.uploadCount += 1;
      existingLog.lastUpdated = new Date();
      await existingLog.save();
      
      return res.status(200).json({
        success: true,
        isDuplicate: true,
        message: `Duplicate file detected! This log was already uploaded ${existingLog.uploadCount} time(s). First upload: ${existingLog.firstUploadedAt.toLocaleDateString()}`,
        log: existingLog,
        uploadCount: existingLog.uploadCount,
        firstUploadedAt: existingLog.firstUploadedAt
      });
    }
    
    const redactedContent = redactSensitiveData(normalizedContent);
    const redactionStats = getRedactionStats(normalizedContent, redactedContent);
    
    const fileTypeDetection = detectFileType(normalizedContent);
    const fileTypeContext = getFileTypeContext(fileTypeDetection.type);
    
    const patternAnalysis = analyzeErrorPatterns(normalizedContent);
    
    const recentLogs = await Log.find({ status: 'Analyzed' })
      .sort({ uploadedAt: -1 })
      .limit(10);
    
    const similarLog = findSimilarLog(redactedContent, recentLogs);
    
    let analysis;
    let usedCache = false;
    
    if (similarLog && similarLog.similarity >= 85) {
      analysis = similarLog.log.analysis;
      usedCache = true;
      console.log(`✅ Using cached analysis (${similarLog.similarity}% similar)`);
    } else {
      console.log('🤖 Analyzing log with Groq AI...');
      console.log(`📁 Detected file type: ${fileTypeDetection.type} (${fileTypeDetection.confidence}% confidence)`);
      console.log(`🔍 Found ${patternAnalysis.detectedPatterns.length} error pattern(s)`);
      
      const aiResult = await analyzeLog(redactedContent, fileTypeContext, patternAnalysis);
      analysis = aiResult.analysis;
    }
    
    const confidence = calculateAnalysisConfidence(normalizedContent, analysis, patternAnalysis);
    analysis.confidence = confidence;
    
    const newLog = new Log({
      filename: req.file.originalname,
      originalContent: normalizedContent,
      redactedContent: redactedContent,
      fileHash: fileHash,
      fileSize: req.file.size,
      analysis: analysis,
      status: 'Analyzed',
      fileType: fileTypeDetection.type,
      isDuplicate: false,
      uploadCount: 1,
      firstUploadedAt: new Date(),
      lastUpdated: new Date()
    });
    
    await newLog.save();
    
    await fs.unlink(req.file.path);
    
    res.status(201).json({
      success: true,
      message: 'Log uploaded and analyzed successfully',
      log: newLog,
      usedCache,
      redactionStats,
      similarity: similarLog ? similarLog.similarity : null,
      fileType: fileTypeDetection,
      patternAnalysis: {
        patternsFound: patternAnalysis.detectedPatterns.length,
        suggestedCategories: patternAnalysis.categorySuggestions,
        confidence: patternAnalysis.confidence
      }
    });
    
  } catch (error) {
    console.error('Upload error:', error);
    
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Error processing log file',
      error: error.message
    });
  }
};

export const getAllLogs = async (req, res) => {
  try {
    const logs = await Log.find()
      .sort({ uploadedAt: -1 })
      .select('-originalContent -redactedContent');
    
    res.status(200).json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching logs',
      error: error.message
    });
  }
};

export const getLogById = async (req, res) => {
  try {
    const log = await Log.findById(req.params.id);
    
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log not found'
      });
    }
    
    res.status(200).json({
      success: true,
      log
    });
  } catch (error) {
    console.error('Error fetching log:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching log',
      error: error.message
    });
  }
};

export const deleteLog = async (req, res) => {
  try {
    const log = await Log.findByIdAndDelete(req.params.id);
    
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Log deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting log:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting log',
      error: error.message
    });
  }
};

export const getStats = async (req, res) => {
  try {
    const totalLogs = await Log.countDocuments();
    const analyzedLogs = await Log.countDocuments({ status: 'Analyzed' });
    
    const severityCounts = await Log.aggregate([
      { $match: { status: 'Analyzed' } },
      { $group: { _id: '$analysis.severity', count: { $sum: 1 } } }
    ]);
    
    const recentLogs = await Log.find()
      .sort({ uploadedAt: -1 })
      .limit(5)
      .select('filename uploadedAt analysis.severity status');
    
    res.status(200).json({
      success: true,
      stats: {
        total: totalLogs,
        analyzed: analyzedLogs,
        severityBreakdown: severityCounts,
        recentLogs
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};
