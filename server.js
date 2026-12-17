
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// JSON file location
const DB_FILE = path.join(__dirname, "data", "db.json");

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Read JSON data
function readData() {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

// Write JSON data
function saveData(data) {
    fs.writeFileSync(
        DB_FILE,
        JSON.stringify(data, null, 2)
    );
}

// API 1: Get all information
app.get("/api/data", (req, res) => {
    const data = readData();

    res.json({
        crops: data.crops,
        marketPrices: data.marketPrices,
        schemes: data.schemes,
        weather: data.weather
    });
});

// API 2: Farmer registration
app.post("/api/farmers", (req, res) => {

    const {
        name,
        phone,
        village,
        landSize,
        crops
    } = req.body;

    if (!name || !phone || !village) {
        return res.status(400).json({
            message: "Please enter all required details."
        });
    }

    const data = readData();

    const farmer = {
        id: Date.now(),
        name,
        phone,
        village,
        landSize: Number(landSize) || 0,
        crops: crops || ""
    };

    data.farmers.push(farmer);

    saveData(data);

    res.status(201).json({
        message: "Farmer registered successfully!"
    });
});

// API 3: Submit feedback
app.post("/api/feedback", (req, res) => {

    const { name, message } = req.body;

    if (!name || !message) {
        return res.status(400).json({
            message: "Please enter your feedback."
        });
    }

    const data = readData();

    const feedback = {
        id: Date.now(),
        name,
        message
    };

    data.feedback.push(feedback);

    saveData(data);

    res.status(201).json({
        message: "Feedback submitted successfully!"
    });
});

// API 4: Admin statistics
app.get("/api/admin", (req, res) => {

    const data = readData();

    res.json({
        farmerCount: data.farmers.length,
        feedbackCount: data.feedback.length,
        farmers: data.farmers,
        feedback: data.feedback
    });
});

// Start server
app.listen(PORT, () => {
    console.log(
        `Server running at http://localhost:${PORT}`
    );
});
