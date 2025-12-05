import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { LuTrophy, LuCalendar, LuUsers, LuClock, LuAward, LuHourglass, LuClipboardCheck } from 'react-icons/lu';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Helper function to format time for countdown
const formatTime = (value) => value.toString().padStart(2, '0');

// Helper component for contest detail rows
const ContestDetailRow = ({ icon: Icon, label, value, valueClass = "", labelClass = "text-base-content/70" }) => (
  <div className="flex items-center gap-3">
    <Icon className={`text-xl ${valueClass.includes('text-') ? '' : 'text-primary'}`} />
    <div>
      <p className={`text-sm ${labelClass}`}>{label}</p>
      <p className={`font-semibold ${valueClass}`}>{value}</p>
    </div>
  </div>
);

// Helper function to get next Sunday at specific time
const getNextSunday = (hour = 20, minute = 0) => {
  const now = new Date();
  const nextSunday = new Date(now);
  
  // Set to next Sunday
  nextSunday.setDate(now.getDate() + (7 - now.getDay()) % 7);
  nextSunday.setHours(hour, minute, 0, 0);
  
  // If we've passed this Sunday, set to next week
  if (nextSunday <= now) {
    nextSunday.setDate(nextSunday.getDate() + 7);
  }
  
  return nextSunday.getTime();
};

// Helper function to get next specific day of week
const getNextDayOfWeek = (dayOfWeek, hour = 20, minute = 0) => {
  const now = new Date();
  const result = new Date(now);
  
  result.setDate(now.getDate() + (dayOfWeek + 7 - now.getDay()) % 7);
  result.setHours(hour, minute, 0, 0);
  
  // If we've passed this day, set to next week
  if (result <= now) {
    result.setDate(result.getDate() + 7);
  }
  
  return result.getTime();
};

