// src/components/AddReview.jsx
import { useState } from "react";

function AddReview({ token }) {
  const [movieId, setMovieId] = useState("");
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://127.0.0.1:8000/reviews/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ movie_id: parseInt(movieId), rating: parseInt(rating), comment }),
    });
    if (res.ok) {
      alert("Dodano recenzję");
    } else {
      alert("Błąd podczas dodawania recenzji");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold">Dodaj recenzję</h2>
      <input className="block w-full mb-2" placeholder="ID filmu" value={movieId} onChange={e => setMovieId(e.target.value)} />
      <input className="block w-full mb-2" placeholder="Ocena (1-10)" value={rating} onChange={e => setRating(e.target.value)} />
      <textarea className="block w-full mb-2" placeholder="Komentarz" value={comment} onChange={e => setComment(e.target.value)} />
      <button className="bg-blue-500 text-white px-4 py-2" type="submit">Dodaj</button>
    </form>
  );
}

export default AddReview;