import "./App.css"
import { useState, useEffect } from "react";


function App() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState([]);
  const [bookshelf, setBookshelf] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedBooks = JSON.parse(localStorage.getItem("bookshelf")) || [];
    setBookshelf(savedBooks);
  }, []);

  useEffect(() => {
  if (bookshelf.length > 0) {
    localStorage.setItem("bookshelf", JSON.stringify(bookshelf));
  }
  }, [bookshelf]);


  const getBookDetails = async (e) => {
    e.preventDefault();
    setError("");
    setBooks([]);

    if (!search.trim()) {
      setError("Please enter a book title");
      return;
    }

    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(search)}`
      );
      const data = await response.json();
      // console.log(data)

      if (data.docs && data.docs.length > 0) {
        const results = data.docs
          .filter((b) => b.author_name && b.first_publish_year)
          .slice(0, 5)
          .map((b) => ({
            id: b.key,
            title: b.title,
            author: b.author_name.join(", "),
            year: b.first_publish_year,
          }));

        setBooks(results);
      } else {
        setError("No result found");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const addBook = (book) => {
    const exists = bookshelf.some((b) => b.id === book.id);
    if (!exists) {
      setBookshelf([...bookshelf, book]);
    }
  };

  return (
    <div >
      <h2>Personal Bookshelf Manager</h2>

      <form onSubmit={getBookDetails}>
        <input type="text" placeholder="Enter book title "value={search} onChange={(e) => setSearch(e.target.value)}/>
        <button type="submit">Search</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      
      {books.length > 0 && (
        <div >
          <h3>Search Results</h3>
          {books.map((book) => (
            <div className="result" key={book.id}>
              <h4><strong>Title:</strong> {book.title}</h4>
              <p><strong>Author:</strong> {book.author}</p>
              <p><strong>Year:</strong> {book.year}</p>
              <button onClick={() => addBook(book)}>Add to Bookshelf</button>
            </div>
          ))}
        </div>
      )}

    
      {bookshelf.length > 0 && (
        <div>
          <h3>My Bookshelf</h3>
          {bookshelf.map((book) => (
            <div className="bookShelf" key={book.id}
  
            >
              <h4>{book.title}</h4>
              <p>{book.author} ({book.year})</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;

