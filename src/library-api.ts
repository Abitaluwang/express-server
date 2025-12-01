import express, { Request, Response } from "express"; //web framework for Node.js
import mongoose, { Schema, Document } from "mongoose"; //MongoDB object modeling tool

const app = express(); // create express app
const PORT = 3000; // port number where the server will run

// Middleware to parse JSON request body

app.use(express.json()); 

// ---------- MongoDB Connection ---------- // //npx tsx src/library-api.ts
mongoose
  .connect("mongodb://127.0.0.1:27017/library")  //connects to mongodb database
  .then(() => console.log("✅ MongoDB connected")) //logs if connection is successful
  .catch((err) => console.error("❌ Connection error:", err)); //logs if connection fails

// ---------- Define Schemas & Models ---------- //
interface IAuthor extends Document { //shape of an object
  name: string; // author's name
}

interface IBook extends Document { //shape of an object
  title: string; // book title
  authorId: mongoose.Types.ObjectId; // reference to Author
}

const authorSchema = new Schema<IAuthor>({ //schema for author
  name: { type: String, required: true }, // name is required
});

const bookSchema = new Schema<IBook>({ //schema for book
  title: { type: String, required: true }, // title is required
  authorId: { type: Schema.Types.ObjectId, ref: "Author", required: true }, // reference to Author
});

const Author = mongoose.model<IAuthor>("Author", authorSchema); //model for author
const Book = mongoose.model<IBook>("Book", bookSchema); //model for book

// ---------- ROUTES ---------- //

app.get("/", (req: Request, res: Response) => { //root route
  res.send("🚀 Server & MongoDB are working!"); 
});

// ========== AUTHORS ========== //
app.get("/authors", async (req: Request, res: Response) => { //get all authors
  const authors = await Author.find(); //get all authors from MongoDB
  res.json(authors); //send authors as json response
});

app.get("/authors/:id", async (req: Request, res: Response) => { //get author by id
  const author = await Author.findById(req.params.id); //find author by id
  if (!author) return res.status(404).json({ message: "Author not found" }); //if not found, send 404
  res.json(author); //send author as json response
});

app.post("/authors", async (req: Request, res: Response) => { //create new author
  const newAuthor = new Author(req.body); //create new author using model
  await newAuthor.save(); //save to MongoDB
  res.status(201).json(newAuthor); //201 means Created successfully.
});

app.put("/authors/:id", async (req: Request, res: Response) => { //update author by id
  const updatedAuthor = await Author.findByIdAndUpdate(req.params.id, req.body, { new: true }); //find author by id and update
  if (!updatedAuthor) return res.status(404).json({ message: "Author not found" });//if not found, send 404
  res.json(updatedAuthor);//send updated author as json response
});

app.delete("/authors/:id", async (req: Request, res: Response) => { //delete author by id
  const authorId = req.params.id; //get author id from request params
  const author = await Author.findByIdAndDelete(authorId); //find author by id and delete
  if (!author) return res.status(404).json({ message: "Author not found" }); //if not found, send 404

  await Book.deleteMany({ authorId });//delete all books by this author
  res.json({ message: "Author and their books deleted" });   //send success message
});

// ========== BOOKS ========== //
app.get("/books", async (req: Request, res: Response) => { //get all books
  const books = await Book.find().populate("authorId", "name"); //populate author details
  res.json(books);//send books as json response
});

app.get("/books/:id", async (req: Request, res: Response) => {//get book by id
  const book = await Book.findById(req.params.id).populate("authorId", "name"); //populate author details
  if (!book) return res.status(404).json({ message: "Book not found" }); //if not found, send 404
  res.json(book); //send book as json response
});

app.post("/books", async (req: Request, res: Response) => { //create new book
  const newBook = new Book(req.body); //create new book using model
  await newBook.save(); //save to MongoDB
  res.status(201).json(newBook); //201 means Created successfully.
});

app.put("/books/:id", async (req: Request, res: Response) => { //update book by id
  const updatedBook = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });//find book by id and update
  if (!updatedBook) return res.status(404).json({ message: "Book not found" }); //if not found, send 404
  res.json(updatedBook);  //send updated book as json response
});

app.delete("/books/:id", async (req: Request, res: Response) => { //delete book by id
  await Book.findByIdAndDelete(req.params.id);//find book by id and delete
  res.json({ message: "Book deleted" }); //send success message
});

// ---------- Start Server ---------- //
app.listen(PORT, () => { //start server
  console.log(`✅ Server running at http://localhost:${PORT}`); 
});
