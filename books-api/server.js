// 1. Load the variables from .env into process.env (must run first)
require("dotenv").config();

const express = require("express");
const errorHandler = require("./middleware/errorHandler");

// 2. Create the app (this is your server)
const app = express();
const port = process.env.PORT || 5001;

// 3. Middleware: turn a JSON request body into a JS object at req.body
app.use(express.json());

// 4. Routes: every URL that starts with /api/books goes to bookRoutes
app.use("/api/books", require("./routes/bookRoutes"));

// 5. Error handler: must be added AFTER the routes
app.use(errorHandler);

// 6. Start listening for requests
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
