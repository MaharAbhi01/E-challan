
import React, { useState } from "react";
import api from "../services/api";
import { useNavigate, useLocation } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefilledEmail = location.state?.email || "";

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(prefilledEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [err, setErr] = useState("");
  const [message, setMessage] = useState("");

  const handleStart = async (e) => {
    e.preventDefault();
    setErr("");
    setMessage("");

    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setMessage(data.message);
      setStep(2);
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to start forgot-password flow");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErr("");
    setMessage("");

    try {
      const { data } = await api.post("/auth/verify-otp", { email, otp });
      setMessage(data.message);
      setStep(3);
    } catch (error) {
      setErr(error.response?.data?.message || "OTP verification failed");
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setErr("");
    setMessage("");

    try {
      const { data } = await api.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      setMessage(data.message);
      setTimeout(() => {
        navigate("/login/driver");
      }, 1500);
    } catch (error) {
      setErr(error.response?.data?.message || "Password reset failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center">Forgot Password</h1>

        {step === 1 && (
          <form onSubmit={handleStart} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Registered Gmail</label>
              <input
                type="email"
                className="w-full border rounded-lg px-3 py-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
            >
              Send OTP
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-gray-600">
              An OTP has been sent to <span className="font-semibold">{email}</span>.
            </p>
            <div>
              <label className="block text-sm font-medium mb-1">Enter OTP</label>
              <input
                type="text"
                maxLength={6}
                className="w-full border rounded-lg px-3 py-2"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit code"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition"
            >
              Verify OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                className="w-full border rounded-lg px-3 py-2"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
            >
              Reset Password
            </button>
          </form>
        )}

        {message && (
          <p className="text-green-600 text-sm mt-4 text-center">{message}</p>
        )}
        {err && (
          <p className="text-red-500 text-sm mt-4 text-center">{err}</p>
        )}
      </div>
    </div>
  );
}
