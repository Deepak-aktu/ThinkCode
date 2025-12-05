import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LuCalendar, LuUsers, LuClock, LuTrophy, LuAward, LuLock, LuShare2 } from 'react-icons/lu';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const ContestDetailsPage = () => {
  const { contestId } = useParams();
  const [contest, setContest] = useState(null);
  const [timeLeft, setTimeLeft] = useState({ days: 1, hours: 22, minutes: 23, seconds: 34 });
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Format time helper
  const formatTime = (value) => value.toString().padStart(2, '0');

  // Load contest data
  useEffect(() => {
    const savedContests = localStorage.getItem('contestsData');
    if (savedContests) {
      const contests = JSON.parse(savedContests);
      const foundContest = contests.find(c => c.id === parseInt(contestId));
      setContest(foundContest);
    }
  }, [contestId]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);

      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev;
        
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            } else {
              hours = 23;
              if (days > 0) {
                days--;
              }
            }
          }
        }

        return { days, hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!contest) {
    return (
      <div className="min-h-screen flex flex-col bg-base-100 dark:bg-gray-950">
        <Navbar />
        <div className="grow container mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center">
            <div className="loading loading-spinner loading-lg text-primary"></div>
            <p className="mt-4 text-base-content/70">Loading contest details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: 'numeric', minute: 'numeric', hour12: true
  });

  return (
    <div className="min-h-screen flex flex-col bg-base-100 dark:bg-gray-950 text-base-content">
      <Navbar />
      <div className="grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            ThinkCode
          </h1>
        </div>

        {/* Contest Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-base-content mb-4">
            {contest.title}
          </h2>
          <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
            {contest.description}
          </p>
        </div>

      

        {/* Countdown Section */}
        <div className="text-center mb-8">
          <div className="font-mono text-4xl sm:text-5xl font-bold text-primary mb-4">
            {timeLeft.days}d {formatTime(timeLeft.hours)}:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
          </div>
          <p className="text-base-content/70 text-lg">Until contest starts</p>
        </div>

        {/* More Upcoming Contests */}
        <div className="max-w-2xl mx-auto mb-8">
          <h3 className="text-xl font-bold text-base-content mb-4 text-center">
            More Upcoming Contests
          </h3>
          
          <div className="bg-base-200 dark:bg-gray-800 rounded-lg p-4 border border-base-300 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-base-content">
                  {contest.type === 'biweekly' ? 'Weekly Contest #316' : 'Biweekly Contest #104'}
                </h4>
                <p className="text-base-content/70 text-sm">Upcoming</p>
              </div>
              <span className="badge badge-info">Soon</span>
            </div>
          </div>
        </div>

     

        {/* View Contest Button */}
        <div className="text-center">
          <button 
            className="btn btn-primary btn-lg px-12 rounded-full transition-all duration-300 transform hover:-translate-y-1 shadow-lg-primary"
            disabled
          >
            <LuLock className="mr-2 text-xl" />
            View Contest
          </button>
          <p className="text-base-content/60 text-sm mt-3">
            Contest will be available when the countdown ends
          </p>
        </div>

        {/* Back Button */}
        <div className="text-center mt-12">
          <Link 
            to="/contests" 
            className="btn btn-outline btn-lg rounded-full transition-all duration-300 transform hover:-translate-y-1"
          >
            ← Back to All Contests
          </Link>
        </div>

      </div>
      <Footer />
    </div>
  );
};

export default ContestDetailsPage;