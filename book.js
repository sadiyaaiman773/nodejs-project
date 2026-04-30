===========================================
//   PROJECT 2: Bookstore API
//   Real-World Scenario: An online bookstore
//   where admins can manage the book catalog.
// ============================================

const express = require("express");
const app = express();
const PORT = 4000;

// Middleware: This tells Express to accept JSON in request body
app.use(express.json());

// -----------------------------------------------
// IN-MEMORY DATABASE (acts like a temporary DB)
// -----------------------------------------------
let books = [
  {
    id: 1,
    title: "The Alchemist",
    author: "Paulo Coelho",
    genre: "Fiction",
    price: 299,
    stock: 15,
    available: true,
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Self-Help",
    price: 499,
    stock: 8,
    available: true,
  },
  {
    id: 3,
    title: "Clean Code",
    author: "Robert C. Martin",
    genre: "Technology",
    price: 799,
    stock: 0,
    available: false,
  },
  {
    id: 4,
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    genre: "Finance",
    price: 350,
    stock: 20,
    available: true,
  },
];

// Auto-increment ID counter
let nextId = 5;

// -----------------------------------------------
// HELPER FUNCTION: Find book by ID
// -----------------------------------------------
function findBookById(id) {
  return books.find((b) => b.id === parseInt(id));
}

// -----------------------------------------------
// ROUTES (API Endpoints)
// -----------------------------------------------

// HOME ROUTE - Just a welcome message
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Bookstore API!",
    available_routes: {
      "GET /books": "Get all books",
      "GET /books/:id": "Get one book by ID",
      "GET /books/genre/:genre": "Get books by genre",
      "POST /books": "Add a new book",
      "PUT /books/:id": "Update an existing book",
      "DELETE /books/:id": "Delete a book",
    },
  });
});

// -----------------------------------------------
// 1. READ ALL - GET /books
//    Returns the full catalog of books
// -----------------------------------------------
app.get("/books", (req, res) => {
  res.json({
    success: true,
    total: books.length,
    data: books,
  });
});

// -----------------------------------------------
// 2. READ ONE - GET /books/:id
//    Returns a single book by its ID
// -----------------------------------------------
app.get("/books/:id", (req, res) => {
  const book = findBookById(req.params.id);

  if (!book) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found`,
    });
  }

  res.json({
    success: true,
    data: book,
  });
});

// -----------------------------------------------
// BONUS ROUTE - GET /books/genre/:genre
//    Filter books by genre (e.g. Fiction, Self-Help)
// -----------------------------------------------
app.get("/genre/:genre", (req, res) => {
  const genre = req.params.genre.toLowerCase();
  const filtered = books.filter((b) =>
    b.genre.toLowerCase().includes(genre)
  );

  if (filtered.length === 0) {
    return res.status(404).json({
      success: false,
      message: `No books found in genre: ${req.params.genre}`,
    });
  }

  res.json({
    success: true,
    genre: req.params.genre,
    total: filtered.length,
    data: filtered,
  });
});

// -----------------------------------------------
// 3. CREATE - POST /books
//    Adds a new book to the catalog
//    Body: { title, author, genre, price, stock }
// -----------------------------------------------
app.post("/books", (req, res) => {
  const { title, author, genre, price, stock } = req.body;

  // Basic validation
  if (!title || !author || !genre || price === undefined || stock === undefined) {
    return res.status(400).json({
      success: false,
      message: "All fields are required: title, author, genre, price, stock",
    });
  }

  const newBook = {
    id: nextId++,
    title,
    author,
    genre,
    price: parseFloat(price),
    stock: parseInt(stock),
    available: parseInt(stock) > 0,  // auto-set based on stock
  };

  books.push(newBook);

  res.status(201).json({
    success: true,
    message: "Book added to catalog successfully!",
    data: newBook,
  });
});

// -----------------------------------------------
// 4. UPDATE - PUT /books/:id
//    Updates a book's details
//    Body: any fields you want to change
// -----------------------------------------------
app.put("/books/:id", (req, res) => {
  const book = findBookById(req.params.id);

  if (!book) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found`,
    });
  }

  const { title, author, genre, price, stock } = req.body;

  // Only update fields that were provided
  if (title) book.title = title;
  if (author) book.author = author;
  if (genre) book.genre = genre;
  if (price !== undefined) book.price = parseFloat(price);
  if (stock !== undefined) {
    book.stock = parseInt(stock);
    book.available = parseInt(stock) > 0; // update availability automatically
  }

  res.json({
    success: true,
    message: "Book updated successfully!",
    data: book,
  });
});

// -----------------------------------------------
// 5. DELETE - DELETE /books/:id
//    Removes a book from the catalog
// -----------------------------------------------
app.delete("/books/:id", (req, res) => {
  const bookIndex = books.findIndex(
    (b) => b.id === parseInt(req.params.id)
  );

  if (bookIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found`,
    });
  }

  const deletedBook = books.splice(bookIndex, 1)[0];

  res.json({
    success: true,
    message: `Book "${deletedBook.title}" removed from catalog!`,
    data: deletedBook,
  });
});

// -----------------------------------------------
// START THE SERVER
// -----------------------------------------------
app.listen(PORT, () => {
  console.log("===========================================");
  console.log(`  Bookstore API is RUNNING!`);
  console.log(`  Open: http://localhost:${PORT}`);
  console.log(`  Test: http://localhost:${PORT}/books`);
  console.log("===========================================");
});