import React, { useState } from 'react';
import axiosClient from "../utils/axiosClient"; 


const CloseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const CreateInterviewModal = ({ isOpen, onClose, onInterviewCreated }) => {
  const [jobPosition, setJobPosition] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [interviewType, setInterviewType] = useState('');
  const [duration, setDuration] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await axiosClient.post("/api/interviews", {
        jobPosition,
        companyName,
        jobDescription,
        interviewType,
        duration: parseInt(duration),
        difficulty,
      });

      console.log('Interview created:', response.data);
      onInterviewCreated(response.data);
      onClose(); // Close modal on success
      
      // Reset form fields
      setJobPosition('');
      setCompanyName('');
      setJobDescription('');
      setInterviewType('');
      setDuration('');
      setDifficulty('');

    } catch (err) {
      console.error('Error creating interview:', err);
      // More user-friendly error message
      setError(err.response?.data?.message || 'Failed to create interview. Please check your input and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
   <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-all duration-200">
  <div 
    className="bg-white rounded-lg shadow-xl w-full max-w-md text-gray-900 max-h-[85vh] overflow-y-auto transform scale-100 transition-all duration-200 border border-gray-200"
  >
    <div className="flex justify-between items-center p-4 border-b border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800">Create New Interview</h2>
      <button 
        onClick={onClose} 
        className="text-gray-400 hover:text-gray-600 transition-colors duration-150 p-1 rounded hover:bg-gray-50"
        aria-label="Close"
      >
        <CloseIcon />
      </button>
    </div>
    
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      {/* Job Position */}
      <div>
        <label htmlFor="jobPosition" className="block text-xs font-medium text-gray-600 mb-1">Job Position</label>
        <input
          type="text"
          id="jobPosition"
          placeholder="e.g., Node.js Backend Developer"
          value={jobPosition}
          onChange={(e) => setJobPosition(e.target.value)}
          required
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
        />
      </div>
      
      {/* Company Name */}
      <div>
        <label htmlFor="companyName" className="block text-xs font-medium text-gray-600 mb-1">Company Name</label>
        <input
          type="text"
          id="companyName"
          placeholder="e.g., ThinkCode Inc ,Google, Microsoft"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
        />
      </div>
      
      {/* Job Description */}
      <div>
        <label htmlFor="jobDescription" className="block text-xs font-medium text-gray-600 mb-1">Job Description</label>
        <textarea
          id="jobDescription"
          placeholder="Provide a detailed job description to help us tailor the interview questions."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          required
          rows="3" 
          className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-y min-h-20 transition-all duration-150"
        ></textarea>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Interview Type */}
        <div>
          <label htmlFor="interviewType" className="block text-xs font-medium text-gray-600 mb-1">Interview Type</label>
          <div className="relative">
            <select
              id="interviewType"
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8 transition-all duration-150"
            >
              <option value="" disabled hidden>Select type</option>
              <option value="System Design Interview">System Design</option>
              <option value="Technical Interview">Technical</option>
              <option value="Behavioral Interview">Behavioral</option>
              <option value="Coding Interview">Coding</option>
              <option value="HR Interview">HR</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>
        
        {/* Duration */}
        <div>
          <label htmlFor="duration" className="block text-xs font-medium text-gray-600 mb-1">Duration</label>
          <div className="relative">
            <select
              id="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8 transition-all duration-150"
            >
              <option value="" disabled hidden>Select duration</option>
              <option value="5">5 minutes</option>
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>
      </div>
      
      {/* Difficulty */}
      <div>
        <label htmlFor="difficulty" className="block text-xs font-medium text-gray-600 mb-1">Difficulty</label>
        <div className="relative">
          <select
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            required
            className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8 transition-all duration-150"
          >
            <option value="" disabled hidden>Select difficulty</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-2 rounded-md text-xs flex items-center border border-red-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
        <button 
          type="button" 
          onClick={onClose} 
          className="px-4 py-2 text-sm rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300 transition-all duration-150 font-medium"
        >
          Cancel
        </button>
       <button 
  type="submit" 
  disabled={isLoading}
  className="px-5 py-2 text-sm rounded-md font-medium 
             bg-linear-to-r from-yellow-500 via-amber-400 to-yellow-600 
             text-gray-900 shadow-[0_0_12px_rgba(255,215,0,0.4)] 
             hover:shadow-[0_0_20px_rgba(255,215,0,0.7)] 
             hover:scale-[1.02] 
             focus:outline-none focus:ring-2 focus:ring-yellow-400 
             transition-all duration-200 ease-in-out 
             disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
>
  {isLoading ? (
    <>
      <svg className="animate-spin h-4 w-4 mr-2 text-yellow-900" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      Creating...
    </>
  ) : (
    'Create Interview'
  )}
</button>

      </div>
    </form>
  </div>
</div>
  );
};

export default CreateInterviewModal;