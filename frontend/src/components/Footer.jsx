import { Github, Twitter, Linkedin, Mail, Code2, ArrowRight, Heart, MapPin } from "lucide-react";
import { NavLink } from "react-router-dom";

function Footer() {
  return (
    <footer className="relative bg-base-200 text-base-content border-t border-base-300/50 overflow-hidden">
      
      {/* 1. Background Pattern (Subtle Tech Dots) */}
      <div className="absolute inset-0 z-0 opacity-5 pointer-events-none" 
        style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      </div>

      {/* 2. Top Gradient Line (The Glow) */}
      <div className="absolute top-0 left-0 w-full  'h-px' bg-linear-to-r from-transparent via-primary/50 to-transparent"></div>

      <div className="relative z-10 container mx-auto px-6 md:px-12 pt-16 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          
          {/* --- BRAND SECTION (Col Span 4) --- */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center space-x-2">
              <div className="bg-linear-to-br from-primary to-primary-focus p-2.5 rounded-xl shadow-lg shadow-primary/20">
                <Code2 className="text-primary-content w-6 h-6" />
              </div>
              <span className="text-2xl font-bold tracking-tight">
                Think<span className="text-primary">Code</span>
              </span>
            </div>
            <p className="text-base-content/70 leading-relaxed max-w-xs">
              The ultimate ecosystem for developers to learn, compete, and grow. Join the revolution of problem solvers.
            </p>
            
            {/* System Status Badge */}
           
          </div>

          {/* --- LINKS SECTION (Col Span 2 + 2) --- */}
          <div className="lg:col-span-2">
            <h3 className="font-bold text-base-content mb-6">Platform</h3>
            <ul className="space-y-4 text-sm">
              <li><NavLink to="/problems" className="text-base-content/60 hover:text-primary transition-colors duration-200">Problems</NavLink></li>
              <li><NavLink to="/contests" className="text-base-content/60 hover:text-primary transition-colors duration-200">Contests</NavLink></li>
              <li><NavLink to="/leaderboard" className="text-base-content/60 hover:text-primary transition-colors duration-200">Leaderboard</NavLink></li>
              <li><NavLink to="/visualizer" className="text-base-content/60 hover:text-primary transition-colors duration-200">Visualizer</NavLink></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-bold text-base-content mb-6">Company</h3>
            <ul className="space-y-4 text-sm">
              <li><NavLink to="/about" className="text-base-content/60 hover:text-primary transition-colors duration-200">About Us</NavLink></li>
              
              <li><NavLink to="/careers" className="text-base-content/60 hover:text-primary transition-colors duration-200">Careers <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded ml-1">Hiring</span></NavLink></li>
              <li><NavLink to="/contact" className="text-base-content/60 hover:text-primary transition-colors duration-200">Contact</NavLink></li>
            </ul>
          </div>

          {/* --- NEWSLETTER SECTION (Col Span 4) --- */}
          <div className="lg:col-span-4">
            <h3 className="font-bold text-base-content mb-4">Stay in the loop</h3>
            <p className="text-sm text-base-content/60 mb-4">
        Get the updates on.
            </p>
            
           

            {/* Social Icons */}
            <div className="flex gap-3 mt-6">
              {[
               
                { icon: Linkedin, href: "https://linkedin.com/in/deepak-yadav-660587296" },
                { icon: Mail, href: "mailto:dy.cseengineer@gmail.com" }
              ].map((social, idx) => (
                <a 
                  key={idx}
                  href={social.href}
                  target="_blank" 
                  rel="noreferrer"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-base-100 border border-base-300 text-base-content/70 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* --- BOTTOM BAR --- */}
        <div className="border-t border-base-300/60 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-base-content/50 text-center md:text-left">
            © {new Date().getFullYear()} ThinkCode Inc. All rights reserved.
          </p>
          
          <div className="flex items-center gap-6 text-sm text-base-content/50">
            <NavLink to="/privacy" className="hover:text-base-content transition-colors">Privacy</NavLink>
            <NavLink to="/terms" className="hover:text-base-content transition-colors">Terms</NavLink>
         
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;