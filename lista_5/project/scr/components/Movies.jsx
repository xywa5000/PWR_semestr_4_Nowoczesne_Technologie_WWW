// src/components/Movies.jsx
import { useState, useEffect } from "react";

function Movies({ token }) {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/movies/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then(setMovies);
  }, [token]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">Filmy</h2>
      <ul>
        {movies.map((movie) => (
          <li key={movie.id} className="mb-2">
            <strong>{movie.title}</strong>: {movie.description} ({movie.category})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Movies;
