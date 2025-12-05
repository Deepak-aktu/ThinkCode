import React, { useState, useEffect, useCallback } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import CalendarHeatmap from "../CalendarHeatmap";
import { GlobeAltIcon } from "@heroicons/react/24/outline";

import Footer from "../Footer";
import Navbar from '../Navbar';
import SettingsModal from '../SettingsModal';
import { useDispatch, useSelector } from 'react-redux'; 
import { updateUserProfile } from '../../authSlice';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  Title,
  Filler
} from 'chart.js';
import {
  TrophyIcon,
  ArrowTrendingUpIcon,
  CodeBracketIcon,
  ClockIcon,
  CalendarDaysIcon,
  MapPinIcon,
  BriefcaseIcon,
  CameraIcon,
  FireIcon,
  BoltIcon,
  TrashIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  LinkIcon
} from '@heroicons/react/24/solid';
import axiosClient from '../../utils/axiosClient';
import axios from 'axios';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  Title,
  Filler
);

// --- UI Primitives ---

const cn = (...classes) => classes.filter(Boolean).join(' ');

const Card = ({ children, className, noPadding = false }) => (
  <div className={cn(
    "bg-base-100 border border-base-300 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300",
    noPadding ? "" : "p-6",
    className
  )}>
    {children}
  </div>
);

const Badge = ({ children, color = "primary" }) => {
  const colors = {
    primary: "bg-primary/10 text-primary border-primary/20",
    success: "bg-success/10 text-success border-success/20",
    warning: "bg-warning/10 text-warning border-warning/20",
    error: "bg-error/10 text-error border-error/20",
    neutral: "bg-base-200 text-base-content/70 border-base-300",
  };
  return (
    <span className={cn("px-2.5 py-0.5 rounded-md text-xs font-medium border", colors[color])}>
      {children}
    </span>
  );
};

// --- Chart Configurations ---
const commonChartOptions = (theme) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
      titleColor: theme === 'dark' ? '#f3f4f6' : '#111827',
      bodyColor: theme === 'dark' ? '#d1d5db' : '#4b5563',
      borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
      borderWidth: 1,
      padding: 10,
      cornerRadius: 8,
      displayColors: true,
      usePointStyle: true,
    }
  },
  scales: {
    x: { 
      grid: { display: false }, 
      ticks: { font: { size: 10 }, color: theme === 'dark' ? '#9ca3af' : '#6b7280' } 
    },
    y: { 
      display: false, 
      grid: { display: false } 
    }
  }
});

