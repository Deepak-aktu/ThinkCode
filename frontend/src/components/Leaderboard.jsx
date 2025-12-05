import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import axiosClient from '../utils/axiosClient';
import { 
  TrophyIcon, 
  FireIcon, 
  StarIcon,
  BoltIcon,
  ChartBarIcon
} from '@heroicons/react/24/solid';

// Helper for class merging
const cn = (...classes) => classes.filter(Boolean).join(' ');

const Leaderboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get('/problem/leaderboard');
        setUsers(response.data);
      } catch (err) {
        console.error("Error fetching leaderboard:", err);
        setError("Failed to load leaderboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const renderRankBadge = (index) => {
    if (index === 0) return <TrophyIcon className="w-6 h-6 text-yellow-500 drop-shadow-sm" />;
    if (index === 1) return <TrophyIcon className="w-6 h-6 text-slate-400 drop-shadow-sm" />;
    if (index === 2) return <TrophyIcon className="w-6 h-6 text-orange-500 drop-shadow-sm" />;
    return <span className="font-mono font-bold text-base-content/50">#{index + 1}</span>;
  };

  const getRowStyle = (index) => {
    if (index === 0) return "bg-yellow-500/5 hover:bg-yellow-500/10 border-l-4 border-yellow-500";
    if (index === 1) return "bg-slate-500/5 hover:bg-slate-500/10 border-l-4 border-slate-400";
    if (index === 2) return "bg-orange-500/5 hover:bg-orange-500/10 border-l-4 border-orange-500";
    return "hover:bg-base-200/50 border-l-4 border-transparent";
  };

  return (
    <div className="min-h-screen bg-base-200/50 font-sans flex flex-col">
      <Navbar />

      <main className="grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-base-content mb-3 flex justify-center items-center gap-3">
            <ChartBarIcon className="w-10 h-10 text-primary" />
            ThinkCode Rankings
          </h1>
          <p className="text-base-content/60 max-w-xl mx-auto">
            Compete with other developers. Solve harder problems to earn more points and climb the ladder!
          </p>
        </div>

        {/* --- NEW: SCORING SYSTEM LEGEND --- */}
        <div className="flex justify-center items-center gap-4 mb-10 flex-wrap">
          {/* Easy Card */}
          <div className="flex items-center gap-3 bg-base-100 border border-success/20 px-5 py-2 rounded-xl shadow-sm hover:shadow-md hover:border-success/40 transition-all">
            <div className="bg-success/10 p-1.5 rounded-full">
              <BoltIcon className="w-4 h-4 text-success" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-base-content/50 uppercase tracking-wider">Easy</p>
              <p className="font-bold text-success text-lg">+1 <span className="text-xs font-normal text-base-content/60">pt</span></p>
            </div>
          </div>

          {/* Medium Card */}
          <div className="flex items-center gap-3 bg-base-100 border border-warning/20 px-5 py-2 rounded-xl shadow-sm hover:shadow-md hover:border-warning/40 transition-all">
            <div className="bg-warning/10 p-1.5 rounded-full">
              <BoltIcon className="w-4 h-4 text-warning" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-base-content/50 uppercase tracking-wider">Medium</p>
              <p className="font-bold text-warning text-lg">+3 <span className="text-xs font-normal text-base-content/60">pts</span></p>
            </div>
          </div>

          {/* Hard Card */}
          <div className="flex items-center gap-3 bg-base-100 border border-error/20 px-5 py-2 rounded-xl shadow-sm hover:shadow-md hover:border-error/40 transition-all">
            <div className="bg-error/10 p-1.5 rounded-full">
              <BoltIcon className="w-4 h-4 text-error" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-base-content/50 uppercase tracking-wider">Hard</p>
              <p className="font-bold text-error text-lg">+5 <span className="text-xs font-normal text-base-content/60">pts</span></p>
            </div>
          </div>
        </div>
        {/* ---------------------------------- */}

        {loading && (
          <div className="flex justify-center items-center py-20">
             <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        )}

        {error && (
          <div className="alert alert-error shadow-lg max-w-md mx-auto"><span>{error}</span></div>
        )}

        {!loading && !error && (
          <div className="bg-base-100 border border-base-300 rounded-2xl shadow-sm overflow-hidden max-w-4xl mx-auto">
            
            {/* Podium Section */}
            {users.length >= 3 && (
               <div className="hidden md:flex justify-center items-end gap-6 p-8 bg-linear-to-b from-base-200/50 to-base-100 border-b border-base-200">
                  {/* 2nd Place */}
                  <div className="flex flex-col items-center group cursor-default">
                     <div className="w-20 h-20 rounded-full border-4 border-slate-400 overflow-hidden mb-2 relative shadow-lg group-hover:scale-105 transition-transform">
                        <img src={users[1].profilePicture || `https://ui-avatars.com/api/?name=${users[1].firstName}+${users[1].lastName}`} alt="Silver" className="w-full h-full object-cover"/>
                        <div className="absolute bottom-0 w-full bg-slate-400 text-white text-[10px] text-center font-bold py-0.5">2nd</div>
                     </div>
                     <span className="font-bold text-base-content/80 text-sm max-w-[100px] truncate">{users[1].username || users[1].firstName}</span>
                     <div className="mt-1 flex items-center gap-1 bg-base-200 px-3 py-1 rounded-full border border-base-300">
                        <StarIcon className="w-3 h-3 text-orange-500" />
                        <span className="text-xs font-bold">{users[1].totalScore} Pts</span>
                     </div>
                  </div>
                  
                  {/* 1st Place */}
                  <div className="flex flex-col items-center -mt-10 group cursor-default">
                     <div className="relative group-hover:scale-105 transition-transform">
                        <TrophyIcon className="w-10 h-10 text-yellow-400 absolute -top-10 left-1/2 -translate-x-1/2 animate-bounce drop-shadow-md" />
                        <div className="w-28 h-28 rounded-full border-4 border-yellow-400 overflow-hidden mb-2 shadow-xl shadow-yellow-500/20 relative">
                           <img src={users[0].profilePicture || `https://ui-avatars.com/api/?name=${users[0].firstName}+${users[0].lastName}`} alt="Gold" className="w-full h-full object-cover"/>
                           <div className="absolute bottom-0 w-full bg-yellow-400 text-white text-xs text-center font-bold py-1">1st</div>
                        </div>
                     </div>
                     <span className="font-bold text-lg text-base-content max-w-[140px] truncate">{users[0].username || users[0].firstName}</span>
                     <div className="mt-1 flex items-center gap-1 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 px-4 py-1 rounded-full border border-yellow-500/20 shadow-sm">
                        <FireIcon className="w-4 h-4" />
                        <span className="text-sm font-bold">{users[0].totalScore} Points</span>
                     </div>
                  </div>

                  {/* 3rd Place */}
                  <div className="flex flex-col items-center group cursor-default">
                     <div className="w-20 h-20 rounded-full border-4 border-orange-500 overflow-hidden mb-2 relative shadow-lg group-hover:scale-105 transition-transform">
                        <img src={users[2].profilePicture || `https://ui-avatars.com/api/?name=${users[2].firstName}+${users[2].lastName}`} alt="Bronze" className="w-full h-full object-cover"/>
                        <div className="absolute bottom-0 w-full bg-orange-500 text-white text-[10px] text-center font-bold py-0.5">3rd</div>
                     </div>
                     <span className="font-bold text-base-content/80 text-sm max-w-[100px] truncate">{users[2].username || users[2].firstName}</span>
                     <div className="mt-1 flex items-center gap-1 bg-base-200 px-3 py-1 rounded-full border border-base-300">
                        <StarIcon className="w-3 h-3 text-orange-500" />
                        <span className="text-xs font-bold">{users[2].totalScore} Pts</span>
                     </div>
                  </div>
               </div>
            )}

            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr className="bg-base-200/50 text-base-content/60 uppercase text-xs tracking-wider">
                    <th className="py-4 pl-6 w-24 text-center">Rank</th>
                    <th className="py-4">User</th>
                    <th className="py-4 text-right">Problems Solved</th>
                    <th className="py-4 text-right pr-10">Total Score</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {users.map((user, index) => (
                    <tr key={user._id} className={cn("transition-colors duration-200", getRowStyle(index))}>
                      
                      <td className="text-center py-4">
                        <div className="flex justify-center items-center">
                          {renderRankBadge(index)}
                        </div>
                      </td>
                      
                      <td className="py-4">
                        <div className="flex items-center gap-4">
                          <div className="avatar">
                            <div className="w-10 h-10 rounded-full ring-1 ring-base-300">
                              <img src={user.profilePicture || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}`} alt="avatar" />
                            </div>
                          </div>
                          <div>
                            <div className="font-bold text-base-content">{user.firstName} {user.lastName}</div>
                            <div className="text-xs text-base-content/50 font-mono">@{user.username || 'user'}</div>
                          </div>
                        </div>
                      </td>

                      <td className="text-right py-4">
                         <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-base-200/50 font-mono text-xs text-base-content/70">
                           <span>{user.solvedCount}</span>
                           <span className="opacity-50">solved</span>
                         </div>
                      </td>

                      <td className="text-right py-4 pr-10">
                        <div className="flex items-center justify-end gap-1 text-primary font-bold text-base">
                           <StarIcon className="w-4 h-4 mb-0.5" />
                           <span>{user.totalScore}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Leaderboard;