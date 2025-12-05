import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router';
import { resetPassword, clearError } from '../authSlice'; 
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useState, useEffect } from 'react';

const resetSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

function ResetPassword() {
  const { token } = useParams(); 
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error } = useSelector((state) => state.auth);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(resetSchema)
  });

  // --- FIX: Clear errors when page loads ---
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);
  // ----------------------------------------

  const onSubmit = async (data) => {
    // Clear any previous errors before submitting
    dispatch(clearError());
    
    const result = await dispatch(resetPassword({ token, password: data.password }));
    
    if (resetPassword.fulfilled.match(result)) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 3000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-base-200">
      <Navbar />
      
      <main className="grow flex items-center justify-center py-16 px-4 md:py-20">
        <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-base-300 p-6 rounded-2xl transition-transform duration-300 hover:scale-[1.01]">
          <div className="card-body space-y-6">
            
            <div className="text-center mb-2">
              <h2 className="text-3xl font-extrabold tracking-tight">Set New Password</h2>
              <p className="text-sm text-base-content/60 mt-2">
                Create a strong password to secure your account.
              </p>
            </div>

            {/* Success Alert */}
            {success && (
              <div className="alert alert-success text-sm shadow-sm rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>Password updated! Redirecting to login...</span>
              </div>
            )}
            
            {/* Error Alert */}
            {error && (
              <div className="alert alert-error text-sm shadow-sm rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{typeof error === 'string' ? error : "Invalid or expired token"}</span>
              </div>
            )}

            {!success && (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* New Password */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">New Password</span>
                  </label>
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    className={`input input-bordered w-full h-12 text-base rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all ${errors.password ? 'input-error ring-error' : ''}`}
                    {...register('password')} 
                  />
                  {errors.password && <p className="text-error text-sm mt-1">{errors.password.message}</p>}
                </div>

                {/* Confirm Password */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Confirm Password</span>
                  </label>
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    className={`input input-bordered w-full h-12 text-base rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all ${errors.confirmPassword ? 'input-error ring-error' : ''}`}
                    {...register('confirmPassword')} 
                  />
                  {errors.confirmPassword && <p className="text-error text-sm mt-1">{errors.confirmPassword.message}</p>}
                </div>

                {/* Submit Button */}
                <div className="form-control mt-2">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn btn-primary w-full h-12 text-base font-semibold rounded-lg transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Updating...
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ResetPassword;