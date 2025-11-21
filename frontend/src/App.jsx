import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { Bug } from 'lucide-react';
import FileUpload from './components/FileUpload';
import AnalysisDisplay from './components/AnalysisDisplay';
import LogHistory from './components/LogHistory';
import LogViewer from './components/LogViewer';

function App() {
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleUploadSuccess = (log, responseData) => {
    setCurrentAnalysis({
      analysis: log.analysis,
      filename: log.filename,
      isDuplicate: responseData.isDuplicate || false,
      uploadCount: responseData.uploadCount,
      firstUploadedAt: responseData.firstUploadedAt,
      usedCache: responseData.usedCache || false,
      fileType: responseData.fileType,
      patternAnalysis: responseData.patternAnalysis
    });
    setRefreshTrigger(prev => prev + 1);
  };

  const handleLogSelect = (log) => {
    setSelectedLog(log);
    setCurrentAnalysis({
      analysis: log.analysis,
      filename: log.filename,
      isDuplicate: log.isDuplicate || false,
      uploadCount: log.uploadCount,
      firstUploadedAt: log.firstUploadedAt,
      fileType: log.fileType,
      usedCache: false
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <Bug className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  AI Bug Tracker
                </h1>
                <p className="text-sm text-gray-600">Smart Debug Assistant</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Banner */}
        <div className="mb-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg p-6 text-white shadow-lg">
          <h2 className="text-xl font-bold mb-2">Welcome to AI Bug Tracker! 🚀</h2>
          <p className="text-primary-50 mb-3">
            Upload your error logs and get instant AI-powered analysis with smart duplicate detection and caching.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔒</span>
              <span>Automatic data redaction</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              <span>Smart caching system</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              <span>Groq AI powered analysis</span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upload Section */}
          <div>
            <FileUpload onUploadSuccess={handleUploadSuccess} />
          </div>

          {/* Analysis Section */}
          <div>
            <AnalysisDisplay
              analysis={currentAnalysis?.analysis}
              filename={currentAnalysis?.filename}
              isDuplicate={currentAnalysis?.isDuplicate}
              usedCache={currentAnalysis?.usedCache}
              similarity={currentAnalysis?.similarity}
              uploadCount={currentAnalysis?.uploadCount}
              firstUploadedAt={currentAnalysis?.firstUploadedAt}
              fileType={currentAnalysis?.fileType}
              patternAnalysis={currentAnalysis?.patternAnalysis}
            />
          </div>
        </div>

        {/* History Section */}
        <div>
          <LogHistory 
            onLogSelect={handleLogSelect}
            refreshTrigger={refreshTrigger}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-600 text-sm">
            <p>Built with React, Node.js, MongoDB & Groq AI</p>
            <p className="mt-1">© 2025 AI Bug Tracker. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Log Viewer Modal */}
      {selectedLog && (
        <LogViewer
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}

export default App;
