const express = require("express");

//create a router object to define transaction routes
const router = express.Router();

//import TransactionController
const {addTransaction, getTransaction, updateTransaction, deleteTransaction} = require("./TransactionController");

//display transaction
router.get("/", getTransaction);

//insert transaction
router.post("/", addTransaction);

//update transaction by id
router.put("/:id", updateTransaction);

//Delete transaction by id
router.delete('/:id', deleteTransaction);

module.exports = router;