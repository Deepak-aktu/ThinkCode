import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Sun,
  Moon,
  User,
  LogOut,
  Menu,
  X,
  Code,
  Trophy,
  ListOrdered,
  Brain,
  Bot,
  Gauge,
  Puzzle,
  Users,
  ScrollText,
  Settings,
  ChartBar
} from "lucide-react";
import { logoutUser } from "../authSlice";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // --- Theme Logic ---
  const getInitialTheme = () => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved) return saved;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  };

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  // --- Close Menu on Outside Click ---
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        const mobileMenu = document.getElementById("mobile-menu-drawer");
        // Close mobile menu if clicking outside of it
        if (isMenuOpen && mobileMenu && !mobileMenu.contains(event.target) && !event.target.closest('button[aria-label="toggle-menu"]')) {
           setIsMenuOpen(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
    setIsMenuOpen(false);
  };

  // --- Navigation Config ---
  const navLinks = [
    { name: "Problems", path: "/problems", icon: <ListOrdered size={18} /> },
    { name: "Contests", path: "/contests", icon: <Trophy size={18} /> },
    { name: "Leaderboard", path: "/leaderboard", icon: <ChartBar size={18} /> },
    { name: "Visualizer", path: "/visualizer", icon: <Brain size={18} /> },
    { name: "Interview AI", path: "/interviews", icon: <Bot size={18} /> },
  ];

  // --- Styles ---
  const desktopLinkStyles = ({ isActive }) =>
    `flex items-center gap-1.5 lg:gap-2 px-2 lg:px-3 py-2 rounded-full text-xs lg:text-sm font-semibold transition-all duration-300 whitespace-nowrap
     ${
       isActive
         ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
         : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
     }`;

  const mobileLinkStyles = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all duration-200
    ${
      isActive
        ? "bg-primary text-primary-content shadow-md"
        : "text-base-content/80 hover:bg-base-200"
    }`;

  return (
    <>
    <nav className="sticky top-0 z-50 w-full bg-base-100/80 backdrop-blur-md border-b border-base-200 transition-all duration-300 supports-backdrop-filter:bg-base-100/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* 1. Logo Section */}
          {/* 1. Logo Section */}
          <div className="shrink-0 flex items-center gap-2">
            <NavLink 
              to="/" 
              className="flex items-center gap-2 group"
              onClick={() => setIsMenuOpen(false)}
            >
             
               <Code size={24} className="text-primary transition-transform duration-300 group-hover:scale-110" />
              
              <span className="text-xl font-bold tracking-tight text-base-content">
                Think<span className="text-primary">Code</span>
              </span>
            </NavLink>
          </div>

          {/* 2. Desktop/Tablet Navigation (Hidden on Mobile) */}
          <div className="hidden md:flex items-center justify-center flex-1 px-4 lg:px-8">
            <div className="flex items-center space-x-1 lg:space-x-2">
              {navLinks.map((link) => (
                <NavLink key={link.name} to={link.path} className={desktopLinkStyles}>
                  <span className="hidden lg:inline">{link.icon}</span>
                  <span>{link.name}</span>
                </NavLink>
              ))}
            </div>
          </div>

          {/* 3. Right Side Actions */}
          <div className="flex items-center gap-2 lg:gap-3">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="btn btn-ghost btn-sm btn-circle text-base-content/70 hover:text-primary transition-colors"
              title="Toggle Theme"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Auth Logic (Desktop/Tablet) */}
            {user ? (
              <div className="dropdown dropdown-end relative" ref={dropdownRef}>
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar ring-2 ring-base-200 ring-offset-1 ring-offset-base-100 hover:ring-primary transition-all ml-1"
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden">
                    <img 
                      src={user.profilePicture || `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`} 
                      alt="Profile"
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>

                {/* Desktop Dropdown Menu */}
                <ul
                  tabIndex={0}
                  className="menu menu-sm dropdown-content mt-3 z-50 p-2 shadow-xl bg-base-100 rounded-2xl w-64 border border-base-200"
                >
                  <li className="mb-2 px-2 pt-2 pointer-events-none">
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="font-bold text-base-content truncate w-full">
                        {user.firstName} {user.lastName}
                      </span>
                      <span className="text-xs text-base-content/50 font-mono truncate w-full">
                        @{user.username || "user"}
                      </span>
                    </div>
                  </li>
                  
                  <div className="divider my-0"></div>

                  <li><NavLink to="/profile" className="py-2.5">My Profile</NavLink></li>
                  <li><NavLink to="/submissions" className="py-2.5"> Submissions</NavLink></li>
                  <li><NavLink to="/my-problems/all" className="py-2.5">My Problems</NavLink></li>

                  {user.role === "admin" && (
                    <>
                      <div className="divider my-0"></div>
                      <li className="menu-title px-2 py-1 mt-1 text-primary text-[10px] uppercase font-extrabold tracking-widest">Admin</li>
                      <li><NavLink to="/admin/dashboard" className="py-2"> Dashboard</NavLink></li>
                    
                    </>
                  )}

                  <div className="divider my-0"></div>

                  <li>
                    <button onClick={handleLogout} className="py-2.5 text-error hover:bg-error/10 hover:text-error">
                      <LogOut size={16} /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 pl-2">
                <NavLink
                  to="/login"
                  className="btn btn-ghost btn-sm normal-case font-medium text-base-content/70 hover:text-base-content"
                >
                  Log in
                </NavLink>
                <NavLink
                  to="/signup"
                  className="btn btn-primary btn-sm normal-case font-medium px-4 rounded-full shadow-md shadow-primary/20 hover:shadow-primary/40 transition-all"
                >
                  Sign up
                </NavLink>
              </div>
            )}

            {/* Mobile Menu Toggle - Visible on Mobile (<768px) */}
            <button
              aria-label="toggle-menu"
              className="md:hidden btn btn-ghost btn-circle text-base-content ml-1"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
    </nav>

    {/* 4. Mobile Menu Drawer (Overlay) */}
    <div
        id="mobile-menu-drawer"
        className={`md:hidden fixed inset-0 z-40 bg-base-100/95 backdrop-blur-xl transition-transform duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ top: "64px", height: "calc(100vh - 64px)" }}
      >
        <div className="flex flex-col h-full p-6 overflow-y-auto">
          
          {/* Main Nav Links */}
          <div className="space-y-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={mobileLinkStyles}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.icon}
                <span>{link.name}</span>
              </NavLink>
            ))}
          </div>

          <div className="divider"></div>

          {/* Mobile User & Admin Section */}
          {user ? (
            <div className="space-y-2">
          

              {/* User Links - RESTORED */}
              <NavLink to="/profile" className={mobileLinkStyles} onClick={() => setIsMenuOpen(false)}>
                My Profile
              </NavLink>
              <NavLink to="/submissions" className={mobileLinkStyles} onClick={() => setIsMenuOpen(false)}>
               Submissions
              </NavLink>
              <NavLink to="/my-problems/all" className={mobileLinkStyles} onClick={() => setIsMenuOpen(false)}>
               My Problems
              </NavLink>
              
              {/* Admin Links - RESTORED */}
              {user.role === "admin" && (
                 <div className="bg-base-200/50 rounded-xl p-2 mt-4">
                   <p className="text-xs font-bold text-primary px-4 uppercase mb-2 tracking-wider">Admin Controls</p>
                   <NavLink to="/admin/dashboard" className={mobileLinkStyles} onClick={() => setIsMenuOpen(false)}>
                       Dashboard
                   </NavLink>
                
                 </div>
              )}

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 mt-4 rounded-xl text-base font-medium text-error bg-error/10 hover:bg-error/20 transition-all"
              >
                <LogOut size={20} /> Logout
              </button>
            </div>
          ) : (
            /* Non-Auth Links */
            <div className="flex flex-col gap-3 mt-auto">
              <NavLink to="/login" className="btn btn-outline btn-block" onClick={() => setIsMenuOpen(false)}>Log in</NavLink>
              <NavLink to="/signup" className="btn btn-primary btn-block" onClick={() => setIsMenuOpen(false)}>Sign up</NavLink>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Navbar;