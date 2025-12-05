import React, { useEffect } from 'react';
import Navbar from './Navbar'; 
import Footer from './Footer';
import { 
  ShieldCheckIcon, 
  LockClosedIcon, 
  EyeIcon, 
  ServerStackIcon, 
  UserGroupIcon, 
  DocumentTextIcon 
} from '@heroicons/react/24/outline';

// --- UI Primitives (Reused from your project to ensure consistency) ---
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
    <div className="p-2 bg-primary/10 rounded-lg text-primary">
      <Icon className="w-5 h-5" />
    </div>
    {title}
  </h2>
);

const PrivacyPolicy = () => {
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
    <div className="min-h-screen bg-base-200/50 font-sans selection:bg-primary/20">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header Section */}
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-base-100 rounded-full shadow-sm border border-base-200 mb-2">
            <ShieldCheckIcon className="w-8 h-8 text-success" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-base-content tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-lg text-base-content/60 max-w-2xl mx-auto">
            We value your trust. Here is a clear explanation of how ThinkCode handles your data, code, and privacy.
          </p>
          <div className="text-sm font-medium text-base-content/40 uppercase tracking-wider">
            Last Updated: {lastUpdated}
          </div>
        </div>

        <div className="space-y-8">
          
          {/* Introduction Card */}
          <Card>
            <p className="text-base-content/80 leading-relaxed">
              At <strong>ThinkCode</strong>, we are committed to protecting your personal information and your right to privacy. 
              This policy outlines our practices regarding the data we collect when you use our coding platform, 
              participate in challenges, or interact with our community features. By using ThinkCode, you agree to the collection and use of information in accordance with this policy.
            </p>
          </Card>

          {/* 1. Information We Collect */}
          <Card>
            <SectionTitle icon={DocumentTextIcon} title="1. Information We Collect" />
            <div className="space-y-4 text-base-content/80">
              <p>We collect information that helps us provide a seamless coding experience:</p>
              <ul className="list-disc pl-5 space-y-2 marker:text-primary">
                <li>
                  <strong className="text-base-content">Account Information:</strong> When you register, we collect your name, username, email address, and password (encrypted).
                </li>
                <li>
                  <strong className="text-base-content">Profile Data:</strong> Optional information you provide, such as your bio, social links (GitHub, LinkedIn), and profile picture.
                </li>
                <li>
                  <strong className="text-base-content">Usage Data & Code:</strong> We store the code solutions you submit, your problem-solving statistics, streaks, and achievement badges to track your progress on the leaderboards.
                </li>
                <li>
                  <strong className="text-base-content">Technical Data:</strong> IP address, browser type, and device information for security and optimization purposes.
                </li>
              </ul>
            </div>
          </Card>

          {/* 2. How We Use Your Data */}
          <Card>
            <SectionTitle icon={ServerStackIcon} title="2. How We Use Your Data" />
            <div className="grid md:grid-cols-2 gap-6 mt-4">
              <div className="bg-base-200/50 p-4 rounded-xl">
                <h3 className="font-bold text-base-content mb-2">Service Provision</h3>
                <p className="text-sm text-base-content/70">
                  To execute your code submissions, track your solved problems, maintain your daily streaks, and generate your activity heatmaps.
                </p>
              </div>
              <div className="bg-base-200/50 p-4 rounded-xl">
                <h3 className="font-bold text-base-content mb-2">Community Features</h3>
                <p className="text-sm text-base-content/70">
                  To display your public profile, rank, and badges to other users on the platform (unless you set your profile to private).
                </p>
              </div>
              <div className="bg-base-200/50 p-4 rounded-xl">
                <h3 className="font-bold text-base-content mb-2">Platform Security</h3>
                <p className="text-sm text-base-content/70">
                  To detect and prevent fraud, abuse, or security incidents, and to ensure the integrity of our coding challenges.
                </p>
              </div>
              <div className="bg-base-200/50 p-4 rounded-xl">
                <h3 className="font-bold text-base-content mb-2">Communication</h3>
                <p className="text-sm text-base-content/70">
                  To send you updates about your account, security alerts, or new features (you can opt-out of marketing emails).
                </p>
              </div>
            </div>
          </Card>

          {/* 3. Third-Party Services */}
          <Card>
            <SectionTitle icon={UserGroupIcon} title="3. Third-Party Services" />
            <p className="text-base-content/80 mb-4">
              We may share data with trusted third-party service providers to help us operate our business. These partners are bound by confidentiality agreements:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-base-200 text-base-content/60 uppercase tracking-wide">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">Service Type</th>
                    <th className="px-4 py-3 rounded-r-lg">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200">
                  <tr>
                    <td className="px-4 py-3 font-medium">Cloud Storage (e.g., Cloudinary)</td>
                    <td className="px-4 py-3 text-base-content/70">Storing and serving user profile images securely.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">Hosting Providers</td>
                    <td className="px-4 py-3 text-base-content/70">Hosting our database and backend infrastructure.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">Analytics</td>
                    <td className="px-4 py-3 text-base-content/70">Analyzing aggregate user behavior to improve site performance.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          {/* 4. Data Security */}
          <Card>
            <SectionTitle icon={LockClosedIcon} title="4. Data Security" />
            <p className="text-base-content/80 leading-relaxed">
              We implement industry-standard security measures to protect your data. Your passwords are hashed before storage. 
              We use HTTPS encryption for data in transit. However, no method of transmission over the Internet is 100% secure, 
              and we cannot guarantee absolute security.
            </p>
          </Card>

          {/* 5. Your Rights */}
          <Card>
            <SectionTitle icon={EyeIcon} title="5. Your Rights" />
            <p className="text-base-content/80 mb-4">
              Depending on your location, you have certain rights regarding your personal information:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-base-content/80 marker:text-primary">
              <li><strong>Access:</strong> You can view your profile data and submission history directly through your dashboard.</li>
              <li><strong>Correction:</strong> You can edit your profile details and update your code submissions at any time.</li>
              <li><strong>Deletion:</strong> You may request the deletion of your account and associated data by contacting support.</li>
              <li><strong>Portability:</strong> You may request a copy of your data in a machine-readable format.</li>
            </ul>
          </Card>

          {/* Contact Section */}
          <div className="bg-primary text-primary-content rounded-2xl p-8 text-center shadow-lg">
            <h3 className="text-2xl font-bold mb-2">Have questions about your privacy?</h3>
            <p className="mb-6 opacity-90">
              If you have any questions or concerns about this policy, please do not hesitate to reach out to us.
            </p>
            <a 
              href="mailto:dy.cseengineer@gmail.com" 
              className="btn btn-secondary shadow-md hover:scale-105 transition-transform"
            >
              Contact Support
            </a>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;