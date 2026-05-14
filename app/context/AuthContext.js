"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Read user from cookie
    const userCookie = getCookie("user");
    if (userCookie) {
      try {
        setUser(JSON.parse(userCookie));
      } catch (e) {
        console.error("Failed to parse user cookie", e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // The login request goes through the Next.js API proxy
    // Wait, the API proxy will handle /api/* requests.
    // For login, we actually need to get the token back and set it in a cookie.
    // But since Next.js route handler (Server) handles the proxy, it could set the cookie using NextResponse.
    // OR we can just hit the Next API proxy, which returns { token, user }, and we set cookies in the client.
    // Let's do it via Next.js API route that handles the login and sets the HttpOnly cookies for security, OR we just let the proxy return it and we set it here.
    // The prompt says "store all possible things in cookies... use middleware and hide apis using nextResponse and nextServer"
    // Let's have the frontend make a call to /api/auth/login, which is our own Next.js API route. That route will call the backend, get the token, and set the cookies using NextServer tools.
    
    // For now, let's assume we call our Next.js API route:
    const res = await fetch("/api/investors/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Login failed");
    }

    setUser(data.user);
    router.push("/dashboard");
  };

  const logout = async () => {
    // Call our logout API route to clear HttpOnly cookies
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Cookie Utility Functions ---
const getCookie = (name) => {
  if (typeof document === "undefined") return "";
  return document.cookie.split("; ").reduce((acc, current) => {
    const parts = current.split("=");
    return parts[0] === name ? decodeURIComponent(parts[1]) : acc;
  }, "");
};
