import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("medislotUser");
    return saved ? JSON.parse(saved) : null;
  });
  
  const [token, setToken] = useState(() => localStorage.getItem("medislotToken"));
  const role = user?.role || null;

  function login(userData, userToken) {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem("medislotUser", JSON.stringify(userData));
    localStorage.setItem("medislotToken", userToken);
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem("medislotUser");
    localStorage.removeItem("medislotToken");
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
