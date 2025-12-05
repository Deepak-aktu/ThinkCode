import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from "./Footer";
import axiosClient from '../utils/axiosClient';
import { 
  CheckCircleIcon, 
  PlayCircleIcon, 
  HeartIcon, 
  HandThumbDownIcon,
  MagnifyingGlassIcon,
  ArrowRightIcon,
  FunnelIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import { 
  CheckCircleIcon as CheckCircleSolid,
  HeartIcon as HeartSolid,
  PlayCircleIcon as PlayCircleSolid,
  HandThumbDownIcon as HandThumbDownSolid
} from '@heroicons/react/24/solid';

// --- Utility Components ---

const cn = (...classes) => classes.filter(Boolean).join(' ');

const DifficultyBadge = ({ difficulty }) => {
  const config = {
    Easy: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    Medium: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    Hard: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  };
  
  const label = difficulty ? difficulty.charAt(0).toUpperCase() + difficulty.slice(1) : 'Unknown';

  return (
    <span className={cn(
      "px-2 py-0.5 sm:px-2.5 rounded-full font-medium border shrink-0 text-[10px] sm:text-xs tracking-wide", 
      config[label] || "bg-base-200 text-base-content/60"
    )}>
      {label}
    </span>
  );
};

// The Interactive Card/Tab
const TabButton = ({ active, onClick, label, count, icon: Icon, activeIcon: ActiveIcon, colorClass }) => (
  <button
    onClick={onClick}
    className={cn(
      "relative flex flex-col items-start justify-between rounded-2xl border transition-all duration-300 w-full text-left group p-3 sm:p-4 h-full",
      active 
        ? `bg-base-100 border-${colorClass} shadow-lg shadow-${colorClass}/5 ring-1 ring-${colorClass}` 
        : "bg-base-100 border-base-200 hover:border-base-300 hover:bg-base-50"
    )}
  >
    <div className="flex justify-between w-full mb-2 sm:mb-3">
      <div className={cn(
        "p-1.5 sm:p-2 rounded-xl transition-colors duration-300", 
        active ? `bg-${colorClass}/10 text-${colorClass}` : "bg-base-200 text-base-content/50 group-hover:text-base-content"
      )}>
        {active ? <ActiveIcon className="w-5 h-5 sm:w-6 sm:h-6" /> : <Icon className="w-5 h-5 sm:w-6 sm:h-6" />}
      </div>
      <span className={cn(
        "font-extrabold tracking-tight text-xl sm:text-2xl transition-colors", 
        active ? "text-base-content" : "text-base-content/40"
      )}>
        {count}
      </span>
    </div>
    <div>
      <span className={cn(
        "font-medium block text-xs sm:text-sm transition-colors truncate w-full", 
        active ? "text-base-content" : "text-base-content/60"
      )}>
        {label}
      </span>
    </div>
  </button>
);

const ProblemRow = ({ problem, onClick }) => (
  <div 
    onClick={onClick}
    className="group relative bg-base-100 border border-base-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 rounded-xl sm:rounded-2xl p-3 sm:p-4 transition-all duration-300 cursor-pointer active:scale-[0.99]"
  >
    <div className="flex items-center justify-between gap-3 sm:gap-4">
      {/* Left: Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1.5 sm:mb-2">
          <h3 className="text-sm sm:text-base font-bold text-base-content truncate max-w-full group-hover:text-primary transition-colors">
            {problem.title}
          </h3>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>
        
        <div className="flex items-center gap-4 text-xs text-base-content/50">
          {problem.tags && problem.tags.length > 0 && (
            <div className="flex items-center gap-1.5 min-w-0">
              <TagIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate block max-w-[150px] sm:max-w-md">
                {problem.tags.slice(0, 3).join(', ')}
                {problem.tags.length > 3 && ` +${problem.tags.length - 3}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Action */}
      {/* Hidden on very small screens if needed, or styled to be always visible on mobile */}
      <div className="flex items-center pl-2 sm:pl-4 border-l border-base-200 shrink-0">
        <div className="btn btn-circle btn-xs sm:btn-sm btn-ghost text-primary bg-primary/5 
          opacity-100 translate-x-0 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 
          transition-all duration-300">
          <ArrowRightIcon className="w-3 h-3 sm:w-4 sm:h-4" />
        </div>
      </div>
    </div>
  </div>
);

const LoadingSkeleton = () => (
  <div className="space-y-3">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="h-20 rounded-2xl bg-base-100 border border-base-200 p-4 animate-pulse flex items-center gap-4">
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-base-300 rounded w-1/3"></div>
          <div className="h-3 bg-base-300 rounded w-1/4"></div>
        </div>
        <div className="h-8 w-8 bg-base-300 rounded-full"></div>
      </div>
    ))}
  </div>
);

