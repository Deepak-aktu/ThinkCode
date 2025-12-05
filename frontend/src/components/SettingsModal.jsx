import React, { useState, useEffect } from 'react';
import { 
  XMarkIcon, 
  UserCircleIcon, 
  LinkIcon, 
  ShieldExclamationIcon 
} from '@heroicons/react/24/solid';
import axiosClient from '../utils/axiosClient';
import { useDispatch } from 'react-redux';
import { updateUserProfile } from '../authSlice';
import { useNavigate } from 'react-router-dom';

const SettingsModal = ({ isOpen, onClose, userData, onUpdateSuccess }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate(); // Kept for potential redirects
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', content: '' });
  const [isDirty, setIsDirty] = useState(false); // Track if changes were made

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    bio: '',
    socialLinks: { github: '', linkedin: '', website: '' }
  });

  // Load initial data
  useEffect(() => {
    if (userData && isOpen) {
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        username: userData.username || '',
        bio: userData.bio || '',
        socialLinks: {
          github: userData.socialLinks?.github || '',
          linkedin: userData.socialLinks?.linkedin || '',
          website: userData.socialLinks?.website || ''
        }
      });
      setIsDirty(false);
      setActiveTab('profile'); // Reset to first tab on open
      setMsg({ type: '', content: '' });
    }
  }, [userData, isOpen]);

  const handleChange = (e) => {
    setIsDirty(true); // User typed something
    const { name, value } = e.target;
    if (name.startsWith('social-')) {
      const socialKey = name.replace('social-', '');
      setFormData(prev => ({
        ...prev,
        socialLinks: { ...prev.socialLinks, [socialKey]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isDirty) return;
    
    setLoading(true);
    setMsg({ type: '', content: '' });

    try {
      const response = await axiosClient.put('/user/update', formData);
      
      // Update Redux state
      dispatch(updateUserProfile({
        firstName: response.data.user.firstName,
        lastName: response.data.user.lastName,
        username: response.data.user.username,
        bio: response.data.user.bio,
        socialLinks: response.data.user.socialLinks
      }));
      
      // Update local parent state
      if (onUpdateSuccess) onUpdateSuccess(response.data.user);
      
      setMsg({ type: 'success', content: 'Profile updated successfully!' });
      setIsDirty(false);
      
      setTimeout(() => {
        setMsg({ type: '', content: '' });
        onClose();
      }, 1500);
    } catch (error) {
      setMsg({ type: 'error', content: error.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure? This action cannot be undone. All your data will be lost.")) {
        try {
            setLoading(true);
            await axiosClient.delete('/user/deleteProfile');
            alert("Account deleted.");
            window.location.href = '/login';
        } catch (err) {
            setMsg({ type: 'error', content: 'Failed to delete account' });
            setLoading(false);
        }
    }
  };

  // Helper to generate tab classes
  const getTabClass = (tabName, isMobile = false) => {
    const isActive = activeTab === tabName;
    
    if (isMobile) {
        // Mobile horizontal tab styling
        return `flex-1 py-3 text-center text-sm font-medium border-b-2 transition-colors ${
            isActive 
            ? 'border-primary text-primary bg-base-200/50' 
            : 'border-transparent text-base-content/60 hover:text-base-content'
        }`;
    }

    // Desktop sidebar styling
    if (tabName === 'danger') {
        return `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-error text-error-content shadow-md' : 'hover:bg-error/10 text-error'}`;
    }
    return `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-primary text-primary-content shadow-md' : 'hover:bg-base-200 text-base-content/70'}`;
  };

  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
        onClick={(e) => { if(e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-base-100 w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-base-300">
        
        {/* Header */}
        <div className="p-4 border-b border-base-300 flex justify-between items-center bg-base-200/50">
          <h2 className="text-lg md:text-xl font-bold text-base-content">Account Settings</h2>
          <button onClick={onClose} className="btn btn-sm btn-circle btn-ghost" disabled={loading}>
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body container */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          
          {/* --- DESKTOP SIDEBAR (Hidden on Mobile) --- */}
          <div className="hidden md:block w-64 bg-base-200/30 p-4 space-y-2 border-r border-base-300">
            <button onClick={() => setActiveTab('profile')} className={getTabClass('profile')}>
              <UserCircleIcon className="w-5 h-5" /> Profile Info
            </button>
            <button onClick={() => setActiveTab('socials')} className={getTabClass('socials')}>
              <LinkIcon className="w-5 h-5" /> Social Links
            </button>
            <div className="h-px bg-base-300 my-2"></div>
            <button onClick={() => setActiveTab('danger')} className={getTabClass('danger')}>
              <ShieldExclamationIcon className="w-5 h-5" /> Danger Zone
            </button>
          </div>

          {/* --- MOBILE TABS (Hidden on Desktop) --- */}
          <div className="md:hidden flex border-b border-base-300 bg-base-100">
            <button onClick={() => setActiveTab('profile')} className={getTabClass('profile', true)}>
               <UserCircleIcon className="w-5 h-5 mx-auto mb-1" /> Profile
            </button>
            <button onClick={() => setActiveTab('socials')} className={getTabClass('socials', true)}>
               <LinkIcon className="w-5 h-5 mx-auto mb-1" /> Socials
            </button>
            <button onClick={() => setActiveTab('danger')} className={getTabClass('danger', true)}>
               <ShieldExclamationIcon className="w-5 h-5 mx-auto mb-1 text-error" /> Danger
            </button>
          </div>

          {/* --- CONTENT AREA --- */}
          <div className="flex-1 p-4 md:p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-base-300">
            
            {msg.content && (
              <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'} mb-4 shadow-sm text-sm py-3 rounded-lg`}>
                 <span>{msg.content}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col h-full">
              
              {/* Content Container */}
              <div className="flex-1">
                  {/* --- PROFILE TAB --- */}
                  {activeTab === 'profile' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-control">
                          <label className="label"><span className="label-text font-medium">First Name</span></label>
                          <input 
                            type="text" name="firstName" 
                            className="input input-bordered w-full focus:input-primary" 
                            value={formData.firstName} onChange={handleChange} required minLength={2}
                          />
                        </div>
                        <div className="form-control">
                          <label className="label"><span className="label-text font-medium">Last Name</span></label>
                          <input 
                            type="text" name="lastName" 
                            className="input input-bordered w-full focus:input-primary" 
                            value={formData.lastName} onChange={handleChange} 
                          />
                        </div>
                      </div>

                      <div className="form-control">
                        <label className="label"><span className="label-text font-medium">Username</span></label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-base-content/50">@</span>
                            <input 
                                type="text" name="username" 
                                className="input input-bordered w-full pl-8 focus:input-primary" 
                                value={formData.username} onChange={handleChange} 
                            />
                        </div>
                      </div>

                      <div className="form-control">
                        <label className="label"><span className="label-text font-medium">Bio</span></label>
                        <textarea 
                          name="bio" 
                          className="textarea textarea-bordered h-24 focus:textarea-primary resize-none text-base" 
                          value={formData.bio} onChange={handleChange} 
                          maxLength={250}
                          placeholder="Tell us about yourself..."
                        ></textarea>
                        <div className="label">
                          <span className="label-text-alt text-base-content/50">{formData.bio.length}/250</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- SOCIALS TAB --- */}
                  {activeTab === 'socials' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="form-control">
                        <label className="label"><span className="label-text font-medium">GitHub Profile</span></label>
                        <input type="url" name="social-github" 
                          className="input input-bordered w-full focus:input-primary" 
                          value={formData.socialLinks.github} onChange={handleChange} 
                          placeholder="https://github.com/..."
                        />
                      </div>
                      <div className="form-control">
                        <label className="label"><span className="label-text font-medium">LinkedIn Profile</span></label>
                        <input type="url" name="social-linkedin" 
                          className="input input-bordered w-full focus:input-primary" 
                          value={formData.socialLinks.linkedin} onChange={handleChange} 
                          placeholder="https://linkedin.com/in/..."
                        />
                      </div>
                      <div className="form-control">
                        <label className="label"><span className="label-text font-medium">Website / Portfolio</span></label>
                        <input type="url" name="social-website" 
                          className="input input-bordered w-full focus:input-primary" 
                          value={formData.socialLinks.website} onChange={handleChange} 
                          placeholder="https://mywebsite.com"
                        />
                      </div>
                    </div>
                  )}

                  {/* --- DANGER TAB --- */}
                  {activeTab === 'danger' && (
                    <div className="animate-fade-in space-y-6 pt-2">
                       <div className="p-4 bg-error/5 border border-error/20 rounded-lg flex gap-4">
                          <ShieldExclamationIcon className="w-8 h-8 text-error shrink-0" />
                          <div>
                            <h3 className="font-bold text-error">Delete Account</h3>
                            <p className="text-sm text-base-content/70 mt-1">
                                Once you delete your account, there is no going back. All your historical data will be permanently removed.
                            </p>
                          </div>
                       </div>
                       <button 
                        type="button" 
                        onClick={handleDeleteAccount}
                        className="btn btn-error w-full md:w-auto md:float-right"
                        disabled={loading}
                       >
                        {loading ? 'Processing...' : 'Permanently Delete Account'}
                       </button>
                    </div>
                  )}
              </div>

              {/* Footer Actions (Sticky bottom on mobile visual) */}
              {activeTab !== 'danger' && (
                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-base-200">
                  <button 
                    type="button" 
                    onClick={onClose} 
                    className="btn btn-ghost hover:bg-base-200"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={loading || !isDirty} 
                    className="btn btn-primary min-w-[120px]"
                  >
                    {loading ? <span className="loading loading-spinner loading-sm"></span> : 'Save Changes'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;