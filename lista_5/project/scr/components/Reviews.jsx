// src/components/Reviews.jsx
import { useState, useEffect } from "react";

function Reviews({ token }) {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/reviews/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then(setReviews);
  }, [token]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold">Recenzje</h2>
      <ul>
        {reviews.map((r) => (
          <li key={r.id} className="mb-2">
            Film ID: {r.movie_id}, Ocena: {r.rating}, Komentarz: {r.comment}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Reviews;