const ContestsPage = () => {
  const [contests, setContests] = useState([]);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Function to initialize or update contest data with specific days
  const initializeContests = useCallback(() => {
    const savedContests = localStorage.getItem('contestsData');
    const now = Date.now();

    let initialContestsData = [
      {
        id: 102,
        title: "Biweekly Contest #102",
        type: "biweekly",
        status: "upcoming",
        startTime: getNextSunday(20, 0), // Next Sunday at 8:00 PM
        endTime: getNextSunday(20, 0) + (90 * 60 * 1000), // 90 minutes duration
        participants: Math.floor(Math.random() * 500) + 50,
        duration: "90 mins",
        prize: "$500",
        description: "Join our biweekly coding challenge! Solve algorithmic problems and climb the leaderboard. This contest features a mix of data structures and algorithm problems designed to test your problem-solving skills.",
        dayOfWeek: 0, // Sunday (0 = Sunday, 1 = Monday, ... 6 = Saturday)
        startHour: 20,
        startMinute: 0
      },
      {
        id: 316,
        title: "Weekly Contest #316",
        type: "weekly",
        status: "upcoming",
        startTime: getNextDayOfWeek(3, 19, 30), // Next Wednesday at 7:30 PM
        endTime: getNextDayOfWeek(3, 19, 30) + (60 * 60 * 1000), // 60 minutes duration
        participants: Math.floor(Math.random() * 300) + 30,
        duration: "60 mins",
        prize: "$300",
        description: "Weekly coding sprint with challenging problems for all skill levels. A great opportunity to practice regularly and improve your competitive programming edge.",
        dayOfWeek: 3, // Wednesday
        startHour: 19,
        startMinute: 30
      }
    ];

    if (savedContests) {
      initialContestsData = JSON.parse(savedContests);
    }

    setContests(initialContestsData);
    localStorage.setItem('contestsData', JSON.stringify(initialContestsData));
  }, []);

  useEffect(() => {
    initializeContests();
  }, [initializeContests]);

  // Function to get next occurrence for a contest based on its schedule
  const getNextOccurrence = (contest) => {
    const now = new Date();
    let nextDate;
    
    if (contest.type === "biweekly") {
      // Biweekly - every 2 weeks on the same day
      nextDate = new Date(contest.startTime);
      nextDate.setDate(nextDate.getDate() + 14); // Add 14 days
      
      // If the next date is in the past, keep adding 14 days until it's in the future
      while (nextDate <= now) {
        nextDate.setDate(nextDate.getDate() + 14);
      }
    } else {
      // Weekly - every week on the same day
      nextDate = new Date(contest.startTime);
      nextDate.setDate(nextDate.getDate() + 7); // Add 7 days
      
      // If the next date is in the past, keep adding 7 days until it's in the future
      while (nextDate <= now) {
        nextDate.setDate(nextDate.getDate() + 7);
      }
    }
    
    return nextDate.getTime();
  };

  // Update contest status and auto-renew dates (NO LIVE STATE)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);

      setContests(prevContests => {
        let updated = false;
        const newContests = prevContests.map(contest => {
          // Check if contest start time has passed - IMMEDIATELY RENEW
          if (contest.startTime && now > contest.startTime) {
            updated = true;
            
            const nextStartTime = getNextOccurrence(contest);
            
            if (contest.type === "biweekly") {
              return {
                ...contest,
                id: contest.id + 2, // Increment contest number for biweekly
                title: `Biweekly Contest #${contest.id + 2}`,
                startTime: nextStartTime,
                endTime: nextStartTime + (90 * 60 * 1000),
                status: "upcoming",
                participants: Math.floor(Math.random() * 500) + 50,
                description: contest.description
              };
            } else if (contest.type === "weekly") {
              return {
                ...contest,
                id: contest.id + 1, // Increment contest number for weekly
                title: `Weekly Contest #${contest.id + 1}`,
                startTime: nextStartTime,
                endTime: nextStartTime + (60 * 60 * 1000),
                status: "upcoming",
                participants: Math.floor(Math.random() * 300) + 30,
                description: contest.description
              };
            }
          }

          // Contest is always "upcoming" - never "active" or "live"
          return { ...contest, status: "upcoming" };
        });

        // Only update local storage if contests actually changed
        if (updated || JSON.stringify(newContests) !== JSON.stringify(prevContests)) {
          localStorage.setItem('contestsData', JSON.stringify(newContests));
        }

        return newContests;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const calculateTimeLeft = (startTime) => {
    if (!startTime) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    
    const difference = startTime - currentTime;
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    }
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((difference % (1000 * 60)) / 1000),
      total: difference
    };
  };

  const getStatusBadge = (status) => {
    return <span className="badge badge-info badge-lg font-semibold mr-2">Upcoming</span>;
  };

  const getNextContest = () => {
    // Find the nearest upcoming contest
    const sortedContests = [...contests].sort((a, b) => a.startTime - b.startTime);
    return sortedContests.find(contest => contest.status === 'upcoming');
  };

  const nextContest = getNextContest();
  const upcomingContests = contests.filter(c => c.id !== nextContest?.id).sort((a,b) => a.startTime - b.startTime);

  // Date formatter for consistent display
  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: 'numeric', minute: 'numeric', hour12: true
  });

  // Get day name from day number
  const getDayName = (dayOfWeek) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayOfWeek];
  };

  return (
    <div className="min-h-screen flex flex-col bg-base-100 dark:bg-gray-950 text-base-content">
      <Navbar />
     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

        
        {/* Header Section - FIXED SIZE */}
        <div className="text-center mb-12 lg:mb-16">
          <div className="flex items-center justify-center mb-6">
            <LuTrophy className="text-primary text-4xl sm:text-5xl mr-4" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              Code & <span className="text-primary">Conquer</span>
            </h1>
          </div>
          <p className="text-base sm:text-lg text-base-content/70 max-w-2xl mx-auto leading-relaxed mb-8">
            Sharpen your algorithms, compete with a global community, and earn your place on the leaderboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/problems" className="btn btn-primary btn-md sm:btn-lg rounded-full px-6 sm:px-8 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition duration-300">
              <LuClipboardCheck className="mr-2" /> Start Practicing
            </Link>
            <Link to="/leaderboard" className="btn btn-outline btn-secondary btn-md sm:btn-lg rounded-full px-6 sm:px-8 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition duration-300">
              <LuAward className="mr-2" /> View Leaderboard
            </Link>
          </div>
        </div>

        {/* Next Contest Highlight */}
        {nextContest && (
          <div className="mb-12 lg:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-base-content mb-6 pb-3 border-b-2 border-primary inline-block">
              Live & Upcoming
            </h2>
            
            <div className="card lg:card-side bg-base-200 dark:bg-gray-800 shadow-xl border border-base-300 dark:border-gray-700">
              <div className="card-body p-6 md:p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl sm:text-3xl font-bold text-base-content leading-tight">
                      {nextContest.title}
                    </h3>
                    {getStatusBadge(nextContest.status)}
                  </div>
                  <ContestDetailRow 
                    icon={LuCalendar} 
                    label="Starts On" 
                    value={dateFormatter.format(new Date(nextContest.startTime))}
                    valueClass="text-primary"
                  />
                </div>

                <p className="text-base-content/90 text-base leading-relaxed mb-6">
                  {nextContest.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="border border-base-300 dark:border-gray-700 rounded-lg p-4 bg-base-100 dark:bg-gray-900 text-center">
                    <LuHourglass className="text-3xl text-warning mx-auto mb-2" />
                    <p className="text-sm text-base-content/70">Starts in</p>
                    <div className="font-mono text-xl font-bold text-warning">
                      {calculateTimeLeft(nextContest.startTime).days}d {' '}
                      {formatTime(calculateTimeLeft(nextContest.startTime).hours)}:
                      {formatTime(calculateTimeLeft(nextContest.startTime).minutes)}:
                      {formatTime(calculateTimeLeft(nextContest.startTime).seconds)}
                    </div>
                  </div>

                  <ContestDetailRow icon={LuUsers} label="Participants" value={0} valueClass="text-accent" />
                  <ContestDetailRow icon={LuClock} label="Duration" value={nextContest.duration} valueClass="text-info" />
                </div>

                <div className="card-actions justify-center lg:justify-end mt-4">
                  <Link 
                    to={`/contest/${nextContest.id}`} 
                    className="btn btn-primary btn-lg px-8 rounded-full transition-all duration-300 transform hover:-translate-y-1 shadow-lg-primary"
                  >
                    <LuClipboardCheck className="mr-2 text-xl" />
                    View Contest 
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upcoming Contests Grid */}
        {upcomingContests.length > 0 && (
          <div className="mb-12 lg:mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-base-content mb-6 pb-3 border-b-2 border-accent inline-block">
              More Upcoming Contests
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingContests.map((contest) => {
                const timeLeft = calculateTimeLeft(contest.startTime);
                
                return (
                  <div key={contest.id} className="card bg-base-200 dark:bg-gray-800 shadow-lg border border-base-300 dark:border-gray-700 hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300">
                    <div className="card-body p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="card-title text-lg font-bold text-base-content">{contest.title}</h4>
                        {getStatusBadge(contest.status)}
                      </div>
                      
                      <div className="space-y-3 mb-4">
                        <ContestDetailRow 
                          icon={LuCalendar} 
                          label="Starts On" 
                          value={dateFormatter.format(new Date(contest.startTime))}
                        />
                        <ContestDetailRow 
                          icon={LuHourglass} 
                          label="Starts in" 
                          value={
                            <span className="font-mono text-primary-focus">
                              {timeLeft.days}d {formatTime(timeLeft.hours)}:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
                            </span>
                          }
                        />
                        <ContestDetailRow icon={LuClock} label="Duration" value={contest.duration} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ContestsPage;