// src/App.jsx
import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Movies from "./components/Movies";
import Reviews from "./components/Reviews";
import AddReview from "./components/AddReview";
import AddMovie from "./components/AddMovie";
import Register from "./components/Register";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isAdmin, setIsAdmin] = useState(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      try {
        const payload = JSON.parse(atob(savedToken.split(".")[1]));
        return payload.is_admin || false;
      } catch {
        return false;
      }
    }
    return false;
  });

  const handleLogin = (token, admin) => {
    setToken(token);
    setIsAdmin(admin);
    localStorage.setItem("token", token);
  };

  const handleLogout = () => {
    setToken("");
    setIsAdmin(false);
    localStorage.removeItem("token");
  };

  return (
    <Router>
      <Navbar token={token} isAdmin={isAdmin} onLogout={handleLogout} />
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/movies" element={<Movies token={token} />} />
        <Route path="/reviews" element={<Reviews token={token} />} />
        <Route path="/add-review" element={<AddReview token={token} />} />
        <Route path="/add-movie" element={isAdmin ? <AddMovie token={token} /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/movies" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
