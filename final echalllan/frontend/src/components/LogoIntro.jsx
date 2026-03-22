import React, { useEffect } from "react";

export default function LogoIntro({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => onFinish(), 2000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
      <img src="/logo.png" alt="Logo" className="w-40 h-40 animate-zoomOut" />

      <style>{`
        @keyframes zoomOut {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1); opacity: 0; }
        }
        .animate-zoomOut {
          animation: zoomOut 2s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
}
