import React, { useEffect } from 'react';
import Navbar from './Navbar'; 
import Footer from './Footer'; 
import { 
  ScaleIcon, 
  UserIcon, 
  CodeBracketIcon, 
  NoSymbolIcon, 
  DocumentCheckIcon, 
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';

// --- UI Primitives (Consistent with your project) ---
const cn = (...classes) => classes.filter(Boolean).join(' ');

const Card = ({ children, className, noPadding = false }) => (
  <div className={cn(
    "bg-base-100 border border-base-300 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300",
    noPadding ? "" : "p-6 sm:p-8",
    className
  )}>
    {children}
  </div>
);

const SectionTitle = ({ icon: Icon, title }) => (
  <h2 className="text-xl font-bold text-base-content flex items-center gap-3 mb-4">
    <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
      <Icon className="w-5 h-5" />
    </div>
    {title}
  </h2>
);

const TermsOfService = () => {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const lastUpdated = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-base-200/50 font-sans selection:bg-secondary/20">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header Section */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-base-100 rounded-full shadow-sm border border-base-200 mb-2">
            <ScaleIcon className="w-8 h-8 text-secondary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-base-content tracking-tight">
            Terms of Service
          </h1>
          <p className="text-lg text-base-content/60 max-w-2xl mx-auto">
            Please read these terms carefully before using the ThinkCode platform.
          </p>
          <div className="text-sm font-medium text-base-content/40 uppercase tracking-wider">
            Last Updated: {lastUpdated}
          </div>
        </div>

        <div className="space-y-8">
          
          {/* 1. Acceptance of Terms */}
          <Card>
            <SectionTitle icon={DocumentCheckIcon} title="1. Acceptance of Terms" />
            <p className="text-base-content/80 leading-relaxed">
              By accessing or using <strong>ThinkCode</strong> ("the Service"), you agree to be bound by these Terms. 
              If you disagree with any part of the terms, then you may not access the Service. These Terms apply to all visitors, 
              users, and others who access or use the Service.
            </p>
          </Card>

          {/* 2. User Accounts */}
          <Card>
            <SectionTitle icon={UserIcon} title="2. User Accounts" />
            <div className="space-y-4 text-base-content/80">
              <p>
                When you create an account with us, you must provide information that is accurate, complete, and current at all times. 
                Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.
              </p>
              <div className="bg-base-200/50 p-4 rounded-xl border border-base-300/50">
                <ul className="list-disc pl-5 space-y-2 marker:text-secondary">
                  <li>You are responsible for safeguarding the password that you use to access the Service.</li>
                  <li>You agree not to disclose your password to any third party.</li>
                  <li>You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* 3. Code Submissions & Content */}
          <Card>
            <SectionTitle icon={CodeBracketIcon} title="3. Content & Code Submissions" />
            <p className="text-base-content/80 mb-4">
              ThinkCode allows you to post, link, store, share and otherwise make available certain information, text, graphics, or code ("Content").
            </p>
            
            <h3 className="font-bold text-base-content mt-4 mb-2">Your Rights</h3>
            <p className="text-base-content/80 mb-4">
              You retain all of your ownership rights in your Content. However, by submitting code to ThinkCode, you grant us a worldwide, 
              non-exclusive, royalty-free license to use, reproduce, modify, perform, display, and distribute such Content in connection with the Service (e.g., running your code against test cases).
            </p>

            <h3 className="font-bold text-base-content mt-4 mb-2">Content Restrictions</h3>
            <p className="text-base-content/80">
              You represent and warrant that the Content is yours (you own it) or you have the right to use it and grant us the rights and license as provided in these Terms.
            </p>
          </Card>

          {/* 4. Prohibited Conduct */}
          <Card>
            <SectionTitle icon={NoSymbolIcon} title="4. Prohibited Conduct" />
            <p className="text-base-content/80 mb-4">
              You agree not to use the Service for any of the following:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3 bg-error/5 rounded-lg border border-error/10">
                <div className="w-1.5 h-1.5 rounded-full bg-error mt-2"></div>
                <span className="text-sm text-base-content/70">Reverse engineering or attempting to extract the source code of the platform.</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-error/5 rounded-lg border border-error/10">
                <div className="w-1.5 h-1.5 rounded-full bg-error mt-2"></div>
                <span className="text-sm text-base-content/70">Submitting malicious code designed to crash the execution environment.</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-error/5 rounded-lg border border-error/10">
                <div className="w-1.5 h-1.5 rounded-full bg-error mt-2"></div>
                <span className="text-sm text-base-content/70">Plagiarism or copying solutions from other users during contests.</span>
              </div>
              <div className="flex items-start gap-3 p-3 bg-error/5 rounded-lg border border-error/10">
                <div className="w-1.5 h-1.5 rounded-full bg-error mt-2"></div>
                <span className="text-sm text-base-content/70">Automated scraping of problem data or user profiles.</span>
              </div>
            </div>
          </Card>

          {/* 5. Termination */}
          <Card>
            <SectionTitle icon={ExclamationTriangleIcon} title="5. Termination" />
            <p className="text-base-content/80 leading-relaxed">
              We may terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever, 
              including without limitation if you breach the Terms. All provisions of the Terms which by their nature should survive termination 
              shall survive termination, including, without limitation, ownership provisions, warranty disclaimers, indemnity, and limitations of liability.
            </p>
          </Card>

          {/* 6. Disclaimer */}
          <Card className="bg-base-200/30 border-dashed">
            <h3 className="text-lg font-bold text-base-content mb-2 uppercase tracking-wide">Disclaimer</h3>
            <p className="text-sm text-base-content/60 italic">
              The Service is provided on an "AS IS" and "AS AVAILABLE" basis. The Service is provided without warranties of any kind, 
              whether express or implied, including, but not limited to, implied warranties of merchantability, fitness for a particular 
              purpose, non-infringement or course of performance. ThinkCode does not warrant that the Service will function uninterrupted, 
              secure, or available at any particular time or location.
            </p>
          </Card>

          {/* Contact Section */}
          <div className="bg-base-100 border border-base-300 rounded-2xl p-8 text-center">
            <h3 className="text-2xl font-bold mb-2">Questions about the Terms?</h3>
            <p className="mb-6 text-base-content/60">
              If you have any feedback or questions regarding our terms of service, please contact us.
            </p>
           
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TermsOfService;