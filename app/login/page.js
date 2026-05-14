"use client";

import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function LoginPage() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await login(e.target.email.value, e.target.password.value);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9] p-4">
       <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 w-full max-w-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10"></div>
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-8 h-8 bg-blue-900 rounded-lg flex items-center justify-center text-white font-bold">K</div>
            <span className="text-2xl font-bold text-gray-900 tracking-tight">KFintech</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 text-center mb-6">Login to KFintech</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
             <input name="email" type="email" placeholder="Email Address" className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-900 font-medium" required/>
             <input name="password" type="password" placeholder="Password" className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-900 font-medium" required/>
             <button disabled={isLoading} className="bg-blue-900 text-white p-3.5 rounded-2xl font-bold hover:bg-blue-800 transition shadow-md disabled:opacity-70">
               {isLoading ? "Logging in..." : "Secure Login"}
             </button>
          </form>
       </div>
    </div>
  );
}
