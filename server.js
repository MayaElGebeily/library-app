const express = require("express");
const app = express();
const PORT = 3000;

// Middleware: lets us read JSON in request bodies
app.use(express.json());

// In-memory "database"
let books = [
  { id: 1, title: "Book A", author: "Author A" },
  { id: 2, title: "Book B", author: "Author B" }
];

// ✅ READ: Get all books
app.get("/books", (req, res) => {
  res.json(books);
});

// ✅ READ: Get one book by ID
app.get("/books/:id", (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).send("Book not found");
  res.json(book);
});

// ✅ CREATE: Add a new book
app.post("/books", (req, res) => {
  const newBook = {
    id: books.length + 1,
    title: req.body.title,
    author: req.body.author
  };
  books.push(newBook);
  res.status(201).json(newBook);
});

// ✅ UPDATE: Edit a book
app.put("/books/:id", (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).send("Book not found");

  // Update fields if provided
  book.title = req.body.title || book.title;
  book.author = req.body.author || book.author;

  res.json(book);
});

// ✅ DELETE: Remove a book
app.delete("/books/:id", (req, res) => {
  const bookIndex = books.findIndex(b => b.id === parseInt(req.params.id));
  if (bookIndex === -1) return res.status(404).send("Book not found");

  const deletedBook = books.splice(bookIndex, 1); // remove from array
  res.json(deletedBook);
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
