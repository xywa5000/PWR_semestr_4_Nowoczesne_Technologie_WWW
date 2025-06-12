/ src/components/AddMovie.jsx
import { useState } from "react";

function AddMovie({ token }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://127.0.0.1:8000/movies/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, description, category }),
    });
    if (res.ok) {
      alert("Dodano film");
    } else {
      alert("Błąd podczas dodawania filmu");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold">Dodaj film</h2>
      <input className="block w-full mb-2" placeholder="Tytuł" value={title} onChange={e => setTitle(e.target.value)} />
      <input className="block w-full mb-2" placeholder="Opis" value={description} onChange={e => setDescription(e.target.value)} />
      <input className="block w-full mb-2" placeholder="Kategoria" value={category} onChange={e => setCategory(e.target.value)} />
      <button className="bg-green-500 text-white px-4 py-2" type="submit">Dodaj</button>
    </form>
  );
}

export default AddMovie;