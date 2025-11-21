import React, { useState } from 'react';
import { Upload, File, AlertCircle, CheckCircle } from 'lucide-react';
import { uploadLog } from '../services/api';
import { validateFile, formatFileSize } from '../utils/helpers';
import toast from 'react-hot-toast';

const FileUpload = ({ onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file) => {
    const validation = validateFile(file);
    
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    
    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    setUploading(true);
    const loadingToast = toast.loading('Uploading and analyzing log...');

    try {
      const result = await uploadLog(selectedFile);
      
      toast.dismiss(loadingToast);
      
      if (result.isDuplicate) {
        const uploadDate = new Date(result.firstUploadedAt).toLocaleDateString();
        toast((t) => (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚠️</span>
              <span className="font-bold">Duplicate File Detected!</span>
            </div>
            <p className="text-sm">
              This log was already uploaded on <strong>{uploadDate}</strong> 
              <br/>
              Upload count: <strong>{result.uploadCount} times</strong>
            </p>
            <p className="text-xs text-gray-600">Showing existing analysis below.</p>
          </div>
        ), {
          duration: 6000,
          style: {
            background: '#fef3c7',
            color: '#92400e',
            maxWidth: '400px'
          }
        });
      } else if (result.usedCache) {
        toast.success(`Analysis complete! (${result.similarity}% similar to cached log)`, {
          icon: '⚡',
          duration: 4000
        });
      } else {
        const confidence = result.log.analysis?.confidence || 75;
        const fileTypeInfo = result.fileType ? ` - ${result.fileType.type} detected` : '';
        toast.success(`Log analyzed successfully! (${confidence}% confidence${fileTypeInfo})`, {
          icon: '✅',
          duration: 5000
        });
      }
      
      setSelectedFile(null);
      if (onUploadSuccess) {
        onUploadSuccess(result.log, result);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage = error.response?.data?.message || 'Failed to upload file';
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <Upload className="w-6 h-6 text-primary-600" />
        Upload Log File
      </h2>

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="fileInput"
          className="hidden"
          accept=".log,.txt,.json"
          onChange={handleFileChange}
          disabled={uploading}
        />

        {!selectedFile ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <Upload className="w-16 h-16 text-gray-400" />
            </div>
            <div>
              <label
                htmlFor="fileInput"
                className="cursor-pointer text-primary-600 hover:text-primary-700 font-medium"
              >
                Choose a file
              </label>
              <span className="text-gray-600"> or drag and drop</span>
            </div>
            <p className="text-sm text-gray-500">
              .log, .txt, .json files only (Max 5MB)
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3">
              <File className="w-8 h-8 text-primary-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <button
              onClick={() => setSelectedFile(null)}
              className="text-sm text-gray-600 hover:text-gray-800"
              disabled={uploading}
            >
              Remove file
            </button>
          </div>
        )}
      </div>

      {selectedFile && (
        <div className="mt-4 flex gap-3">
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Analyzing...' : 'Upload & Analyze'}
          </button>
          <button
            onClick={() => setSelectedFile(null)}
            disabled={uploading}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      )}

      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex gap-2">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Smart Features:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>Automatic duplicate detection (SHA-256 hashing)</li>
              <li>Smart caching for similar logs (80-90% match)</li>
              <li>Sensitive data redaction (IPs, paths, emails, etc.)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
