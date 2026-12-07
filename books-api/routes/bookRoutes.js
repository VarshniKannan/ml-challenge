const express = require("express");
const router = express.Router();
const {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

// The paths here are added to "/api/books" from server.js
router.route("/").get(getBooks).post(createBook);                        // /api/books
router.route("/:id").get(getBook).put(updateBook).delete(deleteBook);    // /api/books/123

module.exports = router;
