// src/components/Navbar.jsx
import { Link } from "react-router-dom";

function Navbar({ token, isAdmin, onLogout }) {
  return (
    <nav className="p-4 bg-gray-100 flex gap-4">
      {token && <Link to="/movies">Filmy</Link>}
      {token && <Link to="/reviews">Recenzje</Link>}
      {token && <Link to="/add-review">Dodaj recenzję</Link>}
      {isAdmin && <Link to="/add-movie">Dodaj film</Link>}
      {!token && <Link to="/login">Zaloguj</Link>}
      {!token && <Link to="/register">Zarejestruj</Link>}
      {token && <button onClick={onLogout}>Wyloguj</button>}
    </nav>
  );
}

export default Navbar;

