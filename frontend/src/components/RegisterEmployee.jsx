import { useForm } from 'react-hook-form';
import axiosClient from '../utils/axiosClient';
import { useState } from 'react';
import { useNavigate } from 'react-router';

function RegisterEmployee() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formData, setFormData] = useState(null);
  const navigate = useNavigate();

  // Step 1: Ask for confirmation before sending request
  const handleFormSubmit = (data) => {
    setFormData(data);
    setConfirmOpen(true);
  };

  // Step 2: After confirming, send the request
  const onConfirmSubmit = async () => {
    
    try {
      setLoading(true);
      setConfirmOpen(false);
      const response = await axiosClient.post('/user/admin/register', formData);
      alert('✅ Employee registered successfully!');
      reset();
      navigate('/admin');
    } catch (err) {
      console.error(err);
      alert('❌ Error registering employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-full max-w-md bg-base-100 shadow-xl p-8 relative">
        <h2 className="text-2xl font-bold mb-6 text-center">Register New Employee</h2>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* Full Name */}
          <div className="form-control">
            <label className="label">Full Name</label>
            <input
              {...register('firstName', { required: 'Name is required' })}
              className="input input-bordered"
              placeholder="Enter full name"
            />
            {errors.firstName && <p className="text-error">{errors.firstName.message}</p>}
          </div>

          {/* Email ID */}
          <div className="form-control">
            <label className="label">Email ID</label>
            <input
              {...register('emailId', { required: 'Email is required' })}
              className="input input-bordered"
              placeholder="Enter email"
              type="email"
            />
            {errors.emailId && <p className="text-error">{errors.emailId.message}</p>}
          </div>

          {/* Password */}
          <div className="form-control">
            <label className="label">Password</label>
            <input
              {...register('password', { required: 'Password is required' })}
              className="input input-bordered"
              type="password"
              placeholder="Enter password"
            />
            {errors.password && <p className="text-error">{errors.password.message}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? (
              <span className="loading loading-spinner"></span>
            ) : (
              'Register Employee'
            )}
          </button>
        </form>

        {/* ✅ Confirmation Modal */}
        {confirmOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-base-100 p-6 rounded-xl shadow-2xl w-96 text-center space-y-4">
              <h3 className="text-xl font-bold">Confirm Registration</h3>
              <p className="text-base-content/70">
                Are you sure you want to register this new employee?
              </p>
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={onConfirmSubmit}
                  className="btn btn-success"
                >
                  Yes, Register
                </button>
                <button
                  onClick={() => setConfirmOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RegisterEmployee;
