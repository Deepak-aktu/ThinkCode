import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axiosClient from '../utils/axiosClient';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from "./Footer";
import { IoTimerOutline, IoCheckmarkCircleOutline, IoCloseCircleOutline, IoWarningOutline, IoInformationCircleOutline, IoBugOutline, IoRefresh } from 'react-icons/io5';
import { FaSortAlphaDown, FaSortAlphaUp, FaSortNumericDown, FaSortNumericUp, FaSort } from 'react-icons/fa';

// Helper function to get status badge styles and icon
const getStatusDisplay = (status) => {
  let badgeClass = 'badge-ghost';
  let icon = <IoInformationCircleOutline />;

  switch (status) {
    case 'Accepted':
      badgeClass = 'badge-success';
      icon = <IoCheckmarkCircleOutline />;
      break;
    case 'Wrong Answer':
    case 'Runtime Error':
      badgeClass = 'badge-error';
      icon = <IoCloseCircleOutline />;
      break;
    case 'Time Limit Exceeded':
    case 'Memory Limit Exceeded':
      badgeClass = 'badge-warning';
      icon = <IoTimerOutline />;
      break;
    case 'Compilation Error':
      badgeClass = 'badge-info';
      icon = <IoBugOutline />;
      break;
    case 'Pending':
      badgeClass = 'badge-primary';
      icon = <IoRefresh className="animate-spin" />;
      break;
    default:
      badgeClass = 'badge-ghost';
      icon = <IoInformationCircleOutline />;
  }
  return (
    <span className={`badge ${badgeClass} badge-lg font-semibold gap-1`}>
      {icon}
      {status}
    </span>
  );
};

// Helper function to safely parse runtime and memory
const parseRuntime = (runtime) => {
  if (!runtime || runtime === 'N/A' || runtime === 'null' || runtime === 'undefined') return 0;
  const num = parseFloat(runtime.toString().replace(/[^\d.-]/g, ''));
  return isNaN(num) ? 0 : num;
};

const parseMemory = (memory) => {
  if (!memory || memory === 'N/A' || memory === 'null' || memory === 'undefined') return 0;
  const num = parseFloat(memory.toString().replace(/[^\d.-]/g, ''));
  return isNaN(num) ? 0 : num;
};

// Helper function to parse date string from backend for sorting
const parseDateForSorting = (dateString) => {
  if (!dateString || dateString === 'Unknown') return new Date(0);
  
  try {
    const parts = dateString.split(', ');
    if (parts.length !== 2) return new Date(dateString);
    
    const datePart = parts[0];
    const timePart = parts[1];
    
    const [day, month, year] = datePart.split('/');
    const date = new Date(`${year}-${month}-${day} ${timePart}`);
    
    return isNaN(date.getTime()) ? new Date(0) : date;
  } catch (error) {
    console.warn('Date parsing error, using fallback:', error);
    return new Date(dateString) || new Date(0);
  }
};

const MySubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterLanguage, setFilterLanguage] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const submissionsPerPage = 10;

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosClient.get('/problem/my-submissions');

      if (response.data && response.data.success) {
        const submissionsData = response.data.data || [];
        
        const processedSubmissions = submissionsData.map(sub => ({
          ...sub,
          _id: sub._id || `temp-${Math.random().toString(36).substr(2, 9)}`,
          problemId: sub.problemId || 'unknown',
          problemTitle: sub.problemTitle || 'Unknown Problem',
          status: sub.status || 'Pending',
          language: sub.language || 'Unknown',
          runtime: sub.runtime || 'N/A',
          memory: sub.memory || 'N/A',
          date: sub.date || 'Unknown',
          sortableDate: parseDateForSorting(sub.date)
        }));
        
        setSubmissions(processedSubmissions);
      } else {
        const errorMsg = response.data?.message || "Failed to fetch submissions";
        setError(errorMsg);
        setSubmissions([]);
      }
    } catch (err) {
      console.error("Error fetching submissions:", err);
      
      if (err.response) {
        if (err.response.status === 401) {
          setError("Please log in to view your submissions.");
        } else if (err.response.status === 404) {
          setError("Submissions not found. You may not have any submissions yet.");
        } else {
          setError(err.response.data?.message || `Server error: ${err.response.status}`);
        }
      } else if (err.request) {
        setError("Network error: Unable to connect to server. Please check your connection.");
      } else if (err.code === 'ECONNABORTED') {
        setError("Request timeout: Please try again.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  // Extract unique languages and statuses for filters
  const uniqueLanguages = useMemo(() => {
    const langs = new Set();
    submissions.forEach(sub => {
      if (sub.language && sub.language !== 'Unknown') {
        langs.add(sub.language);
      }
    });
    return ['All', ...Array.from(langs).sort()];
  }, [submissions]);

  const uniqueStatuses = useMemo(() => {
    const statuses = new Set();
    submissions.forEach(sub => {
      if (sub.status && sub.status !== 'Unknown') {
        statuses.add(sub.status);
      }
    });
    return ['All', ...Array.from(statuses).sort()];
  }, [submissions]);

  // Filtered and Sorted Submissions
  const filteredAndSortedSubmissions = useMemo(() => {
    let result = [...submissions];

    if (filterStatus !== 'All') {
      result = result.filter(sub => sub.status === filterStatus);
    }

    if (filterLanguage !== 'All') {
      result = result.filter(sub => sub.language === filterLanguage);
    }

    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = a.sortableDate.getTime() - b.sortableDate.getTime();
          break;
        case 'problemTitle':
          comparison = (a.problemTitle || '').localeCompare(b.problemTitle || '');
          break;
        case 'status':
          comparison = (a.status || '').localeCompare(b.status || '');
          break;
        case 'runtime':
          comparison = parseRuntime(a.runtime) - parseRuntime(b.runtime);
          break;
        case 'memory':
          comparison = parseMemory(a.memory) - parseMemory(b.memory);
          break;
        default:
          comparison = 0;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [submissions, filterStatus, filterLanguage, sortBy, sortOrder]);

  // Pagination Logic
  const indexOfLastSubmission = currentPage * submissionsPerPage;
  const indexOfFirstSubmission = indexOfLastSubmission - submissionsPerPage;
  const currentSubmissions = filteredAndSortedSubmissions.slice(indexOfFirstSubmission, indexOfLastSubmission);
  const totalPages = Math.ceil(filteredAndSortedSubmissions.length / submissionsPerPage);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterLanguage, sortBy, sortOrder]);

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (column) => {
    if (sortBy === column) {
      return sortOrder === 'asc' ? <FaSortAlphaUp className="ml-1" /> : <FaSortAlphaDown className="ml-1" />;
    }
    return <FaSort className="ml-1 text-base-content/50" />;
  };

  // Format display values for runtime and memory
  const formatRuntime = (runtime) => {
    const parsed = parseRuntime(runtime);
    return parsed === 0 ? 'N/A' : `${parsed.toFixed(2)} ms`;
  };

  const formatMemory = (memory) => {
    const parsed = parseMemory(memory);
    return parsed === 0 ? 'N/A' : `${parsed.toFixed(2)} MB`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-base-100 dark:bg-base-900">
        <Navbar />
        <div className="grow flex justify-center items-center">
          <div className="text-center p-8 bg-base-200 dark:bg-base-800 rounded-lg shadow-xl">
            <span className="loading loading-spinner loading-lg text-primary"></span>
            <p className="mt-4 text-lg font-medium text-base-content">Loading your coding journey...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-base-100 dark:bg-base-900">
        <Navbar />
        <div className="grow flex flex-col justify-center items-center p-4">
          <div className="bg-error/10 border border-error/20 rounded-xl p-8 max-w-lg text-center shadow-lg">
            <IoWarningOutline className="text-6xl mx-auto mb-4 text-error" />
            <h2 className="text-2xl font-bold mb-4 text-base-content">Error Loading Submissions</h2>
            <p className="text-lg mb-6 text-base-content">{error}</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={fetchSubmissions}
                className="btn btn-primary btn-outline"
              >
                <IoRefresh className="mr-2" /> Try Again
              </button>
              <Link to="/problems" className="btn btn-ghost">
                Browse Problems
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-base-100 dark:bg-base-900">
      <Navbar />
     <div className="grow w-full max-w-6xl mx-auto px-4 md:px-8 py-6">

        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
          <h1 className="text-3xl md:text-4xl font-extrabold text-base-content leading-tight">
            My Submissions <span className="text-primary">({filteredAndSortedSubmissions.length})</span>
          </h1>
          <Link to="/problems" className="btn btn-primary btn-lg min-w-[180px]">
            Solve More Problems
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6 p-4 bg-base-200 dark:bg-base-800 rounded-xl shadow-md">
          {/* Status Filter */}
          <div className="form-control w-full sm:w-auto">
            <label htmlFor="statusFilter" className="label text-sm text-base-content/70">Filter by Status:</label>
            <select
              id="statusFilter"
              className="select select-bordered w-full max-w-xs bg-base-100 dark:bg-base-700"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              {uniqueStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {/* Language Filter */}
          <div className="form-control w-full sm:w-auto">
            <label htmlFor="languageFilter" className="label text-sm text-base-content/70">Filter by Language:</label>
            <select
              id="languageFilter"
              className="select select-bordered w-full max-w-xs bg-base-100 dark:bg-base-700"
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
            >
              {uniqueLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Results */}
        {filteredAndSortedSubmissions.length === 0 ? (
          <div className="bg-base-200 dark:bg-base-800 p-10 rounded-xl shadow-xl text-center mt-10 border border-base-300 dark:border-base-700">
            <div className="text-7xl mb-6">📝</div>
            <p className="text-2xl font-bold mb-4 text-base-content">
              {submissions.length === 0 ? "No Submissions Yet" : "No Matching Submissions"}
            </p>
            <p className="text-md mb-8 text-base-content/70">
              {submissions.length === 0 
                ? "You haven't made any submissions yet. Start solving problems to see your history!"
                : "No submissions match your current filters. Try adjusting them!"
              }
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/problems" className="btn btn-primary btn-lg">
                Browse Problems
              </Link>
              {(filterStatus !== 'All' || filterLanguage !== 'All') && (
                <button 
                  onClick={() => { 
                    setFilterStatus('All'); 
                    setFilterLanguage('All'); 
                  }} 
                  className="btn btn-outline btn-lg"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto bg-base-100 dark:bg-base-800 rounded-xl shadow-xl border border-base-300 dark:border-base-700 mb-8">
              <table className="table table-zebra w-full text-base">
                <thead>
                  <tr className="bg-base-200 dark:bg-base-700">
                    <th className="py-4 px-4 text-left font-semibold text-base-content cursor-pointer" onClick={() => handleSort('problemTitle')}>
                      <div className="flex items-center">
                        Problem {getSortIcon('problemTitle')}
                      </div>
                    </th>
                    <th className="py-4 px-4 text-left font-semibold text-base-content cursor-pointer" onClick={() => handleSort('status')}>
                      <div className="flex items-center">
                        Status {getSortIcon('status')}
                      </div>
                    </th>
                    <th className="py-4 px-4 text-left font-semibold text-base-content">Language</th>
                    <th className="py-4 px-4 text-left font-semibold text-base-content cursor-pointer" onClick={() => handleSort('runtime')}>
                      <div className="flex items-center">
                        Runtime {getSortIcon('runtime')}
                      </div>
                    </th>
                    <th className="py-4 px-4 text-left font-semibold text-base-content cursor-pointer" onClick={() => handleSort('memory')}>
                      <div className="flex items-center">
                        Memory {getSortIcon('memory')}
                      </div>
                    </th>
                    <th className="py-4 px-4 text-left font-semibold text-base-content cursor-pointer" onClick={() => handleSort('date')}>
                      <div className="flex items-center">
                        Date {getSortIcon('date')}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentSubmissions.map((submission) => (
                    <tr key={submission._id} className="hover:bg-base-200/50 dark:hover:bg-base-700/50 transition-colors duration-200 ease-in-out">
                      <td className="py-3 px-4">
                        <Link
                          to={`/problem/${submission.problemId}`}
                          className="text-primary hover:text-primary-focus font-medium transition-colors duration-200"
                        >
                          {submission.problemTitle}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        {getStatusDisplay(submission.status)}
                      </td>
                      <td className="py-3 px-4 font-mono text-sm text-base-content">
                        {submission.language}
                      </td>
                      <td className="py-3 px-4 font-mono text-sm text-base-content">
                        {formatRuntime(submission.runtime)}
                      </td>
                      <td className="py-3 px-4 font-mono text-sm text-base-content">
                        {formatMemory(submission.memory)}
                      </td>
                      <td className="py-3 px-4 text-sm text-base-content/70">
                        {submission.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="join">
                  <button
                    className="join-item btn btn-outline"
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    «
                  </button>
                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index}
                      className={`join-item btn ${currentPage === index + 1 ? 'btn-active btn-primary' : 'btn-outline'}`}
                      onClick={() => paginate(index + 1)}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    className="join-item btn btn-outline"
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    »
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default MySubmissions;