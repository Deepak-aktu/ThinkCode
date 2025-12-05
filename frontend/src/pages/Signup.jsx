import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { registerUser } from '../authSlice';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import axiosClient from '../utils/axiosClient';
const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum character should be 3"),
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak")
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  const handleOAuthLogin = (provider) => {

    // window.location.href = `http://localhost:3000/user/auth/${provider}`;
    window.location.href = `${axiosClient.defaults.baseURL}/user/auth/${provider}`;
    
  };

  return (
    <div className="min-h-screen flex flex-col bg-base-200">
      <Navbar />

      <main className="grow flex items-center justify-center py-16 px-4 md:py-20">
        <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-base-300 p-6 rounded-2xl transition-transform duration-300 hover:scale-[1.01]">
          <div className="card-body space-y-6">
            <h1 className="text-center mb-4">
              <span className="text-4xl font-extrabold tracking-tight">
                Think<span className="text-primary">Code</span>
              </span>
              <p className="text-sm text-base-content/60 mt-2">
                Level up your coding journey with precision.
              </p>
            </h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* First Name */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">First Name</span>
                </label>
                <input
                  type="text"
                  placeholder="John"
                  className={`input input-bordered w-full h-12 text-base rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all ${errors.firstName ? 'input-error ring-error' : ''}`}
                  {...register('firstName')}
                />
                {errors.firstName && (
                  <p className="text-error text-sm mt-1">{errors.firstName.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Email</span>
                </label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  className={`input input-bordered w-full h-12 text-base rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all ${errors.emailId ? 'input-error ring-error' : ''}`}
                  {...register('emailId')}
                />
                {errors.emailId && (
                  <p className="text-error text-sm mt-1">{errors.emailId.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className={`input input-bordered w-full h-12 text-base rounded-lg pr-10 focus:ring-2 focus:ring-primary focus:outline-none transition-all ${errors.password ? 'input-error ring-error' : ''}`}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-500 hover:text-primary transition"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-error text-sm mt-1">{errors.password.message}</p>
                )}
              </div>

              {/* Submit */}
              <div className="form-control mt-8">
                <button
                  type="submit"
                  className={`btn btn-primary w-full h-12 text-base font-semibold rounded-lg transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] ${loading ? 'loading' : ''}`}
                  disabled={loading}
                >
                  {loading ? 'Signing Up...' : 'Create Account'}
                </button>
              </div>
            </form>

            {/* Separator */}
            <div className="divider text-base-content/60">Or continue with</div>

            {/* OAuth Buttons */}
            <div className="flex flex-col space-y-3">
              <button
                className="btn btn-outline w-full h-12 text-base font-semibold rounded-lg flex items-center justify-center transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                onClick={() => handleOAuthLogin('google')}
              >
                <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google logo" className="h-5 w-5 mr-3" />
                Sign up with Google
              </button>
              <button
                className="btn btn-outline w-full h-12 text-base font-semibold rounded-lg flex items-center justify-center transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                onClick={() => handleOAuthLogin('github')}
              >
                <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub" className="h-5 w-5  invert-(--theme-invert-filter)" />
                Sign up with GitHub
              </button>
            </div>

            <div className="text-center mt-6 text-sm">
              Already have an account?{" "}
              <NavLink to="/login" className="link link-primary font-medium">
                Login here
              </NavLink>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Signup;