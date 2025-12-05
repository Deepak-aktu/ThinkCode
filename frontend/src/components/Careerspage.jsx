import React from 'react';
import Navbar from './Navbar'; 
import Footer from './Footer'; 
import { 
  BriefcaseIcon, 
  RocketLaunchIcon, 
  UserGroupIcon, 
  SparklesIcon,
  EnvelopeIcon 
} from '@heroicons/react/24/outline';

// --- UI Primitives (Matched to your UserProfile) ---
const cn = (...classes) => classes.filter(Boolean).join(' ');

const Card = ({ children, className }) => (
  <div className={cn(
    "bg-base-100 border border-base-300 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-8",
    className
  )}>
    {children}
  </div>
);

const CarrierPage = () => {
  return (
    <div className="min-h-screen bg-base-200/50 font-sans selection:bg-primary/20 flex flex-col">
      <Navbar />

      <main className="grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Header Section */}
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-base-content tracking-tight">
            Careers at <span className="text-primary">ThinkCode</span>
          </h1>
          <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
            We are on a mission to revolutionize how developers learn, practice, and master coding.
          </p>
        </div>

        {/* Main Status Card - The "No Jobs" Message */}
        <div className="max-w-3xl mx-auto mb-16">
          <Card className="text-center py-16 border-dashed border-2">
            <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <RocketLaunchIcon className="w-10 h-10 text-primary animate-pulse" />
            </div>
            
            <h2 className="text-2xl font-bold text-base-content mb-3">
              We are currently fully staffed
            </h2>
            
            <p className="text-base-content/60 max-w-md mx-auto mb-8 leading-relaxed">
              ThinkCode is currently in its early stages. We aren't hiring just yet, 
              but we are building something exciting. Keep sharpening your skills on the platform!
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-2 bg-base-200 rounded-lg text-sm font-medium text-base-content/70">
              <BriefcaseIcon className="w-5 h-5" />
              <span>0 Open Positions</span>
            </div>
          </Card>
        </div>

        {/* Culture / Values Section (Visual Filler) */}
        {/* This makes the page look professional even without jobs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="text-center p-6">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <SparklesIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Innovation First</h3>
            <p className="text-sm text-base-content/60">
              We value creative solutions to complex algorithmic problems.
            </p>
          </Card>

          <Card className="text-center p-6">
            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <UserGroupIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Community Driven</h3>
            <p className="text-sm text-base-content/60">
              Our growth is fueled by the developers who use our platform daily.
            </p>
          </Card>

          <Card className="text-center p-6">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <BriefcaseIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Future Growth</h3>
            <p className="text-sm text-base-content/60">
              We plan to expand our team as our user base grows globally.
            </p>
          </Card>
        </div>

        {/* Newsletter / Contact Placeholder */}
        <div className="max-w-xl mx-auto text-center">
          <h3 className="font-bold text-base-content mb-2">Want to know when we start hiring?</h3>
          <p className="text-sm text-base-content/60 mb-6">
            Follow us on social media or keep checking this page.
          </p>
          
          <a 
            href="mailto:dy.cseengineer@gmail.com" 
            className="btn btn-primary btn-outline gap-2 normal-case"
          >
            <EnvelopeIcon className="w-5 h-5" />
            Contact Team
          </a>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default CarrierPage;