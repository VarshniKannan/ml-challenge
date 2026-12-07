const asyncHandler = require("express-async-handler");

// TEMPORARY "database": a plain array in memory.
// It resets every time the server restarts.
// Later you will replace this with MongoDB.
let books = [
  { id: "1", title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937 },
  { id: "2", title: "Wings of Fire", author: "A.P.J. Abdul Kalam", year: 1999 },
];
let nextId = 3;

// Small helper: find a book or throw a 404 error
const findBookOr404 = (id, res) => {
  const book = books.find((b) => b.id === id);
  if (!book) {
    res.status(404);
    throw new Error(`Book with id ${id} not found`);
  }
  return book;
};

// @desc   Get all books
// @route  GET /api/books
// @access public
const getBooks = asyncHandler(async (req, res) => {
  res.status(200).json(books);
});

// @desc   Get one book
// @route  GET /api/books/:id
// @access public
const getBook = asyncHandler(async (req, res) => {
  const book = findBookOr404(req.params.id, res);
  res.status(200).json(book);
});

// @desc   Create a book
// @route  POST /api/books
// @access public
const createBook = asyncHandler(async (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    res.status(400);
    throw new Error("title, author and year are all required");
  }
  const book = { id: String(nextId++), title, author, year };
  books.push(book);
  res.status(201).json(book);
});

// @desc   Update a book
// @route  PUT /api/books/:id
// @access public
const updateBook = asyncHandler(async (req, res) => {
  const book = findBookOr404(req.params.id, res);
  const { title, author, year } = req.body;
  if (title) book.title = title;
  if (author) book.author = author;
  if (year) book.year = year;
  res.status(200).json(book);
});

// @desc   Delete a book
// @route  DELETE /api/books/:id
// @access public
const deleteBook = asyncHandler(async (req, res) => {
  const book = findBookOr404(req.params.id, res);
  books = books.filter((b) => b.id !== book.id);
  res.status(200).json({ message: `Deleted book ${book.id}`, book });
});

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook };
