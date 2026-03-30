require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Setup
const client = new MongoClient(process.env.MONGO_URI);
let db;

// Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();
    db = client.db(process.env.DB_NAME);
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ DB Connection Error:", err);
  }
}

connectDB();

// ---------------- ROUTES ----------------

// ✅ Create Ticket
app.post("/tickets", async (req, res) => {
  try {
    const ticket = {
      name: req.body.name,
      email: req.body.email,
      issue: req.body.issue,
      status: "Pending",
      createdAt: new Date()
    };

    const result = await db.collection("tickets").insertOne(ticket);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get All Tickets
app.get("/tickets", async (req, res) => {
  try {
    const tickets = await db
      .collection("tickets")
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Update Ticket Status
app.put("/tickets/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const result = await db.collection("tickets").updateOne(
      { _id: new ObjectId(id) },
      { $set: req.body }
    );

    res.json({ message: "Ticket updated", result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete Ticket
app.delete("/tickets/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const result = await db.collection("tickets").deleteOne({
      _id: new ObjectId(id)
    });

    res.json({ message: "Ticket deleted", result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health Check (important for Render)
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});