const express = require("express");
const router = express.Router();

//import budget controller
const { getBudget, addBudget, updateBudget, deleteBudget, getMonthlyBudget, addMonthlyBudget} = require("./BudgetController");

//display budgets
router.get("/", getBudget);

//insert budgets
router.post("/", addBudget);

//update budgets according to id
router.put("/:id", updateBudget);

//delete budgets according to id
router.delete("/:id", deleteBudget);

//fetch monthly budget and its available allocation
router.get("/monthly", getMonthlyBudget);

//save new monthly budget
router.post("/monthly", addMonthlyBudget);

module.exports = router;