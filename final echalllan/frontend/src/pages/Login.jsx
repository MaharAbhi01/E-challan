
import React, { useState } from "react";
import { useAuth } from "../context/auth/AuthContext";
import { useNavigate, useParams } from "react-router-dom";

export default function Login() {
  const { roleType } = useParams(); // 'driver' | 'officer'
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      await login(email, password);
      // After login, backend role decides where user can go.
      // We still redirect based on route type for better UX.
      if (roleType === "officer") {
        navigate("/officer");
      } else {
        navigate("/driver");
      }
    } catch (error) {
      const reason = error.response?.data?.reason;
      const message =
        error.response?.data?.message || "Login failed. Please check your credentials.";
      setErr(message);

      if (reason === "WRONG_PASSWORD_OTP_SENT") {
        // backend already sent OTP to user email for reset
        navigate("/forgot-password", { state: { email } });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-100 to-blue-300">
      <div className="bg-white shadow-2xl rounded-2xl w-3/4 max-w-4xl flex overflow-hidden">
        {/* Left Blue Section */}
        <div className="w-1/2 bg-blue-600 text-white p-10 flex flex-col justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-4">Traffic E-Challan</h2>
            <p className="text-lg mb-6">
              {roleType === "officer"
                ? "Secure portal for traffic officers to manage violations and challans."
                : "Manage your vehicles, view violations and pay challans from anywhere."}
            </p>
            <ul className="space-y-2 text-sm">
              <li>• Smart, paperless challan system</li>
              <li>• Real-time violation tracking</li>
              <li>• Secure payments and digital receipts</li>
            </ul>
          </div>
          <div className="text-xs text-blue-100 mt-6">
            Tip: Use your registered Gmail & password. If you forget, you can reset via OTP.
          </div>
        </div>

        {/* Right White Section */}
        <div className="w-1/2 p-10 flex flex-col justify-center">
          <h2 className="text-3xl font-bold text-center text-blue-600 mb-2">
            Welcome Back
          </h2>
          <p className="text-center text-gray-500 mb-6">
            Sign in using your registered Gmail
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-gray-700 text-sm mb-1">
                Gmail (Email)
              </label>
              <input
                type="email"
                placeholder="yourname@gmail.com"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full border rounded-lg px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9-4-9-7 0-1.03.312-1.988.85-2.825M6.223 6.223A9.956 9.956 0 0112 5c5 0 9 4 9 7a4.992 4.992 0 01-.615 2.395M9.88 9.88A3 3 0 0114.12 14.12M9.88 9.88L5 5m4.88 4.88L5 5m4.88 4.88L5 5m4.88 4.88L5 5"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
            >
              Sign In
            </button>

            <div className="flex items-center justify-between text-sm mt-2">
              <button
                type="button"
                className="text-blue-600 hover:underline"
                onClick={() => navigate("/forgot-password", { state: { email } })}
              >
                Forgot password?
              </button>
              <button
                type="button"
                className="text-gray-700 hover:underline"
                onClick={() =>
                  navigate(
                    roleType === "officer"
                      ? "/register/officer"
                      : "/register/driver"
                  )
                }
              >
                New user? Register
              </button>
            </div>

            {err && (
              <div className="text-red-500 text-center text-sm mt-2">{err}</div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
