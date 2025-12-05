import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import { toast, Toaster } from 'react-hot-toast';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Cpu,
  FileCode,
  Copy,
  Check,
  Terminal,
  X,
  Code2
} from 'lucide-react';

// --- Helper Components ---
const SkeletonRow = () => (
  <tr className="animate-pulse border-b border-base-200/50">
    <td className="py-4"><div className="h-4 w-8 bg-base-300 rounded"></div></td>
    <td className="py-4"><div className="h-4 w-24 bg-base-300 rounded"></div></td>
    <td className="py-4"><div className="h-6 w-20 bg-base-300 rounded-full"></div></td>
    <td className="py-4"><div className="h-4 w-16 bg-base-300 rounded"></div></td>
    <td className="py-4"><div className="h-4 w-16 bg-base-300 rounded"></div></td>
    <td className="py-4"><div className="h-4 w-32 bg-base-300 rounded"></div></td>
    <td className="py-4"><div className="h-8 w-20 bg-base-300 rounded-lg"></div></td>
  </tr>
);

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!problemId) return;
      
      try {
        setLoading(true);
        const response = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
        // Sort by date descending (newest first)
        const sorted = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setSubmissions(sorted);
        setError(null);
      } catch (err) {
        console.error(err);
        setError('Could not load history');
        toast.error('Failed to load submission history.');
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [problemId]);

  // --- Utilities ---
  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
        return { color: 'text-success bg-success/10 border-success/20', icon: <CheckCircle size={16} />, label: 'Accepted' };
      case 'wrong':
        return { color: 'text-error bg-error/10 border-error/20', icon: <XCircle size={16} />, label: 'Wrong Answer' };
      case 'error':
        return { color: 'text-warning bg-warning/10 border-warning/20', icon: <AlertCircle size={16} />, label: 'Runtime Error' };
      default:
        return { color: 'text-info bg-info/10 border-info/20', icon: <Clock size={16} />, label: 'Pending' };
    }
  };

  const formatMemory = (memory) => {
    if (!memory) return <span className="text-base-content/30">-</span>;
    return memory < 1024 ? `${memory} KB` : `${(memory / 1024).toFixed(1)} MB`;
  };

  const formatTime = (ms) => {
    if (ms === undefined || ms === null) return <span className="text-base-content/30">-</span>;
    return <span className={`${ms > 1000 ? 'text-warning' : 'text-success'}`}>{ms} ms</span>;
  };

  const handleCopyCode = async () => {
    if (!selectedSubmission?.code) return;

    try {
      await navigator.clipboard.writeText(selectedSubmission.code);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
      toast.error('Failed to copy code');
    }
  };

  // --- Render ---
  if (error) {
    return (
      <div className="alert alert-error shadow-sm rounded-xl max-w-2xl mx-auto mt-4">
        <AlertCircle />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <Toaster position="bottom-right" />
      
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Submission History
        </h2>
        {!loading && submissions.length > 0 && (
          <span className="text-xs font-medium bg-base-200 px-3 py-1 rounded-full text-base-content/60">
            {submissions.length} attempts
          </span>
        )}
      </div>

      {/* Table Content */}
      <div className="bg-base-100 border border-base-300 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr className="bg-base-200/50 text-xs uppercase font-semibold text-base-content/60">
                <th className="w-16 pl-6">Status</th>
                <th>Language</th>
                <th>Runtime</th>
                <th>Memory</th>
                <th className="hidden sm:table-cell">Date</th>
                <th className="text-right pr-6">Code</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="h-48 text-center text-base-content/50">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-base-200 flex items-center justify-center">
                        <Terminal className="w-6 h-6 opacity-50" />
                      </div>
                      <p>No submissions yet. Solve the problem to see history!</p>
                    </div>
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => {
                  const status = getStatusConfig(sub.status);
                  return (
                    <tr key={sub._id} className="hover:bg-base-200/50 transition-colors border-b border-base-200/50 last:border-0">
                      <td className="pl-6 py-4">
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${status.color}`}>
                          {status.icon}
                          <span className="hidden md:inline">{status.label}</span>
                        </div>
                      </td>
                      <td className="font-mono text-sm font-semibold text-base-content/80">
                        {sub.language === 'c++' ? 'C++' : sub.language === 'python' ? 'Python' : 'JavaScript'}
                      </td>
                      <td className="font-mono text-sm">{formatTime(sub.runtime)}</td>
                      <td className="font-mono text-sm text-base-content/70">{formatMemory(sub.memory)}</td>
                      <td className="hidden sm:table-cell text-xs text-base-content/50">
                        <div className="flex flex-col">
                          <span>{new Date(sub.createdAt).toLocaleDateString()}</span>
                          <span className="text-[10px]">{new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </td>
                      <td className="text-right pr-6">
                        <button
                          onClick={() => setSelectedSubmission(sub)}
                          className="btn btn-sm btn-ghost btn-square hover:bg-primary/10 hover:text-primary transition-colors"
                          title="View Code"
                        >
                          <Code2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* IDE Style Modal */}
      {selectedSubmission && (
        <dialog className="modal modal-open backdrop-blur-sm bg-black/20">
          <div className="modal-box w-11/12 max-w-5xl p-0 rounded-xl overflow-hidden border border-base-300 shadow-2xl">

            {/* Modal Header (IDE Toolbar) */}
            <div className="bg-base-300 px-4 py-3 flex items-center justify-between border-b border-base-content/10">
              <div className="flex items-center gap-4">
                {/* Window Controls */}
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-error/80 hover:bg-error cursor-pointer" onClick={() => setSelectedSubmission(null)}></div>
                  <div className="w-3 h-3 rounded-full bg-warning/80"></div>
                  <div className="w-3 h-3 rounded-full bg-success/80"></div>
                </div>

                {/* File Name info */}
                <div className="flex items-center gap-2 ml-4 px-3 py-1 bg-base-100/50 rounded text-xs font-mono text-base-content/70">
                  <FileCode size={14} />
                  solution.{selectedSubmission.language === 'c++' ? 'cpp' : selectedSubmission.language === 'python' ? 'py' : 'js'}
                </div>
              </div>

              {/* Stats in Header */}
              <div className="hidden md:flex items-center gap-4 text-xs">
                {(() => {
                  const s = getStatusConfig(selectedSubmission.status);
                  return (
                    <span className={`flex items-center gap-1.5 font-bold ${s.color.split(' ')[0]}`}>
                      {s.icon} {s.label}
                    </span>
                  )
                })()}
                <div className="w-px h-4 bg-base-content/20"></div>
                <span className="flex items-center gap-1.5 text-base-content/70">
                  <Clock size={14} /> {selectedSubmission.runtime} ms
                </span>
                <span className="flex items-center gap-1.5 text-base-content/70">
                  <Cpu size={14} /> {formatMemory(selectedSubmission.memory)}
                </span>
              </div>

              <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setSelectedSubmission(null)}>
                <X size={20} />
              </button>
            </div>

            {/* Code View Area */}
            <div className="relative bg-[#1e1e1e] text-[#d4d4d4] p-0 overflow-hidden">
              {selectedSubmission.errorMessage && (
                <div className="bg-error/10 border-b border-error/20 p-4 flex items-start gap-3 text-error text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <pre className="whitespace-pre-wrap font-mono text-xs">{selectedSubmission.errorMessage}</pre>
                </div>
              )}

              <div className="relative group">
                {/* 
                    FIXED HERE: 
                    1. Added z-20 to ensure it sits above scrollbars/content
                    2. Changed opacity logic: 'opacity-100' (visible) by default, 
                       but on desktop ('md:') it becomes 'opacity-0' until hover.
                */}
                <button
                  onClick={handleCopyCode}
                  className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-base-100/10 hover:bg-base-100/20 text-white transition-all duration-200 backdrop-blur-md border border-white/10 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  title="Copy Code"
                >
                  {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                </button>

                <pre className="p-6 overflow-auto max-h-[60vh] text-sm font-mono leading-relaxed tab-4">
                  <code>{selectedSubmission.code}</code>
                </pre>
              </div>
            </div>

            {/* Footer (Mobile Only Stats) */}
            <div className="md:hidden bg-base-200 px-4 py-2 flex justify-between text-xs border-t border-base-300">
              <span className="font-bold">{selectedSubmission.status}</span>
              <span>{selectedSubmission.runtime}ms</span>
            </div>
          </div>

          <div className="modal-backdrop" onClick={() => setSelectedSubmission(null)}></div>
        </dialog>
      )}
    </div>
  );
};

export default SubmissionHistory;