# Build a Books API with Express: A Beginner's Guide

This project has the **same structure as your Contacts API**, but it stores books instead of contacts.
Type it yourself instead of copying and pasting. That's how it sticks.

---

## Part 0: The big picture (read this first)

### What are we building?
A **backend API**: a program that runs on a computer (the *server*), waits for **requests**, and sends back **responses**.
It has no web page. Other programs talk to it: a React app, a mobile app, or a testing tool like Thunder Client or Postman.

```
  Client (Postman / browser / React app)              Your server (Express)
  ───────────────────────────────────────             ──────────────────────
  "GET /api/books"         ───── request ─────►     looks up the books
                           ◄──── response ─────     [ {title: "The Hobbit"...} ]  + status 200
```

### Words you'll hear constantly

| Word | Meaning |
|---|---|
| **Node.js** | Lets you run JavaScript outside the browser, so you can write a server in JS. |
| **npm** | Node's package manager. It downloads libraries other people wrote. |
| **Express** | A library that makes building a server in Node much easier. |
| **Route / endpoint** | A URL + method your server responds to, e.g. `GET /api/books`. |
| **HTTP method** | The *verb*: what the client wants to do. |
| **Status code** | A number in the response that says how it went (200 OK, 404 Not Found...). |
| **JSON** | The text format data travels in: `{ "title": "The Hobbit" }`. |
| **CRUD** | **C**reate, **R**ead, **U**pdate, **D**elete: the 4 things almost every app does with data. |
| **REST API** | A convention: use URLs for *things* (`/api/books`) and methods for *actions*. |

### CRUD ↔ HTTP methods ↔ our routes

| Action | Method | URL | What it does |
|---|---|---|---|
| Read all | `GET` | `/api/books` | list every book |
| Read one | `GET` | `/api/books/:id` | one book |
| Create | `POST` | `/api/books` | add a book (data sent in the **body**) |
| Update | `PUT` | `/api/books/:id` | change a book |
| Delete | `DELETE` | `/api/books/:id` | remove a book |

`:id` is a **placeholder**. In `/api/books/7`, Express gives you `req.params.id === "7"`.

### Status codes we use
- `200` OK · `201` Created
- `400` Bad request (you sent wrong data) · `404` Not found
- `500` Server error (our code broke)

Rule of thumb: **2xx = success, 4xx = the client's mistake, 5xx = the server's mistake.**

---

## Part 1: Create the project

```bash
mkdir books-api
```
```bash
cd books-api
```
```bash
npm init -y
```

`npm init` creates **`package.json`**, the ID card of your project: its name, the libraries it uses, and commands (scripts).
`-y` means "accept all the defaults".

### Install the libraries
```bash
npm install express express-async-handler dotenv
```
```bash
npm install -D nodemon
```

| Package | Why |
|---|---|
| `express` | the web framework |
| `express-async-handler` | catches errors in async functions and passes them to our error handler (explained in Part 6) |
| `dotenv` | reads settings like `PORT` from a `.env` file |
| `nodemon` (dev only, `-D`) | restarts the server automatically whenever you save a file |

This creates:
- `node_modules/`: the actual library code. **Huge. Never edit it, never commit it.**
- `package-lock.json`: records the *exact* versions installed. Commit this one.

### Add scripts to package.json
Open `package.json` and set:
```json
"main": "server.js",
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```
Now `npm run dev` starts the server with auto-restart, and `npm start` runs it normally (for production).

### `.env` and `.gitignore`
`.env` holds config and secrets (later: your MongoDB password!):
```
PORT=5001
```
`.gitignore` tells git what **not** to upload:
```
node_modules/
.env
```
`.env` is ignored because it will contain secrets. `node_modules` is ignored because anyone can recreate it with `npm install`.

---

## Part 2: The folder structure (why so many files?)

```
books-api/
├── server.js                  ← entry point: creates the app, wires everything together
├── constants.js               ← status code numbers, in one place
├── .env                       ← config/secrets
├── routes/
│   └── bookRoutes.js          ← "which URL goes to which function"
├── controllers/
│   └── bookController.js      ← "what actually happens" (the logic)
└── middleware/
    └── errorHandler.js        ← "what to send back when something goes wrong"
```

You *could* put everything in `server.js`. Splitting it up means each file has **one job**,
which keeps things readable as the app grows. The flow of every request is:

```
request → server.js → routes/bookRoutes.js → controllers/bookController.js → response
                                                   │ (if it throws an error)
                                                   ▼
                                       middleware/errorHandler.js → error response
```

---

## Part 3: `server.js`, the entry point

