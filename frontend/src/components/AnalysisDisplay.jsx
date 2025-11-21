import React from 'react';
import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { getSeverityColor } from '../utils/helpers';

const AnalysisDisplay = ({ analysis, filename, isDuplicate, usedCache, similarity, uploadCount, firstUploadedAt, fileType, patternAnalysis }) => {
  if (!analysis) {
    return (
      <div className="card text-center text-gray-500">
        <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p>No analysis available yet. Upload a log file to get started.</p>
      </div>
    );
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'Critical':
        return <XCircle className="w-6 h-6 text-red-600" />;
      case 'High':
        return <AlertTriangle className="w-6 h-6 text-orange-600" />;
      case 'Medium':
        return <AlertCircle className="w-6 h-6 text-yellow-600" />;
      case 'Low':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      default:
        return <AlertCircle className="w-6 h-6 text-gray-600" />;
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">AI Analysis Result</h2>
        <div className="flex items-center gap-2">
          {isDuplicate && (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium" title={`Uploaded ${uploadCount} times. First upload: ${firstUploadedAt ? new Date(firstUploadedAt).toLocaleDateString() : 'N/A'}`}>
              🔄 Duplicate ({uploadCount}x)
            </span>
          )}
          {usedCache && !isDuplicate && (
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              ⚡ Cached ({similarity}% match)
            </span>
          )}
          {analysis.confidence && (
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              analysis.confidence >= 80 ? 'bg-green-100 text-green-800' :
              analysis.confidence >= 60 ? 'bg-yellow-100 text-yellow-800' :
              'bg-orange-100 text-orange-800'
            }`} title="Analysis confidence score">
              📊 {analysis.confidence}% Confidence
            </span>
          )}
        </div>
      </div>

      {filename && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">File: <span className="font-medium text-gray-900">{filename}</span></p>
            {fileType && (
              <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-800 rounded" title={`Detected with ${fileType.confidence}% confidence`}>
                📁 {fileType.type}
              </span>
            )}
          </div>
          {patternAnalysis && patternAnalysis.patternsFound > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              🔍 Detected {patternAnalysis.patternsFound} error pattern(s) automatically
            </p>
          )}
        </div>
      )}

      <div className="space-y-6">
        {/* Simple Summary */}
        {analysis.summary && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="text-xl">💡</span>
              Simple Summary
            </h3>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
              <p className="text-gray-800 leading-relaxed text-base">
                {analysis.summary}
              </p>
            </div>
          </div>
        )}

        {/* Categories */}
        {analysis.categories && analysis.categories.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span className="text-xl">🏷️</span>
              Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {analysis.categories.map((category, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Issue Type */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${getSeverityColor(analysis.severity)}`}>
              {analysis.severity}
            </div>
            {getSeverityIcon(analysis.severity)}
            <h3 className="text-lg font-semibold text-gray-900">Issue Type</h3>
          </div>
          <p className="text-gray-800 bg-gray-50 p-3 rounded-lg font-medium">
            {analysis.issue_type}
          </p>
        </div>

        {/* Root Cause */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
            Root Cause
          </h3>
          <p className="text-gray-700 bg-red-50 p-4 rounded-lg leading-relaxed">
            {analysis.root_cause}
          </p>
        </div>

        {/* Suggested Fix */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Suggested Fix
          </h3>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {analysis.suggested_fix}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