const UserProfile = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState('light');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [uploadingProfilePic, setUploadingProfilePic] = useState(false);
  
  // --- STATE FOR SETTINGS ---
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const dispatch = useDispatch();
  // Get user data from Redux store
  const reduxUser = useSelector(state => state.auth.user);

  // --- Theme & Data Fetching ---
  useEffect(() => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    setTheme(currentTheme);
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') setTheme(document.documentElement.getAttribute('data-theme'));
      });
    });
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  // Merge Redux state with fetched data
  useEffect(() => {
    if (userData && reduxUser) {
      setUserData(prev => ({
        ...prev,
        user: {
          ...prev.user,
          // Update with latest Redux state
          firstName: reduxUser.firstName,
          lastName: reduxUser.lastName,
          username: reduxUser.username,
          bio: reduxUser.bio,
          socialLinks: reduxUser.socialLinks,
          profilePicture: reduxUser.profilePicture,
          profilePicturePublicId: reduxUser.profilePicturePublicId
        }
      }));
    }
  }, [reduxUser]);

  const fetchData = useCallback(async (year = selectedYear) => {
    setLoading(true);
    try {
      const response = await axiosClient.get(`/user/profile?year=${year}`);
      
      // Merge with Redux user data
      setUserData({
        ...response.data,
        user: {
          ...response.data.user,
          // Override with latest from Redux if available
          ...(reduxUser && {
            firstName: reduxUser.firstName,
            lastName: reduxUser.lastName,
            username: reduxUser.username,
            bio: reduxUser.bio,
            socialLinks: reduxUser.socialLinks,
            profilePicture: reduxUser.profilePicture,
            profilePicturePublicId: reduxUser.profilePicturePublicId
          })
        }
      });
      
      setSelectedYear(year);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load profile");
    } finally {
      setLoading(false);
    }
  }, [selectedYear, reduxUser]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // --- Helper for Year Change ---
  const handleYearChange = (year) => {
    setSelectedYear(year);
    fetchData(year);
  };

  // --- Image Handlers ---
  const handleProfilePictureUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validation
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploadingProfilePic(true);
    try {
      // 1. Get Signature
      const signatureResponse = await axiosClient.get('/profile/picture/upload');
      const { signature, timestamp, public_id, api_key, upload_url } = signatureResponse.data;

      // 2. Upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('signature', signature);
      formData.append('timestamp', timestamp);
      formData.append('public_id', public_id);
      formData.append('api_key', api_key);

      const uploadResponse = await axios.post(upload_url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const cloudinaryResult = uploadResponse.data;

      // 3. Save URL to Backend
      const saveResponse = await axiosClient.post('/profile/picture/save', {
        secureUrl: cloudinaryResult.secure_url,
        cloudinaryPublicId: cloudinaryResult.public_id,
      });

      // 4. Update State immediately
      setUserData(prev => ({
        ...prev,
        user: {
          ...prev.user,
          profilePicture: saveResponse.data.user.profilePicture,
          profilePicturePublicId: saveResponse.data.user.profilePicturePublicId
        }
      }));
      
      dispatch(updateUserProfile({
        profilePicture: saveResponse.data.user.profilePicture,
        profilePicturePublicId: saveResponse.data.user.profilePicturePublicId
      }));
      
      alert("Profile picture updated successfully!");
      

    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert('Failed to upload profile picture. Check console for details.');
    } finally {
      setUploadingProfilePic(false);
      event.target.value = ''; // Reset input
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Are you sure you want to delete your profile picture?')) return;

    try {
      await axiosClient.delete('/profile/picture');
      setUserData(prev => ({
        ...prev,
        user: {
          ...prev.user,
          profilePicture: undefined,
          profilePicturePublicId: undefined
        }
      }));

      dispatch(updateUserProfile({
        profilePicture: undefined,
        profilePicturePublicId: undefined
      }));
      
    } catch (error) {
      console.error('Error deleting profile picture:', error);
      alert('Failed to delete profile picture.');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-base-100"><span className="loading loading-dots loading-lg text-primary"></span></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-error">{error}</div>;
  if (!userData) return <div className="min-h-screen flex items-center justify-center">No user data found</div>;

  // --- Data Prep ---
  const totalEasyInDb = userData.totalGlobalQuestions?.easy ?? 0;
  const totalMediumInDb = userData.totalGlobalQuestions?.medium ?? 0;
  const totalHardInDb = userData.totalGlobalQuestions?.hard ?? 0;
  
  // Calculate percentages 
  const easyPct = totalEasyInDb > 0 ? Math.round((userData.problemSolvedCounts.easy / totalEasyInDb) * 100) : 0;
  const mediumPct = totalMediumInDb > 0 ? Math.round((userData.problemSolvedCounts.medium / totalMediumInDb) * 100) : 0;
  const hardPct = totalHardInDb > 0 ? Math.round((userData.problemSolvedCounts.hard / totalHardInDb) * 100) : 0;

  // Activity Line Data
  const activityData = {
    labels: userData.recentActivity?.map(i => i.date) || [],
    datasets: [{
      label: 'Total Solved',
      data: userData.recentActivity?.map(i => i.easy + i.medium + i.hard) || [],
      borderColor: theme === 'dark' ? '#3b82f6' : '#2563eb',
      backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(37, 99, 235, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 2,
    }]
  };

  // Bar Chart Data (Trend)
  const submissionsPerMonth = {};
  Object.entries(userData.calendarHeatmapData || {}).forEach(([date, count]) => {
    const month = new Date(date).toLocaleString('en-US', { month: 'short' });
    submissionsPerMonth[month] = (submissionsPerMonth[month] || 0) + count;
  });

  const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendLabels = monthOrder.filter(m => submissionsPerMonth[m] !== undefined); 
  const trendValues = trendLabels.map(m => submissionsPerMonth[m] || 0);

  const trendData = {
    labels: trendLabels.length > 0 ? trendLabels : monthOrder,
    datasets: [{
      label: 'Submissions',
      data: trendLabels.length > 0 ? trendValues : Array(12).fill(0),
      backgroundColor: theme === 'dark' ? '#8b5cf6' : '#7c3aed',
      borderRadius: 4,
      barThickness: 12,
    }]
  };

  const languageData = {
    labels: userData.languageDistribution?.map(l => l.name) || [],
    datasets: [{
      data: userData.languageDistribution?.map(l => l.value) || [],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      borderWidth: 0,
      cutout: '85%',
    }]
  };
  

  return (
    <div className="min-h-screen bg-base-200/50 font-sans selection:bg-primary/20">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          
          {/* === Left Column: Profile & Bio === */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-24 space-y-6">
             <div className="card bg-base-100 shadow-sm border border-base-200 overflow-hidden">
    
    <div className="flex flex-col items-center pt-8 pb-2 px-6">
      
      {/* --- AVATAR SECTION --- */}
      <div className="relative group mb-4">
        {/* The Image */}
        <div className="w-28 h-28 rounded-full p-1 border-2 border-base-200 bg-base-100 relative overflow-visible">
          <img 
            src={userData?.user?.profilePicture || `https://ui-avatars.com/api/?name=${userData?.user?.firstName || 'User'}+${userData?.user?.lastName || ''}&background=0D8ABC&color=fff`} 
            alt="Profile" 
            className="w-full h-full rounded-full object-cover"
          />

          {/* DELETE BUTTON (Only shows if user has a profile picture) */}
          {userData?.user?.profilePicture && (
            <button 
              onClick={handleDeleteProfilePicture}
              className="absolute -top-1 -right-2 bg-base-100 text-error border border-base-200 p-1.5 rounded-full shadow-sm hover:bg-red-50 hover:scale-110 transition-all z-20"
              title="Remove Profile Photo"
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        
        {/* UPLOAD OVERLAY (Only visible on hover over the face) */}
        <label 
          htmlFor="profileUploadInput"
          className="absolute inset-0 flex items-center justify-center bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all cursor-pointer z-10 m-1"
        >
          <CameraIcon className="w-6 h-6" />
          <span className="sr-only">Change Photo</span>
        </label>
        <input id="profileUploadInput" type="file" accept="image/*" onChange={handleProfilePictureUpload} className="hidden" />
      </div>

      {/* --- NAME & INFO --- */}
      <h2 className="text-xl font-bold text-base-content text-center">
        {userData?.user?.firstName || 'User'} {userData?.user?.lastName || ''}
      </h2>
      
      <div className="flex items-center gap-2 mt-1 mb-4">
        <span className="text-sm text-base-content/60 font-mono">@{userData?.user?.username || 'thinkcoder'}</span>
        <span className="badge badge-sm badge-neutral">Rank #{userData?.rank || 'N/A'}</span>
      </div>

      {/* --- BIO --- */}
      {userData?.user?.bio && (
        <p className="text-sm text-center text-base-content/70 italic leading-relaxed mb-5 px-2">
          "{userData.user.bio}"
        </p>
      )}

      {/* --- SOCIALS --- */}
      <div className="flex gap-4 mb-6">
        {userData?.user?.socialLinks?.github && (
          <a href={userData.user.socialLinks.github} target="_blank" rel="noreferrer" className="text-base-content/40 hover:text-black transition-colors">
            <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="Github" className="w-5 h-5" />
          </a>
        )}
        {userData?.user?.socialLinks?.linkedin && (
          <a href={userData.user.socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-base-content/40 hover:text-blue-600 transition-colors">
            <img src="https://www.svgrepo.com/show/448234/linkedin.svg" alt="LinkedIn" className="w-5 h-5" />
          </a>
        )}
        {userData?.user?.socialLinks?.website && (
          <a href={userData.user.socialLinks.website} target="_blank" rel="noreferrer" className="text-base-content/40 hover:text-primary transition-colors">
            <GlobeAltIcon className="w-5 h-5" />
          </a>
        )}
      </div>

      {/* --- ACTION BUTTONS (Edit + Settings) --- */}
      <div className="grid grid-cols-2 gap-3 w-full mb-2">
        <button 
          onClick={() => document.getElementById('profileUploadInput')?.click()}
          className="btn btn-sm btn-outline border-base-300 hover:border-base-content hover:bg-base-content hover:text-base-100 font-medium"
        >
          Edit Profile
        </button>
        
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="btn btn-sm btn-active btn-ghost bg-base-200/60 hover:bg-base-200 text-base-content/80  hover:text-base-100 font-medium"
        >
          <Cog6ToothIcon className="w-4 h-4 mr-1"/>
          Settings
        </button>
      </div>
    </div>

    {/* --- STATS FOOTER --- */}
    <div className="bg-base-200/50 border-t border-base-200 mt-2">
      <div className="grid grid-cols-3 divide-x divide-base-200/60 py-4">
        <div className="text-center">
          <div className="text-lg font-extrabold text-base-content">{userData?.totalProblemsSolved || 0}</div>
          <div className="text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Solved</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-extrabold text-warning flex items-center justify-center gap-1">
             {userData?.currentStreak || 0}
          </div>
          <div className="text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Streak</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-extrabold text-success">{userData?.acceptanceRate || '0'}%</div>
          <div className="text-[10px] font-bold text-base-content/40 uppercase tracking-wider">Rate</div>
        </div>
      </div>
      
      <div className="text-center pb-3 pt-1 text-[11px] text-base-content/30 flex justify-center items-center gap-1">
         <CalendarDaysIcon className="w-3 h-3"/>
         Joined {new Date(userData?.user?.joinDate || Date.now()).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
      </div>
    </div>
  </div>

              {/* Languages Card */}
              <Card className="space-y-4">
                <h3 className="font-bold text-base-content/80 flex items-center gap-2">
                  <CodeBracketIcon className="w-4 h-4" /> Languages
                </h3>
                <div className="h-32 relative">
                  <Doughnut data={languageData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold text-base-content/20">{userData?.languageDistribution?.length || 0}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {userData?.languageDistribution?.map((lang, i) => (
                    <div key={lang.name} className="flex items-center gap-1 text-xs text-base-content/70 bg-base-200 px-2 py-1 rounded-full">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: languageData.datasets[0].backgroundColor[i] }}></span>
                      {lang.name}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* === Right Column: Main Dashboard === */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            
            {/* 1. Highlight Stats (Solved Progress) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="col-span-2 flex flex-col justify-between relative overflow-hidden">
                <div className="flex justify-between items-start z-10">
                  <div>
                    <p className="text-sm font-medium text-base-content/60">Problem Solving</p>
                    <h2 className="text-3xl font-bold mt-1">{userData?.totalProblemsSolved || 0} <span className="text-lg text-base-content/40 font-normal">solved</span></h2>
                  </div>
                  <BoltIcon className="w-8 h-8 text-yellow-400" />
                </div>
                <div className="mt-6 space-y-3 z-10">
                   {/* Easy Progress */}
                   <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-success">Easy</span>
                        <span className="text-base-content/50">
                            {userData?.problemSolvedCounts?.easy || 0} / {totalEasyInDb}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-base-200 rounded-full overflow-hidden">
                        <div className="h-full bg-success transition-all duration-1000" style={{ width: `${easyPct}%` }}></div>
                      </div>
                   </div>
                   
                   {/* Medium Progress */}
                   <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-warning">Medium</span>
                        <span className="text-base-content/50">
                           {userData?.problemSolvedCounts?.medium || 0} / {totalMediumInDb}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-base-200 rounded-full overflow-hidden">
                        <div className="h-full bg-warning transition-all duration-1000" style={{ width: `${mediumPct}%` }}></div>
                      </div>
                   </div>
                   
                   {/* Hard Progress */}
                   <div className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-error">Hard</span>
                        <span className="text-base-content/50">
                           {userData?.problemSolvedCounts?.hard || 0} / {totalHardInDb}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-base-200 rounded-full overflow-hidden">
                        <div className="h-full bg-error transition-all duration-1000" style={{ width: `${hardPct}%` }}></div>
                      </div>
                   </div>
                </div>
              </Card>

              <Card className="bg-linear-to-br from-base-100 to-base-200 flex flex-col items-center justify-center text-center border-orange-500/20">
                <div className="p-4 bg-orange-500/10 rounded-full mb-3 animate-pulse">
                  <FireIcon className="w-8 h-8 text-orange-500" />
                </div>
                <h2 className="text-4xl font-black text-base-content">{userData?.currentStreak || 0}</h2>
                <p className="text-sm font-semibold text-base-content/50 uppercase tracking-wide mt-1">Day Streak</p>
                <p className="text-xs text-base-content/40 mt-2">Longest: {userData?.longestStreak || 0} days</p>
              </Card>
            </div>

            {/* 2. Activity Heatmap */}
            <Card className="p-6 flex flex-col">
               <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold text-base-content/80">Activity Map</h3>
                   {/* <select 
                    className="select select-xs select-bordered"
                    value={selectedYear}
                    onChange={(e) => handleYearChange(parseInt(e.target.value))}
                   >
                     {userData?.availableYears?.map(y => <option key={y} value={y}>{y}</option>)}
                   </select> */}
                </div>
                <div className="grow flex items-center justify-center bg-base-200/30 rounded-xl p-2 overflow-x-auto">
                   <div className="min-w-[600px] w-full">
                     <CalendarHeatmap 
                        data={userData?.calendarHeatmapData || {}} 
                        year={selectedYear} 
                      />
                   </div>
                </div>
            </Card>

            {/* 3. Charts Row (Line + Bar) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Line Chart */}
              <Card>
                <h3 className="font-bold text-base-content/80 mb-4 flex items-center gap-2">
                  <ArrowTrendingUpIcon className="w-4 h-4 text-primary" /> Activity (30 Days)
                </h3>
                <div className="h-48">
                  <Line data={activityData} options={commonChartOptions(theme)} />
                </div>
              </Card>
              
              {/* Bar Chart */}
              <Card>
                <h3 className="font-bold text-base-content/80 mb-4 flex items-center gap-2">
                  <ChartBarIcon className="w-4 h-4 text-secondary" /> Submissions Trend
                </h3>
                <div className="h-48">
                  <Bar data={trendData} options={commonChartOptions(theme)} />
                </div>
              </Card>
            </div>

            {/* 4. Recent Submissions */}
            <Card noPadding className="overflow-hidden">
              <div className="p-4 border-b border-base-200 flex justify-between items-center bg-base-100/50 backdrop-blur-sm">
                 <h3 className="font-bold text-base-content/80 flex items-center gap-2">
                    <ClockIcon className="w-5 h-5 text-base-content/40" /> Recent Submissions
                 </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-base-200/40 text-xs uppercase tracking-wider text-base-content/50 border-b border-base-200">
                      <th className="px-6 py-3 font-semibold">Problem</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">Lang</th>
                      <th className="px-6 py-3 font-semibold">Time</th>
                      <th className="px-6 py-3 font-semibold text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-base-200">
                    {userData?.recentSubmissionTable?.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-base-200/30 transition-colors group">
                        <td className="px-6 py-3.5">
                          <span className="font-medium text-base-content text-sm group-hover:text-primary transition-colors cursor-pointer">
                            {sub.problemTitle}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                           {sub.status.toLowerCase() === 'accepted' ? (
                             <Badge color="success">Accepted</Badge>
                           ) : sub.status.toLowerCase() === 'pending' ? (
                             <Badge color="warning">Pending</Badge>
                           ) : (
                             <Badge color="error">Rejected</Badge>
                           )}
                        </td>
                        <td className="px-6 py-3.5 text-xs font-mono text-base-content/70">
                          {sub.language}
                        </td>
                        <td className="px-6 py-3.5 text-xs font-mono text-base-content/60">
                          {sub.runtime}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-base-content/50 text-right">
                          {sub.date}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* 5. Achievements */}
            <div>
              <h3 className="font-bold text-base-content/80 mb-3 flex items-center gap-2">
                 <TrophyIcon className="w-5 h-5 text-warning" /> Earned Badges
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {userData?.achievements?.map((ach) => (
                  <div key={ach.id} className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all",
                    ach.earned 
                      ? "bg-base-100 border-base-300 shadow-sm" 
                      : "bg-base-200/50 border-transparent opacity-60 grayscale"
                  )}>
                    <div className="w-10 h-10 rounded-lg bg-base-200 flex items-center justify-center shrink-0">
                      <TrophyIcon className={cn("w-6 h-6", ach.earned ? "text-yellow-500" : "text-base-content/30")} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-sm truncate">{ach.name}</p>
                      <p className="text-xs text-base-content/60 truncate">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
      
      {/* SETTINGS MODAL INTEGRATION */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        userData={userData?.user}
        onUpdateSuccess={(updatedUser) => {
          setUserData(prev => ({ 
            ...prev, 
            user: { ...prev.user, ...updatedUser } 
          }));
        }}
      />

      <Footer />
    </div>
  );
};

export default UserProfile;