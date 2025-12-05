import React, { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import { useParams, useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';

const InterviewDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generatingFeedback, setGeneratingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  // Check for saved theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setDarkMode(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    document.documentElement.classList.toggle('dark', newDarkMode);
    localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
  };

  const fetchInterviewDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosClient.get(`/api/interviews/${id}`);
      setInterview(response.data);
    } catch (err) {
      console.error('Error fetching interview details:', err);
      setError(err.response?.data?.message || 'Failed to load interview details.');
      toast.error(err.response?.data?.message || 'Failed to load interview details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchInterviewDetails();
    }
  }, [id]);

  const handleStartInterview = () => {
    navigate(`/start-interview/${interview._id}`);
  };

  const handleGenerateFeedback = async () => {
    setGeneratingFeedback(true);
    setFeedbackError(null);
    try {
      const response = await axiosClient.post(`/api/interviews/${id}/generate-feedback`);
      setInterview(response.data);
      toast.success('Feedback generated successfully!');
    } catch (err) {
      console.error('Error generating feedback:', err);
      setFeedbackError(err.response?.data?.message || 'Failed to generate feedback.');
      toast.error(err.response?.data?.message || 'Failed to generate feedback.');
    } finally {
      setGeneratingFeedback(false);
    }
  };

  const formatFeedback = (feedback) => {
    if (!feedback) return '';

    return feedback.split('**').map((section, index) => {
      if (index % 2 === 1) {
        return <strong key={index} className="font-bold text-amber-700 dark:text-amber-300">{section}</strong>;
      } else {
        return section.split('\n').map((line, lineIndex) => (
          <p key={`${index}-${lineIndex}`} className="mb-1 last:mb-0">
            {line}
          </p>
        ));
      }
    });
  };

  const getScoreColor = (score) => {
    if (score === null || score === undefined) return 'text-gray-400 dark:text-gray-500';
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800';
      case 'scheduled': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
      case 'started': return 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800';
      case 'completed': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'medium': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800';
      case 'hard': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700';
    }
  };

  if (loading) {
    return (
     <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm p-8
               hover:shadow-[0_0_15px_rgba(255,215,0,0.33)] hover:border-[#FFD700] 
               transition-all duration-300 ease-in-out backdrop-blur-sm">
  <div className="card-body items-center text-center p-6">
    {/* Animated Spinner */}
    <div className="relative mb-4">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#D4AF37] 
                     shadow-[0_0_20px_rgba(212,175,55,0.4)]"></div>
      <div className="absolute inset-0 animate-pulse rounded-full h-16 w-16 
                     bg-linear-to-r from-amber-200/20 to-yellow-200/20"></div>
    </div>
    
    {/* Loading Text */}
    <div className="text-base-content font-semibold text-lg mb-2">
      Loading interview details...
    </div>
    <div className="text-base-content opacity-70 text-sm">
      Preparing your golden interview experience
    </div>
    
    {/* Optional Progress Bar */}
    <div className="w-32 h-1 bg-base-300 rounded-full mt-4 overflow-hidden">
      <div className="h-full bg-linear-to-r from-amber-400 to-yellow-500 rounded-full 
                     animate-pulse w-3/4"></div>
    </div>
  </div>
</div>
    );
  }

 if (error || !interview) {
  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Back Button */}
      <button
        onClick={() => navigate('/interviews')}
        className="flex items-center gap-2 text-[#D4AF37] hover:text-amber-700 dark:hover:text-amber-200 mb-6 text-sm transition-all duration-300 group font-medium"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Back to Interviews
      </button>

      {/* Error Card */}
      <div className="card bg-base-200 border border-red-400/30 rounded-xl shadow-sm
                     hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:border-red-500/50 
                     transition-all duration-300 ease-in-out backdrop-blur-sm">
        <div className="card-body p-8 text-center">
          {/* Animated Error Icon */}
          <div className="relative mb-6">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center mx-auto border border-red-200 dark:border-red-800 animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
          
          {/* Error Text */}
          <h3 className="text-red-700 dark:text-red-300 font-semibold text-xl mb-3">Unable to Load Interview</h3>
          <p className="text-red-600 dark:text-red-400 text-base mb-6 leading-relaxed">
            {error || 'The requested interview could not be found or loaded.'}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/interviews')}
              className="btn btn-sm text-[#D4AF37] hover:text-black hover:bg-[#D4AF37] border border-[#D4AF37] transition-all duration-300 flex-1 sm:flex-none"
            >
              Return to Interviews
            </button>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-sm bg-red-600 hover:bg-red-700 border-red-600 text-white transition-all duration-300 flex-1 sm:flex-none"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

  return (
    <div>
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white border border-amber-200 dark:border-amber-800',
          style: {
            background: 'white',
            color: 'black',
          },
        }}
      />
      
    

      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
      <div className="flex items-center justify-between mb-8 p-4 bg-base-200/50 rounded-xl border border-[#D4AF37]/20">
  {/* Back Button with Enhanced Styling */}
  <button
    onClick={() => navigate('/interviews')}
    className="flex items-center gap-2 text-[#D4AF37] hover: dark:hover:text-amber-200 
               text-sm font-medium transition-all duration-300 group hover:bg-base-300/50 
               px-3 py-2 rounded-lg border border-transparent hover:border-[#D4AF37]/30"
  >
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" 
         className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
    Back to Interviews
  </button>
  
  {/* Enhanced Status Badge */}
  <div className="flex items-center gap-3">
    <span className="text-base-content opacity-70 text-xs font-medium">
      Status:
    </span>
    <span className={`badge badge-outline text-[#D4AF37] border-[#D4AF37] text-xs font-medium px-4 py-2 
                     shadow-[0_0_10px_rgba(212,175,55,0.2)] hover:shadow-[0_0_15px_rgba(212,175,55,0.3)]
                     transition-all duration-300`}>
      {interview.status ? interview.status.toUpperCase() : 'UNKNOWN'}
    </span>
  </div>
</div>

        {/* Main Content */}
       <div className="mb-8 text-center">
  {/* Company Badge with Enhanced Styling */}
  <div className="inline-flex items-center gap-2 bg-linear-to-r from-amber-500/10 to-yellow-500/10 
                 dark:from-amber-500/20 dark:to-yellow-500/20 border border-[#D4AF37]/30 
                 rounded-full px-5 py-2.5 mb-4 shadow-sm 
                 hover:shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:border-[#D4AF37] 
                 hover:scale-105 transition-all duration-300 ease-in-out backdrop-blur-sm">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
    <span className="text-base-content font-semibold text-sm tracking-wide">
      {interview.companyName || 'No Company'}
    </span>
  </div>
  
  {/* Job Position with Gradient Text */}
  <h1 className="text-4xl font-bold bg-linear-to-r from-amber-700 to-yellow-600 dark:from-amber-300 dark:to-yellow-200 bg-clip-text text-transparent mb-3">
    {interview.jobPosition || 'No Position'}
  </h1>
  
  {/* Subtitle with Icon */}
  <div className="flex items-center justify-center gap-2 text-base-content opacity-70 text-lg">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
    AI-Powered Interview Session
  </div>
</div>

        {/* Overview Cards */}
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
  {/* Interview Info Card */}
  <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm
                 hover:shadow-[0_0_15px_#FFD70055] hover:border-[#FFD700] 
                 transition-all duration-300 ease-in-out">
    <div className="card-body p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-lg flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="font-semibold text-base-content text-lg">Interview Overview</h2>
      </div>

      {/* Info Items */}
      <div className="space-y-3">
        {[
          { label: 'Type', value: interview.interviewType || 'N/A', icon: '🎯' },
          { label: 'Duration', value: `${interview.duration || '0'} min`, icon: '⏱️' },
          { label: 'Difficulty', value: interview.difficulty || 'N/A', icon: '📊', custom: true },
          { label: 'Questions', value: interview.questions?.length || 0, icon: '❓' },
          ...(interview.score !== undefined && interview.score !== null ? 
            [{ label: 'Score', value: `${interview.score}/100`, icon: '⭐', score: true }] : [])
        ].map((item, index) => (
          <div key={index} className="flex items-center justify-between py-2 border-b border-[#D4AF37]/30 last:border-b-0">
            <div className="flex items-center gap-3">
              <span className="text-base-content opacity-70 text-sm">{item.label}:</span>
            </div>
            {item.custom ? (
              <span className={`badge badge-outline text-[#D4AF37] border-[#D4AF37] text-xs font-medium px-3 py-2`}>
                {item.value}
              </span>
            ) : item.score ? (
              <span className={`font-semibold text-sm ${getScoreColor(interview.score)}`}>
                {item.value}
              </span>
            ) : (
              <span className="text-base-content font-medium text-sm">
                {item.value}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  </div>

  {/* Job Description Card */}
  <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm
                 hover:shadow-[0_0_15px_#FFD70055] hover:border-[#FFD700] 
                 transition-all duration-300 ease-in-out">
    <div className="card-body p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-lg flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h2 className="font-semibold text-base-content text-lg">Job Description</h2>
      </div>

      {/* Content */}
      <div className="max-h-48 overflow-y-auto">
        {interview.jobDescription ? (
          <p className="text-base-content opacity-70 text-sm leading-relaxed">
            {interview.jobDescription}
          </p>
        ) : (
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <p className="text-base-content opacity-50 text-sm italic">No job description provided.</p>
          </div>
        )}
      </div>
    </div>
  </div>
</div>

        {/* Questions Section */}
      <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm
               hover:shadow-[0_0_15px_#FFD70055] hover:border-[#FFD700] 
               transition-all duration-300 ease-in-out mb-8">
  <div className="card-body p-5">
    {/* Header */}
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-lg flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 className="font-semibold text-base-content text-lg">
        Interview Questions ({interview.questions?.length || 0})
      </h2>
    </div>
    
    {/* Questions List */}
    {interview.questions && interview.questions.length > 0 ? (
      <div className="space-y-4">
        {interview.questions.map((q, index) => (
          <div key={index} className="bg-base-300/50 border border-[#D4AF37]/20 rounded-xl p-4 
                         hover:bg-base-300/70 hover:border-[#D4AF37]/40 
                         transition-all duration-300 ease-in-out">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-8 h-8 bg-[#D4AF37] text-gray-900 rounded-full flex items-center justify-center text-sm font-bold">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base-content text-sm leading-relaxed mb-3">
                  {q.questionText}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {q.topic && (
                    <span className="badge badge-outline   text-xs font-medium px-3 py-1">
                      {q.topic}
                    </span>
                  )}
                  {q.difficulty && (
                    <span className={`badge badge-outline text-[#D4AF37] border-[#D4AF37] text-xs font-medium px-3 py-1`}>
                      {q.difficulty}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    ) : (
      /* Empty State */
     <div className="text-center py-10 border-2 border-dashed border-[#D4AF37]/20 rounded-xl
               bg-base-300/30 backdrop-blur-sm">
  <div className="w-14 h-14 bg-lineart-to-br from-amber-100 to-amber-200 dark:from-amber-900/40 dark:to-amber-800/40 
                 rounded-full flex items-center justify-center mx-auto mb-3
                 border border-amber-200 dark:border-amber-700">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>
  </div>
  <p className="text-base-content opacity-70 text-sm font-medium mb-3">
    No Questions Yet
  </p>
  <p className="text-base-content opacity-50 text-xs mb-4 max-w-xs mx-auto">
    Start by generating questions for your interview
  </p>
  <button className="btn btn-outline btn-sm border-[#D4AF37] text-[#D4AF37] 
                    hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:text-black
                    transition-all duration-300">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
    Generate Questions
  </button>
</div>
    )}
  </div>
</div>

        {/* Feedback Section */}
      <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm
               hover:shadow-[0_0_15px_rgba(255,215,0,0.33)] hover:border-[#FFD700] 
               transition-all duration-300 ease-in-out mb-8">
  <div className="card-body p-5">
    {/* Header */}
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-lg flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 className="font-semibold text-base-content text-lg">AI Feedback</h2>
    </div>

    {/* Error State */}
    {feedbackError && (
      <div className="bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-red-700 dark:text-red-300 text-sm">Error: {feedbackError}</span>
        </div>
      </div>
    )}

    {/* Generate Feedback CTA */}
    {interview.status === 'completed' && !interview.feedback && (
      <div className="text-center py-8 border-2 border-dashed border-[#D4AF37]/30 rounded-xl mb-6 bg-base-300/30">
        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#D4AF37]/20">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 className="text-base-content font-semibold mb-2">Generate AI Feedback</h3>
        <p className="text-base-content opacity-70 text-sm mb-4 max-w-md mx-auto">
          Get detailed, personalized feedback on your interview performance powered by advanced AI analysis.
        </p>
        <button
          onClick={handleGenerateFeedback}
          disabled={generatingFeedback}
          className="btn font-medium px-6 py-3 rounded-lg bg-linear-to-r from-yellow-500 via-amber-400 to-yellow-600 text-gray-900 shadow-[0_0_10px_rgba(255,215,0,0.4)] hover:shadow-[0_0_18px_rgba(255,215,0,0.7)] hover:scale-105 hover:brightness-110 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
        >
          {generatingFeedback ? (
            <span className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Generating AI Feedback...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Generate AI Feedback
            </span>
          )}
        </button>
      </div>
    )}

    {/* Feedback Content */}
    {interview.feedback ? (
      <div className="space-y-6">
        {/* Overall Score */}
        {interview.score !== null && interview.score !== undefined && (
          <div className="text-center py-6 bg-linear-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-xl border border-[#D4AF37]/30">
            <h3 className="text-base-content opacity-80 text-sm font-semibold mb-3">Overall Performance Score</h3>
            <div className="flex items-baseline justify-center gap-2">
              <span className={`text-4xl font-bold ${getScoreColor(interview.score)}`}>
                {interview.score}
              </span>
              <span className="text-base-content opacity-70 text-lg">/100</span>
            </div>
            <div className="w-32 h-2 bg-amber-200 dark:bg-amber-800 rounded-full mx-auto mt-3 overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  interview.score >= 80 ? 'bg-green-500' : 
                  interview.score >= 60 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${interview.score}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Detailed Feedback */}
        <div>
          <h3 className="text-base-content font-semibold mb-4 text-lg">Detailed Feedback Analysis</h3>
          <div className="bg-base-300/50 border border-[#D4AF37]/20 rounded-xl p-6 text-base-content leading-relaxed">
            {formatFeedback(interview.feedback)}
          </div>
        </div>

        {/* Performance Breakdown */}
        {interview.evaluationDetails && Object.keys(interview.evaluationDetails).length > 0 && (
          <div>
            <h3 className="text-base-content font-semibold mb-4 text-lg">Performance Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(interview.evaluationDetails).map(([category, score]) => (
                <div key={category} className="flex justify-between items-center bg-base-300/50 border border-[#D4AF37]/20 rounded-xl p-4 hover:bg-base-300/70 transition-colors">
                  <span className="text-base-content opacity-80 text-sm capitalize">
                    {category.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-sm font-semibold ${getScoreColor(score)}`}>
                    {score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    ) : interview.status === 'completed' ? null : (
      /* Pending Interview State */
      <div className="text-center py-8 border-2 border-dashed border-[#D4AF37]/30 rounded-xl bg-base-300/30">
        <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-3 border border-[#D4AF37]/20">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <p className="text-base-content opacity-50 text-sm italic">
          Feedback will be available once the interview is completed.
        </p>
      </div>
    )}
  </div>
</div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-6 border-t border-[#D4AF37]/30">
  {/* Enhanced Back Button */}
  <button
    onClick={() => navigate('/interviews')}
    className="flex items-center gap-2 text-[#D4AF37] hover:text-amber-700 dark:hover:text-amber-200 
               text-sm font-medium transition-all duration-300 group hover:bg-base-300/50 
               px-3 py-2 rounded-lg border border-transparent hover:border-[#D4AF37]/30"
  >
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" 
         className="w-4 h-4 group-hover:-translate-x-1 transition-transform">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
    Back to Interviews
  </button>
  
  {/* Premium Action Button */}
  <button
    onClick={handleStartInterview}
    className="group relative overflow-hidden font-medium px-8 py-3.5 rounded-xl
             bg-linear-to-r from-yellow-500 via-amber-400 to-yellow-600
             text-gray-900 shadow-[0_0_15px_rgba(255,215,0,0.5)]
             hover:shadow-[0_0_25px_rgba(255,215,0,0.8)]
             hover:scale-105 hover:brightness-110
             transition-all duration-300 ease-in-out"
  >
    {/* Shine effect */}
    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full 
                   transition-transform duration-1000 ease-in-out 
                   bg-linear-to-r from-transparent via-white/30 to-transparent"></div>
    
    {interview.status === 'completed' ? (
      <span className="flex items-center gap-2 relative z-10">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
        Review Interview
      </span>
    ) : (
      <span className="flex items-center gap-2 relative z-10">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Start Interview
      </span>
    )}
  </button>
</div>
      </div>
    </div>
  );
};

export default InterviewDetailsPage;