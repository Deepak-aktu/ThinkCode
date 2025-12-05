import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { forgotPassword, clearError } from '../authSlice';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useState } from 'react';

const forgotSchema = z.object({
  emailId: z.string().email("Please enter a valid email address"),
});

function ForgotPassword() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [successMsg, setSuccessMsg] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    resolver: zodResolver(forgotSchema)
  });

  const emailValue = watch("emailId");

  const onSubmit = async (data) => {
    setSuccessMsg("");
    setEmailSent(false);
    setSubmittedEmail(data.emailId);

    dispatch(clearError());

    const result = await dispatch(forgotPassword(data.emailId));

    if (result.type === "auth/forgotPassword/fulfilled") {
      setSuccessMsg(`Reset link sent to ${data.emailId}! Check your inbox.`);
      setEmailSent(true);
      reset();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-base-200">
      <Navbar />

      <main className="grow flex items-center justify-center py-16 px-4 md:py-20">
        <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-base-300 p-6 rounded-2xl">
          <div className="card-body space-y-6">

            {/* SUCCESS STATE */}
            {emailSent ? (
              <div className="text-center space-y-6">

                {/* Success Icon */}
                <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-success/20">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-success" fill="none"
                       viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>

                {/* Success Message */}
                <h2 className="text-2xl font-bold text-success mb-2">Check Your Email!</h2>
                <p className="text-base-content/70 text-sm">We’ve sent a reset link to:</p>

                <p className="font-semibold text-primary text-lg">{submittedEmail}</p>

                {/* Alert box */}
                <div className="alert alert-success bg-success/10 border-success/20">
                  <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none"
                       viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <div>
                    <p className="text-sm">Check inbox & spam folder</p>
                    <p className="text-xs text-success/70 mt-1">Link expires in 1 hour</p>
                  </div>
                </div>

                {/* Buttons */}
                <button
                  onClick={() => {
                    setEmailSent(false);
                    setSubmittedEmail("");
                    setSuccessMsg("");
                    dispatch(clearError());
                  }}
                  className="btn btn-outline btn-primary w-full"
                >
                  Send to another email
                </button>

                <Link to="/login" className="btn btn-ghost w-full text-sm">Back to Login</Link>

              </div>
            ) : (
              <>
                {/* HEADER */}
                <div className="text-center mb-2">
                  <h2 className="text-3xl font-extrabold">Forgot Password</h2>
                  <p className="text-sm text-base-content/60 mt-2">
                    Enter your email and we’ll send you a password reset link.
                  </p>
                </div>

                {/* Success Alert (when exists but emailSent is false) */}
                {successMsg && (
                  <div className="alert alert-success text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg"
                         className="stroke-current shrink-0 h-6 w-6" fill="none">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <span>{successMsg}</span>
                  </div>
                )}

                {/* ERROR ALERT */}
                {error && (
                  <div className="alert alert-error text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg"
                         className="stroke-current shrink-0 h-6 w-6" fill="none">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <span>{typeof error === "string" ? error : "Something went wrong"}</span>
                  </div>
                )}

                {/* FORM */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold">Email Address</span>
                    </label>

                    <input
                      type="email"
                      className={`input input-bordered w-full h-12 ${errors.emailId ? "input-error" : ""}`}
                      placeholder="name@example.com"
                      {...register("emailId")}
                    />

                    {errors.emailId && (
                      <p className="text-error text-sm mt-1">{errors.emailId.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !emailValue}
                    className="btn btn-primary w-full h-12 font-semibold disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Sending...
                      </>
                    ) : (
                      "Send Reset Link"
                    )}
                  </button>

                </form>

                <div className="text-center mt-4">
                  <Link to="/login"
                        className="link link-hover text-sm text-base-content/70 hover:text-primary flex items-center justify-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                         fill="none" stroke="currentColor" strokeWidth="2"
                         strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 12H5"/>
                      <path d="M12 19l-7-7 7-7"/>
                    </svg>
                    Back to Login
                  </Link>
                </div>

              </>
            )}

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ForgotPassword;
