import React, { useState, useEffect } from 'react';
import { X, FileText } from 'lucide-react';
import { formatDate, formatFileSize } from '../utils/helpers';
import { getLogById } from '../services/api';

const LogViewer = ({ log, onClose }) => {
  const [showOriginal, setShowOriginal] = useState(false);
  const [fullLog, setFullLog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFullLog = async () => {
      try {
        setLoading(true);
        const response = await getLogById(log._id);
        setFullLog(response.log);
      } catch (error) {
        console.error('Error fetching log details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (log) {
      fetchFullLog();
    }
  }, [log]);

  if (!log) return null;

  const contentToShow = showOriginal 
    ? (fullLog?.originalContent || 'Loading...') 
    : (fullLog?.redactedContent || 'Loading...');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-primary-600" />
            <div>
              <h3 className="text-xl font-bold text-gray-900">{log.filename}</h3>
              <p className="text-sm text-gray-500">
                {formatDate(log.uploadedAt)} • {formatFileSize(log.fileSize)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between">
                <h4 className="font-semibold text-gray-900">Log Content</h4>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Show:</span>
                  <button
                    onClick={() => setShowOriginal(false)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      !showOriginal
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Redacted
                  </button>
                  <button
                    onClick={() => setShowOriginal(true)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      showOriginal
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Original
                  </button>
                </div>
              </div>

              <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto font-mono text-sm max-h-96">
                <pre className="whitespace-pre-wrap break-words">{contentToShow || 'No content available'}</pre>
              </div>

              {!showOriginal && (
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    ⚠️ Sensitive data has been redacted for security. Toggle to "Original" to view the unredacted content.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="btn-primary w-full"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogViewer;
