import React from "react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section
        className="h-screen bg-cover bg-center flex flex-col items-center justify-center text-center text-white relative"
        style={{
          backgroundImage: "url('/bg.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-black opacity-40"></div>

        <div className="relative z-10 max-w-2xl px-4">
          <h1 className="text-5xl font-bold mb-4">
            Smart Traffic <span className="text-blue-400">e-Challan</span>
          </h1>
          <p className="text-lg mb-8 text-gray-200">
            A transparent and modern traffic violation management system for
            drivers and officers.
          </p>

          <div className="flex justify-center space-x-4">
            <button
              onClick={() => navigate("/login/officer")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow transition-transform hover:scale-110"
            >
              Officer Login
            </button>
            <button
              onClick={() => navigate("/login/driver")}
              className="bg-white text-gray-900 px-6 py-3 rounded-lg shadow hover:bg-gray-100 transition-transform hover:scale-110"
            >
              Driver Login
            </button>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-gray-50 text-gray-800">
        <h2 className="text-4xl font-bold text-center mb-4">Key Features</h2>
        <p className="text-center text-gray-500 mb-12">
          A comprehensive solution for modern traffic management
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto px-6">
          <div className="bg-white rounded-2xl shadow p-8 hover:shadow-xl transition-transform hover:scale-105">
            <div className="bg-blue-100 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              🛡️
            </div>
            <h3 className="text-xl font-semibold mb-2">For Officers</h3>
            <p className="text-gray-500 mb-4">
              Issue and manage traffic challans efficiently
            </p>
            <ul className="space-y-2 text-gray-700">
              <li>✅ Quick challan generation</li>
              <li>✅ Real-time violation recording</li>
              <li>✅ Digital evidence management</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-8 hover:shadow-xl transition-transform hover:scale-105">
            <div className="bg-blue-100 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              🚗
            </div>
            <h3 className="text-xl font-semibold mb-2">For Drivers</h3>
            <p className="text-gray-500 mb-4">
              Track and manage your vehicle challans
            </p>
            <ul className="space-y-2 text-gray-700">
              <li>✅ View all challans instantly</li>
              <li>✅ Track payment status</li>
              <li>✅ Manage multiple vehicles</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-8 hover:shadow-xl transition-transform hover:scale-105">
            <div className="bg-blue-100 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              📄
            </div>
            <h3 className="text-xl font-semibold mb-2">Digital Records</h3>
            <p className="text-gray-500 mb-4">
              Complete transparency and accountability
            </p>
            <ul className="space-y-2 text-gray-700">
              <li>✅ Paperless documentation</li>
              <li>✅ Secure cloud storage</li>
              <li>✅ Easy record retrieval</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
