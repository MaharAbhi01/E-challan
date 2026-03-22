
import React, { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function RegisterOfficer() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    badgeNumber: "",
  });
  const [err, setErr] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setMessage("");

    if (form.password !== form.confirmPassword) {
      setErr("Passwords do not match");
      return;
    }

    try {
      const { data } = await api.post("/auth/register-officer", {
        name: form.name,
        email: form.email,
        username: form.username,
        password: form.password,
        badgeNumber: form.badgeNumber,
      });
      setMessage(data.message || "Officer registered successfully");
      setTimeout(() => navigate("/login/officer"), 1500);
    } catch (error) {
      setErr(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200">
      <div className="bg-white shadow-2xl rounded-2xl p-8 max-w-2xl w-full flex">
        {/* Left informational section */}
        <div className="w-1/2 pr-6 border-r border-gray-200 hidden md:block">
          <h2 className="text-2xl font-bold text-blue-600 mb-2">
            Officer Registration
          </h2>
          <p className="text-gray-600 mb-4 text-sm">
            Create your officer account to issue and manage e-challans.
          </p>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• Secure officer dashboard</li>
            <li>• Gmail login with hashed passwords</li>
            <li>• OTP-based password reset</li>
          </ul>
        </div>

        {/* Right form section */}
        <div className="w-full md:w-1/2 md:pl-6">
          <h2 className="text-xl font-semibold text-center mb-4">
            Register as Officer
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2"
                value={form.name}
                onChange={handleChange("name")}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gmail (Email)
              </label>
              <input
                type="email"
                className="w-full border rounded-lg px-3 py-2"
                value={form.email}
                onChange={handleChange("email")}
                required
                placeholder="officername@gmail.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2"
                value={form.username}
                onChange={handleChange("username")}
                required
                placeholder="officer_username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Badge Number
              </label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2"
                value={form.badgeNumber}
                onChange={handleChange("badgeNumber")}
                required
                placeholder="e.g. HYD-5567"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  className="w-full border rounded-lg px-3 py-2"
                  value={form.password}
                  onChange={handleChange("password")}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="w-full border rounded-lg px-3 py-2"
                  value={form.confirmPassword}
                  onChange={handleChange("confirmPassword")}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition mt-2"
            >
              Register
            </button>

            <div className="text-xs text-center text-gray-600 mt-2">
              Already have an account?{" "}
              <button
                type="button"
                className="text-blue-600 hover:underline"
                onClick={() => navigate("/login/officer")}
              >
                Login here
              </button>
            </div>

            {err && (
              <div className="text-red-500 text-center text-sm mt-2">{err}</div>
            )}
            {message && (
              <div className="text-green-600 text-center text-sm mt-2">
                {message}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