```js
require("dotenv").config();
```
Reads `.env` and puts its values in `process.env`. After this line, `process.env.PORT` is `"5001"`.
Put it **at the very top**, before anything that needs those values.

```js
const express = require("express");
const errorHandler = require("./middleware/errorHandler");
```
`require` = import a library or another file of yours. `./` means "a file in this project", not a library.

```js
const app = express();
const port = process.env.PORT || 5001;
```
`app` *is* your server. `||` means "use the .env value, or 5001 if there isn't one".

```js
app.use(express.json());
```
**Middleware** = a function that runs on every request *before* your route code.
This one reads the JSON the client sent and puts it in `req.body`.
**Without this line `req.body` is `undefined`**, a very common beginner bug.

```js
app.use("/api/books", require("./routes/bookRoutes"));
```
"Any URL starting with `/api/books`, hand it to the router in `bookRoutes.js`."

```js
app.use(errorHandler);
```
Our custom error handler. It **must come after the routes**, because Express runs middleware in order.

```js
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```
Start the server. The arrow function runs once, when the server is ready.
A **port** is like a door number on your computer. Our server is at `http://localhost:5001`.

---

## Part 4: `routes/bookRoutes.js`, the map

```js
const express = require("express");
const router = express.Router();
```
A **router** is a mini-app that just holds routes. We attach it to `/api/books` in server.js.

```js
const { getBooks, getBook, createBook, updateBook, deleteBook } = require("../controllers/bookController");
```
`{ ... }` is **destructuring**: pulling the named functions out of the object the controller exports.
`../` means "go up one folder" (from `routes/` to the project root).

```js
router.route("/").get(getBooks).post(createBook);
router.route("/:id").get(getBook).put(updateBook).delete(deleteBook);
```
`router.route(path)` lets you **chain** several methods on the same path.
Because the router is mounted at `/api/books`:
- `"/"` → `/api/books`
- `"/:id"` → `/api/books/:id`

```js
module.exports = router;
```
`module.exports` = what this file gives to whoever `require`s it.

---

## Part 5: `controllers/bookController.js`, the logic

### The temporary "database"
```js
let books = [
  { id: "1", title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937 },
  ...
];
let nextId = 3;
```
For now, books live in an **array in memory**. Restart the server and every change is gone.
**This is exactly the part MongoDB will replace.** Everything else (routes, error handling) stays the same.

> Your contacts project at this stage only sends messages like `"get all contacts"`.
> This one uses an array so you can *see* data being created and deleted. It makes the switch to MongoDB much easier to understand.

### What a controller looks like
```js
// @desc   Get all books
// @route  GET /api/books
// @access public
const getBooks = asyncHandler(async (req, res) => {
  res.status(200).json(books);
});
```
- The `@desc/@route/@access` lines are **just comments** that document the function. They do nothing.
- `req` (request) = everything the client sent:
  - `req.params.id` → the `:id` from the URL
  - `req.body` → the JSON data (POST/PUT)
  - `req.query` → `?search=hobbit` style values
- `res` (response) = how you reply:
  - `res.status(200)` sets the status code
  - `.json(data)` sends data as JSON **and ends the response**
- `async` lets us `await` things later. **Database calls take time**, so MongoDB code will be `await Book.find()`.

### Validation and throwing errors
```js
const createBook = asyncHandler(async (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    res.status(400);                                      // 1. set the status
    throw new Error("title, author and year are all required"); // 2. throw
  }
  const book = { id: String(nextId++), title, author, year };
  books.push(book);
  res.status(201).json(book);   // 201 = Created
});
```
Never trust client data: always check it. If something's wrong, **set the status, then `throw`**.
The throw jumps straight out of the function into the error handler.

### The 404 helper
```js
const findBookOr404 = (id, res) => {
  const book = books.find((b) => b.id === id);
  if (!book) {
    res.status(404);
    throw new Error(`Book with id ${id} not found`);
  }
  return book;
};
```
getBook, updateBook, and deleteBook all need "find it, or 404", so it's written once and reused.

### The complete file: `controllers/bookController.js`
The sections above show pieces. This is the whole file, all 5 controllers, to type out:

```js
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

// SEND the 5 functions out, so other files can use them
module.exports = { getBooks, getBook, createBook, updateBook, deleteBook };
```

> **To add every book yourself from Thunder Client** instead of starting with two sample books,
> change the top to `let books = [];` and `let nextId = 1;`. Nothing else changes.

---

## Part 6: Error handling: `asyncHandler` and `errorHandler.js`