// --- Main Component ---

const UserProblemsList = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('solved');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [data, setData] = useState({
    solved: [],
    attempted: [],
    liked: [],
    disliked: [],
    counts: { solved: 0, attempted: 0, liked: 0, disliked: 0 }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get('/problem/user/lists');
        setData({
            solved: res.data.solved || [],
            attempted: res.data.attempted || [],
            liked: res.data.liked || [],
            disliked: res.data.disliked || [],
            counts: res.data.counts || { solved: 0, attempted: 0, liked: 0, disliked: 0 }
        });
      } catch (err) {
        console.error("Failed to fetch lists", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getFilteredList = () => {
    const list = data[activeTab] || [];
    if (!searchTerm) return list;
    return list.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
  };

  const list = getFilteredList();

  return (
    <div className="min-h-screen bg-base-200/50 font-sans selection:bg-primary/20 flex flex-col">
      <Navbar />
      
     <div className="grow max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-16">
        
        {/* Header Area */}
        <div className="mb-6 sm:mb-8 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-base-content tracking-tight">
            My Problem Lists
          </h1>
          <p className="mt-2 text-sm sm:text-base text-base-content/60 px-2 sm:px-0">
            Review your history, track unfinished problems, and revisit favorites.
          </p>
        </div>

        {/* Stats Grid (Tabs) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <TabButton 
            active={activeTab === 'solved'} 
            onClick={() => setActiveTab('solved')}
            label="Solved"
            count={loading ? '...' : data.counts.solved}
            icon={CheckCircleIcon}
            activeIcon={CheckCircleSolid}
            colorClass="success"
          />
          <TabButton 
            active={activeTab === 'attempted'} 
            onClick={() => setActiveTab('attempted')}
            label="Attempted"
            count={loading ? '...' : data.counts.attempted}
            icon={PlayCircleIcon}
            activeIcon={PlayCircleSolid}
            colorClass="warning"
          />
          <TabButton 
            active={activeTab === 'liked'} 
            onClick={() => setActiveTab('liked')}
            label="Liked"
            count={loading ? '...' : data.counts.liked}
            icon={HeartIcon}
            activeIcon={HeartSolid}
            colorClass="error"
          />
          <TabButton 
            active={activeTab === 'disliked'} 
            onClick={() => setActiveTab('disliked')}
            label="Disliked"
            count={loading ? '...' : data.counts.disliked}
            icon={HandThumbDownIcon}
            activeIcon={HandThumbDownSolid}
            colorClass="neutral"
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 mb-6 bg-base-100 p-2 rounded-2xl border border-base-200 shadow-sm">
          <div className="relative w-full sm:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-base-content/40" />
            </div>
            <input
              type="text"
              // Added text-base to prevent iOS zoom on focus
              className="input input-ghost w-full pl-10 focus:bg-transparent text-base h-10 sm:h-12"
              placeholder={`Search in ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 text-sm font-medium text-base-content/60 px-4 py-2 bg-base-200/50 rounded-xl w-full sm:w-auto justify-center sm:justify-start">
            <FunnelIcon className="w-4 h-4" />
            <span>{list.length} Items</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-[400px]">
          {loading ? (
            <LoadingSkeleton />
          ) : list.length > 0 ? (
            <div className="grid gap-2.5 sm:gap-3 animate-in fade-in duration-500">
              {list.map((problem) => (
                <ProblemRow 
                  key={problem._id} 
                  problem={problem} 
                  onClick={() => navigate(`/problem/${problem._id}`)}
                />
              ))}
            </div>
          ) : (
            // Empty State
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 border-2 border-dashed border-base-300 rounded-3xl bg-base-100/50 px-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-base-200/50 rounded-full flex items-center justify-center mb-4 animate-bounce">
                <MagnifyingGlassIcon className="w-8 h-8 sm:w-10 sm:h-10 text-base-content/20" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-base-content text-center">No problems found</h3>
              <p className="text-sm sm:text-base text-base-content/50 max-w-sm text-center mt-2">
                {searchTerm 
                  ? `We couldn't find anything matching "${searchTerm}" in your ${activeTab} list.` 
                  : activeTab === 'attempted' 
                    ? "Great job! You don't have any unfinished problems pending." 
                    : activeTab === 'liked'
                    ? "You haven't liked any problems yet."
                    : "This list is empty. Go solve some problems!"}
              </p>
              {activeTab !== 'solved' && !searchTerm && (
                 <button onClick={() => navigate('/problems')} className="btn btn-primary btn-sm sm:btn-md mt-6">
                    Browse Problems
                 </button>
              )}
            </div>
          )}
        </div>

      </div>
      <Footer />
    </div>
  );
};

export default UserProblemsList;