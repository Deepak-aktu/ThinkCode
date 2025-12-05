import React, { useState } from 'react';
import Navbar from './Navbar'; 
import Footer from './Footer'; 
import { 
  EnvelopeIcon, 
  ChatBubbleLeftRightIcon, 
  MapPinIcon, 
  PaperAirplaneIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

// --- UI Primitives (Same as your Profile/Hiring pages) ---
const cn = (...classes) => classes.filter(Boolean).join(' ');

const Card = ({ children, className }) => (
  <div className={cn(
    "bg-base-100 border border-base-300 rounded-2xl shadow-sm p-8",
    className
  )}>
    {children}
  </div>
);

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [status, setStatus] = useState('idle'); // idle | loading | success | error

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus('loading');

    // Simulate API call
    setTimeout(() => {
      setStatus('success');
      // Here you would normally use axios.post('/api/contact', formData)
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-base-200/50 font-sans selection:bg-primary/20 flex flex-col">
      <Navbar />

      <main className="grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-base-content tracking-tight mb-4">
            Get in <span className="text-primary">Touch</span>
          </h1>
          <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
            Have a question about a problem? Found a bug? Or just want to say hi?
            We'd love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          
          {/* --- Left Column: Contact Info --- */}
          <div className="space-y-6 lg:col-span-1">
            {/* Email Card */}
            <Card className="flex items-start gap-4 p-6 hover:border-primary/50 transition-colors">
              <div className="bg-primary/10 p-3 rounded-lg text-primary shrink-0">
                <EnvelopeIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base-content">Email Us</h3>
                <p className="text-sm text-base-content/60 mt-1 mb-2">
                  For general inquiries and support.
                </p>
                <a href="mailto:dy.cseengineer@gmail.com" className="text-primary font-medium hover:underline">
                 dy.cseengineer@gmail.com
                </a>
              </div>
            </Card>

           

            {/* Office Card */}
            <Card className="flex items-start gap-4 p-6 hover:border-accent/50 transition-colors">
              <div className="bg-accent/10 p-3 rounded-lg text-accent shrink-0">
                <MapPinIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base-content">Based In</h3>
                <p className="text-sm text-base-content/60 mt-1">
                  Greater Noida, India
                </p>
                <p className="text-xs text-base-content/40 mt-1">
                  (Remote First)
                </p>
              </div>
            </Card>
          </div>

          {/* --- Right Column: The Form --- */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              {status === 'success' ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mb-6 animate-bounce">
                    <CheckCircleIcon className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold text-base-content mb-2">Message Sent!</h2>
                  <p className="text-base-content/60 max-w-md mx-auto mb-6">
                    Thank you for reaching out. Our team will get back to you within 24-48 hours.
                  </p>
                  <button 
                    onClick={() => { setStatus('idle'); setFormData({ name:'', email:'', subject:'', message:'' }) }}
                    className="btn btn-outline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="form-control w-full">
                      <label className="label">
                        <span className="label-text font-medium">Your Name</span>
                      </label>
                      <input 
                        type="text" 
                        name="name"
                        required
                        placeholder="John Doe" 
                        className="input input-bordered w-full focus:input-primary bg-base-200/30" 
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="form-control w-full">
                      <label className="label">
                        <span className="label-text font-medium">Email Address</span>
                      </label>
                      <input 
                        type="email" 
                        name="email"
                        required
                        placeholder="john@example.com" 
                        className="input input-bordered w-full focus:input-primary bg-base-200/30" 
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text font-medium">Subject</span>
                    </label>
                    <select 
                      name="subject"
                      className="select select-bordered w-full focus:select-primary bg-base-200/30 font-normal"
                      value={formData.subject}
                      onChange={handleChange}
                    >
                      <option value="" disabled>Select a topic</option>
                      <option value="general">General Inquiry</option>
                      <option value="support">Technical Support</option>
                      <option value="bug">Report a Bug</option>
                      <option value="partnership">Partnership</option>
                    </select>
                  </div>

                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text font-medium">Message</span>
                    </label>
                    <textarea 
                      name="message"
                      required
                      className="textarea textarea-bordered h-32 focus:textarea-primary bg-base-200/30 text-base" 
                      placeholder="How can we help you today?"
                      value={formData.message}
                      onChange={handleChange}
                    ></textarea>
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit" 
                      className={`btn btn-primary w-full md:w-auto gap-2 ${status === 'loading' ? 'loading' : ''}`}
                      disabled={status === 'loading'}
                    >
                      {status === 'loading' ? 'Sending...' : (
                        <>
                          Send Message <PaperAirplaneIcon className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </Card>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;