### Why `asyncHandler`?
When an `async` function throws, the error has to reach Express's error handler.
`asyncHandler(fn)` wraps your function in a try/catch and sends any error onward with `next(err)`.
Without it you'd write this in **every** controller:
```js
try { ... } catch (err) { next(err); }
```
(Express 5 actually does this by itself for async functions, but `asyncHandler` is what most
tutorials use and it does no harm. That's why we keep it.)

### `constants.js`
```js
const constants = { VALIDATION_ERROR: 400, NOT_FOUND: 404, ... };
module.exports = { constants };
```
Names instead of "magic numbers". `constants.NOT_FOUND` explains itself; `404` doesn't.

### `middleware/errorHandler.js`
```js
const errorHandler = (err, req, res, next) => {
```
**4 parameters**: that's how Express recognises an *error* handler. Even if you never use `next`, keep it.

```js
  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;
```
If the controller already set 400/404, use it. If the error was unexpected (status still 200), call it a 500.

```js
  let title;
  switch (statusCode) {
    case constants.VALIDATION_ERROR:
      title = "Validation Failed";
      break;
    case constants.NOT_FOUND:
      title = "Not Found";
      break;
    ...
    default:
      title = "Server Error";
  }
  res.status(statusCode).json({ title, message: err.message, stackTrace: err.stack });
```
The switch only picks a **title**. Then exactly **one** `res.json` sends the response.

---

## Part 7: Run and test it

```bash
npm run dev
```
You should see `Server running on port 5001`.

Test it with **Thunder Client** (VS Code extension) or **Postman**:

| # | Method | URL | Body (JSON) | Expect |
|---|---|---|---|---|
| 1 | GET | `http://localhost:5001/api/books` | – | 200, two books |
| 2 | GET | `http://localhost:5001/api/books/1` | – | 200, The Hobbit |
| 3 | GET | `http://localhost:5001/api/books/99` | – | 404, "Not Found" |
| 4 | POST | `http://localhost:5001/api/books` | `{"title":"Atomic Habits","author":"James Clear","year":2018}` | 201, new book with id 3 |
| 5 | POST | `http://localhost:5001/api/books` | `{"title":"x"}` | 400, "Validation Failed" |
| 6 | PUT | `http://localhost:5001/api/books/1` | `{"year":1938}` | 200, year changed |
| 7 | DELETE | `http://localhost:5001/api/books/2` | – | 200, deleted |
| 8 | GET | `http://localhost:5001/api/books` | – | the list reflects your changes |

For POST/PUT, choose **Body → JSON** in Thunder Client or Postman (this sends the `Content-Type: application/json` header).
Now stop the server (Ctrl+C), start it again, and GET all: your changes are gone. **That's why we need a database.**

---

## Part 8: Two bugs in your Contacts project

Compare your `middleware/errorHandler.js` with the one here:

1. **Missing `break`s.** In a `switch`, once a `case` matches, JS keeps running *every case below it* until it hits a `break`.
   Your `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, and `SERVER_ERROR` cases have no `break`, so a 404
   calls `res.json` four times. You'll get the error **"Cannot set headers after they are sent to the client"**.
   Add a `break;` after each `res.json(...)`.
2. **`default` sends nothing.** If an unexpected error happens while the status is still 200, it hits `default`,
   logs "no error", and never responds, so the request **hangs forever**. Send a 500 response there instead.

Also small: in `server.js`, move `require("dotenv").config()` to the very top.

---

## Part 9: What changes when you add MongoDB (preview)

When you watch the MongoDB video, here's what to watch for. Only a few pieces change:

| Now | With MongoDB |
|---|---|
| `let books = [...]` array | a **Model**, `models/bookModel.js`, made with **Mongoose** (describes what a book looks like) |
| nothing | `config/dbConnection.js` that connects using `CONNECTION_STRING` from `.env` |
| `books.find(...)` | `await Book.findById(id)` |
| `books.push(book)` | `await Book.create({ title, author, year })` |
| editing the object | `await Book.findByIdAndUpdate(id, req.body, { new: true })` |
| `books.filter(...)` | `await Book.findByIdAndDelete(id)` |
| our own `id: "1"` | MongoDB makes `_id` automatically |

Routes, `server.js` structure, `asyncHandler`, and `errorHandler` **all stay the same**. That's the payoff of splitting the code into files.

---

## Quick self-check
Try answering these without looking. If you can, you understand this stage:
1. What does `app.use(express.json())` do, and what breaks without it?
2. What's the difference between `req.params` and `req.body`?
3. Why is `errorHandler` added *after* the routes?
4. Why does `errorHandler` have 4 parameters?
5. Which status code for "created"? For "you forgot a field"?
6. Which file(s) will change when you add MongoDB?
