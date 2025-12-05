import { Routes, Route, Navigate, useLocation } from "react-router";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Homepage from "./pages/Homepage";
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from "./authSlice";
import { useEffect } from "react";
import AdminPanel from "./components/AdminPanel";
import ProblemPage from "./pages/ProblemPage"
import Admin from "./pages/Admin";
import AdminVideo from "./components/AdminVideo"
import AdminDelete from "./components/AdminDelete"
import AdminUpload from "./components/AdminUpload"
import AdminUpdate from "./components/AdminUpdate";
import UpdateProblemForm from "./components/UpdateProblemForm";
import RegisterEmployee from "./components/RegisterEmployee"
import Problems from "./pages/problems";
import ProfilePage from "./components/ProfilePage/ProfilePage";
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import MySubmissions from "./components/AllSubmissionsPage";
import ContestPage from "./components/ContestPage";
import ContestDetailsPage from "./components/ContestDetailsPage";

import InterviewsPage from './pages/InterviewsPage';
import InterviewDetailsPage from './pages/InterviewDetailsPage';
import StartInterviewPage from "./pages/StartInterviewPage";
import AboutUs from './components/AboutUs';
import UserProblemsList from "./components/UserProblemsList";
import Leaderboard from "./components/Leaderboard";
import DSAVisualizer from "./components/DSAVisualizer";
import CarrierPage from "./components/Careerspage";
import ContactPage from "./components/ContactPage";
import ResetPassword from "./components/ResetPassword";
import ForgotPassword from "./components/ForgotPassword";

import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsOfService from "./components/TermsOfService";
function App(){
  
  const dispatch = useDispatch();
  const {isAuthenticated,user,loading} = useSelector((state)=>state.auth);
 const location = useLocation();

  // Check authentication on mount
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  // Allow Forgot and Reset Password pages to load instantly
  const isPublicRoute =
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  // Block private pages only while loading
  if (loading && !isPublicRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }
  return(
  <>
    <Routes>
      
      <Route path="/" element={<Homepage></Homepage>}></Route>
      <Route path="/problems" element={isAuthenticated ? <Problems></Problems>:<Navigate to="/signup" />}></Route>
      <Route path="/login" element={isAuthenticated?<Navigate to="/" />:<Login></Login>}></Route>
      <Route path="/signup" element={isAuthenticated?<Navigate to="/" />:<Signup></Signup>}></Route>
      <Route path="/admin/dashboard" element={isAuthenticated && user?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
      <Route path="/admin/create" element={isAuthenticated && user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />} />
      <Route path="/admin/delete" element={isAuthenticated && user?.role === 'admin' ? <AdminDelete /> : <Navigate to="/" />} />
      <Route path="/admin/video" element={isAuthenticated && user?.role === 'admin' ? <AdminVideo /> : <Navigate to="/" />} />
      <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />} />
      <Route path="/problem/:problemId" element={isAuthenticated ?<ProblemPage/>:<Navigate to="/signup" />}></Route>
      <Route path="/admin/update" element={isAuthenticated && user?.role === 'admin' ?<AdminUpdate></AdminUpdate> : <Navigate to="/" />} />
      <Route path="/admin/update/:id" element={isAuthenticated && user?.role === 'admin' ? <UpdateProblemForm /> : <Navigate to="/" />} />
      <Route path="/admin/register-employee" element={isAuthenticated && user?.role === 'admin' ?<RegisterEmployee /> : <Navigate to="/" />} />
      <Route path="/profile" element={isAuthenticated ? <ProfilePage></ProfilePage>:<Navigate to="/signup" />}></Route>
      <Route path="/submissions" element={isAuthenticated ? <MySubmissions></MySubmissions>:<Navigate to="/signup" />}></Route>
      <Route path="/contests" element={isAuthenticated ? <ContestPage></ContestPage>:<Navigate to="/signup" />}></Route>
      <Route path="/contest/:contestId" element={isAuthenticated?<ContestDetailsPage />:<Navigate to="/signup" />} /> 
      <Route path="/interviews" element={isAuthenticated ?<InterviewsPage /> :<Navigate to="/signup" />} />
      <Route path="/interview-details/:id" element={ isAuthenticated ? <InterviewDetailsPage />:<Navigate to="/signup" />} />
      <Route path="/start-interview/:id" element={isAuthenticated?<StartInterviewPage /> :<Navigate to="/signup" />} /> 
     
      <Route path="/my-problems/all" element={isAuthenticated ? <UserProblemsList></UserProblemsList>:<Navigate to="/signup" />}></Route>
      <Route path="/leaderboard" element={isAuthenticated ? <Leaderboard></Leaderboard> : <Navigate to="/signup" />}></Route>
      <Route path="/visualizer" element={isAuthenticated ?<DSAVisualizer></DSAVisualizer> : <Navigate to="/signup" />}></Route>

       <Route path="/about" element={<AboutUs></AboutUs>}></Route>
       <Route path="/careers" element={<CarrierPage></CarrierPage>}></Route>
       <Route path="/contact" element={<ContactPage></ContactPage>}></Route>
       <Route path="/forgot-password" element={<ForgotPassword />} />
       <Route path="/reset-password/:token" element={<ResetPassword />} />
       <Route path="/privacy" element={<PrivacyPolicy></PrivacyPolicy>}></Route>
       <Route path="/terms" element={<TermsOfService></TermsOfService>}></Route>
    </Routes>
  </>
  )
}

export default App;
