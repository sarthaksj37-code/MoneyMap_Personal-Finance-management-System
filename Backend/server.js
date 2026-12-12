require("dotenv").config();
const express = require("express");
const cors = require("cors");

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./Transactions/TransactionRoute");
const budgetRoutes = require("./Budget/BudgetRoute");
const app = express();

app.use(cors());
app.use(express.json());
const PORT = 5000;

//testing the route
app.get("/", (req, res) =>{
    res.send("MoneyMap is running");
})

//auth routes
app.use("/api/auth", authRoutes);

app.get("/", (req, res) =>{
    res.send("MoneyMap Backend is running");
});

//transaction routes
app.use("/api/transactions", transactionRoutes);

//Budget
app.use("/api/budgets", budgetRoutes);


app.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});