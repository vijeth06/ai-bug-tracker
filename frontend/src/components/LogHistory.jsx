import React, { useState, useEffect } from 'react';
import { Trash2, Eye, Clock, FileText, TrendingUp } from 'lucide-react';
import { getAllLogs, deleteLog } from '../services/api';
import { formatDate, formatFileSize, getSeverityColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const LogHistory = ({ onLogSelect, refreshTrigger }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    analyzed: 0
  });

  useEffect(() => {
    fetchLogs();
  }, [refreshTrigger]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await getAllLogs();
      setLogs(response.logs);
      
      // Calculate stats
      const analyzed = response.logs.filter(log => log.status === 'Analyzed').length;
      const duplicates = response.logs.filter(log => log.isDuplicate || log.uploadCount > 1).length;
      
      setStats({
        total: response.logs.length,
        analyzed,
        duplicates
      });
    } catch (error) {
      toast.error('Failed to fetch logs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, filename) => {
    if (!window.confirm(`Are you sure you want to delete "${filename}"?`)) {
      return;
    }

    try {
      await deleteLog(id);
      toast.success('Log deleted successfully');
      fetchLogs();
    } catch (error) {
      toast.error('Failed to delete log');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Clock className="w-6 h-6 text-primary-600" />
          Upload History
        </h2>
        <button
          onClick={fetchLogs}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-blue-600 font-medium">Total Logs</p>
          </div>
          <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <p className="text-sm text-green-600 font-medium">Analyzed</p>
          </div>
          <p className="text-2xl font-bold text-green-900">{stats.analyzed}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-4 h-4 text-purple-600" />
            <p className="text-sm text-purple-600 font-medium">Duplicates</p>
          </div>
          <p className="text-2xl font-bold text-purple-900">{stats.duplicates || 0}</p>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-16 h-16 mx-auto mb-3 text-gray-300" />
          <p>No logs uploaded yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-3 font-semibold text-gray-700">Filename</th>
                <th className="pb-3 font-semibold text-gray-700">Type</th>
                <th className="pb-3 font-semibold text-gray-700">Uploaded</th>
                <th className="pb-3 font-semibold text-gray-700">Size</th>
                <th className="pb-3 font-semibold text-gray-700">Severity</th>
                <th className="pb-3 font-semibold text-gray-700">Confidence</th>
                <th className="pb-3 font-semibold text-gray-700">Status</th>
                <th className="pb-3 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-900 truncate max-w-xs">
                        {log.filename}
                      </span>
                      {(log.isDuplicate || log.uploadCount > 1) && (
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium" title={`Uploaded ${log.uploadCount} times`}>
                          🔄 {log.uploadCount}x
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3">
                    {log.fileType && log.fileType !== 'Unknown' ? (
                      <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded" title={log.fileType}>
                        {log.fileType.length > 15 ? log.fileType.substring(0, 12) + '...' : log.fileType}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    {formatDate(log.uploadedAt)}
                  </td>
                  <td className="py-3 text-sm text-gray-600">
                    {formatFileSize(log.fileSize)}
                  </td>
                  <td className="py-3">
                    {log.analysis?.severity && (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(log.analysis.severity)}`}>
                        {log.analysis.severity}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    {log.analysis?.confidence ? (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        log.analysis.confidence >= 80 ? 'bg-green-100 text-green-800' :
                        log.analysis.confidence >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-orange-100 text-orange-800'
                      }`} title="Analysis confidence">
                        {log.analysis.confidence}%
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Analyzed' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onLogSelect(log)}
                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(log._id, log.filename)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default LogHistory;
