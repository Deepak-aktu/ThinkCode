import React, { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import CreateInterviewModal from '../components/CreateInterviewModal';
import { useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import Navbar from "../components/Navbar";

const InterviewsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [interviews, setInterviews] = useState([]);
  const [loadingInterviews, setLoadingInterviews] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [creatingInterview, setCreatingInterview] = useState(false);
  const navigate = useNavigate();

  // Theme state and persistence
  const [theme, setTheme] = useState(
    localStorage.getItem('theme') ? localStorage.getItem('theme') : 'light' 
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const fetchInterviews = async () => {
    setLoadingInterviews(true);
    setFetchError(null);
    try {
      const response = await axiosClient.get("/api/interviews");
      const sortedInterviews = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setInterviews(sortedInterviews);
    } catch (err) {
      console.error('Error fetching interviews:', err);
      setFetchError('Failed to load interviews. Please try again.');
      toast.error('Failed to load interviews.');
    } finally {
      setLoadingInterviews(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleInterviewCreated = (responseData) => {
    setCreatingInterview(true);
    try {
      const newInterview = responseData.interview || responseData;
      setInterviews(prev => {
        const updatedInterviews = [newInterview, ...prev];
        return updatedInterviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
      setIsModalOpen(false);
      toast.success('Interview created successfully!');
    } catch (error) {
      console.error('Error handling new interview:', error);
      setFetchError('Failed to add new interview to list.');
      toast.error('Failed to add new interview.');
    } finally {
      setCreatingInterview(false);
    }
  };

  const handleViewDetails = (interviewId) => {
    navigate(`/interview-details/${interviewId}`);
  };

  const handleStartInterview = (interviewId) => {
    navigate(`/start-interview/${interviewId}`);
  };

  // Safe function to get job description snippet
  const getJobDescriptionSnippet = (jobDescription) => {
    if (!jobDescription) return 'No description available.';
    const description = String(jobDescription);
    return description.length > 80 
      ? `${description.substring(0, 80)}...` 
      : description;
  };

  // Safe function to get interview info (type, duration, difficulty)
  const getInterviewInfo = (interview) => {
    const type = interview.interviewType || 'Technical Interview';
    const duration = interview.duration ? `${interview.duration} min` : '0 min';
    const difficulty = interview.difficulty || 'Easy';
    return `${type} • ${duration}`;
  };

  return (
    <div className="min-h-screen bg-base-100 text-base-content transition-colors duration-200">
      <Toaster position="top-right" />
      <Navbar /> {/* Navbar added here */}
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Top Header Section */}
        <div className="flex justify-end mb-8">
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-neutral btn-outline btn-sm sm:btn-md border-[#FFD700] text-transparent bg-clip-text bg-linear-to-r from-[#FFD700] via-[#E6BE8A] to-[#FFD700] hover:bg-[#FFD700] hover:text-black transition-all duration-300"
            disabled={creatingInterview}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-4 h-4 mr-1 text-[#FFD700]"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Create Interview
          </button>
        </div>

        {/* Main Header with Title */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold text-base-content">Interviews</h1>
            <p className="text-base text-base-content opacity-70 mt-1">Manage and track your interview progress</p>
          </div>
        </header>

        {/* Status/Feedback Alerts */}
        {creatingInterview && (
          <div role="alert" className="alert alert-info mb-6 max-w-lg mx-auto">
            <span className="loading loading-spinner loading-sm"></span>
            <span>Creating new interview...</span>
          </div>
        )}
       {loadingInterviews && (
  <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm mb-6 max-w-lg mx-auto
                 backdrop-blur-sm hover:shadow-[0_0_15px_rgba(255,215,0,0.33)] 
                 hover:border-[#FFD700] transition-all duration-300 ease-in-out">
    <div className="card-body py-5">
      <div className="flex items-center justify-center gap-4">
        {/* Animated Spinner */}
        <div className="relative">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-[#D4AF37]/30"></div>
          <div className="absolute inset-0 animate-spin rounded-full h-6 w-6 border-b-2 border-[#D4AF37] 
                        shadow-[0_0_10px_rgba(212,175,55,0.4)]"></div>
        </div>
        
        {/* Loading Text */}
        <div className="text-center">
          <span className="text-base-content font-semibold block">Loading interviews</span>
          <span className="text-base-content opacity-70 text-sm">Preparing your session...</span>
        </div>
      </div>
      
      {/* Optional Progress Bar */}
      <div className="w-full h-1 bg-base-300 rounded-full mt-3 overflow-hidden">
        <div className="h-full bg-lineart-to-r from-amber-400 to-yellow-500 rounded-full 
                      animate-pulse w-3/4"></div>
      </div>
    </div>
  </div>
)}


       {fetchError && (
  <div className="card bg-base-200 border border-red-400/30 rounded-xl shadow-sm mb-6 max-w-lg mx-auto
                 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:border-red-500/50 
                 transition-all duration-300 ease-in-out">
    <div className="card-body p-5">
      <div className="flex items-center gap-3 text-red-700 dark:text-red-300">
        <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center 
                      border border-red-200 dark:border-red-800 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div className="flex-1">
          <span className="font-medium">Error loading interviews</span>
          <p className="text-red-600 dark:text-red-400 text-sm mt-1">{fetchError}</p>
        </div>
      </div>
    </div>
  </div>
)}



 {!loadingInterviews && interviews.length === 0 && !fetchError && (
  <div className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm mb-6 max-w-md
                 hover:shadow-[0_0_15px_rgba(255,215,0,0.3)] hover:border-[#FFD700] 
                 transition-all duration-300 ease-in-out">
    <div className="card-body p-6 text-left">
      {/* Icon */}
      <div className="w-12 h-12 bg-linear-to-br from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/40 
                     rounded-full flex items-center justify-center mb-4 border border-[#D4AF37]/30
                     shadow-[0_0_10px_rgba(212,175,55,0.2)]">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      
      {/* Text Content */}
      <h3 className="text-base-content font-semibold text-lg mb-2">No Interviews Yet</h3>
      <p className="text-base-content opacity-70 text-sm mb-4">
      You haven't created any interviews yet. Begin your preparation with AI-powered mock interviews tailored to your career goals.
      </p>
      
      
    </div>
  </div>
)}

        {/* Interviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {interviews.map((interview) => (
            <div
              key={interview._id}
              className="card bg-base-200 border border-[#D4AF37]/30 rounded-xl shadow-sm
                         hover:shadow-[0_0_15px_#FFD70055] hover:border-[#FFD700] 
                         transition-all duration-300 ease-in-out"
            >
              <div className="card-body p-5">
                {/* Header: Position & Status */}
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xl font-semibold text-base-content leading-tight">
                    {interview.jobPosition || 'Untitled Position'}
                  </h3>
                  <div
                    className={`badge badge-outline text-[#D4AF37] border-[#D4AF37] text-xs font-medium px-3 py-2`}
                  >
                    {interview.status || 'Unknown'}
                  </div>
                </div>

                {/* Info: Type, Duration, Difficulty */}
                <div className="flex items-center text-sm text-base-content opacity-80 mb-2">
                  <span className="mr-2 flex items-center gap-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 opacity-70"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                      />
                    </svg>
                    {getInterviewInfo(interview)}
                  </span>

                  <span
                    className={`badge badge-outline text-[#D4AF37] border-[#D4AF37] text-xs font-medium px-3 py-2`}
                  >
                    {interview.difficulty || 'Easy'}
                  </span>
                </div>

                {/* Description */}
                <p className="text-sm text-base-content opacity-70 mb-4 h-12 overflow-hidden line-clamp-2">
                  {getJobDescriptionSnippet(interview.jobDescription)}
                </p>

                {/* Footer: Date + Buttons */}
                <div className="flex justify-between items-center border-t border-[#D4AF37]/30 pt-4 mt-auto">
                  <span className="text-xs text-base-content opacity-60">
                    {interview.createdAt
                      ? new Date(interview.createdAt).toLocaleDateString()
                      : 'N/A'}
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewDetails(interview._id)}
                      className="btn btn-sm text-[#D4AF37] hover:text-black hover:bg-[#D4AF37] border border-[#D4AF37] transition-all duration-300"
                    >
                      View
                    </button>

                  <button
  onClick={() => handleStartInterview(interview._id)}
  className="btn btn-sm font-medium px-5 py-2 rounded-lg
             bg-linear-to-r from-yellow-500 via-amber-400 to-yellow-600
             text-gray-900 shadow-[0_0_10px_rgba(255,215,0,0.4)]
             hover:shadow-[0_0_18px_rgba(255,215,0,0.7)]
             hover:scale-[1.03] hover:brightness-110
             transition-all duration-300 ease-in-out"
>
  Start
</button>

                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <CreateInterviewModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onInterviewCreated={handleInterviewCreated}
        />
      </div>
    </div>
  );
};

export default InterviewsPage;
// 172