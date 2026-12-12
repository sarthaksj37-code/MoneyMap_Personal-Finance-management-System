const db = require("../config/db");

const addTransaction = (req, res)=>{
    //Extract trasaction details from frontend
    const{
        user_id,
        title,
        amount,
        type, 
        category,
        description,
        transaction_date
    } = req.body; //body is present in frontend


    if(!user_id || !title || !amount || !type || !category || !transaction_date)
    {
        return res.status(400).json({
            message: "please fill all required fields"
        });
    }

    if (type != "income" && type != "expense") 
    {
        return res.status(400).json({
            message: "Type must be Income or Expense"
        });
    }

    const insert = `INSERT INTO transactions(user_id, title, amount, type, category, description, transaction_date) VALUES (?,?,?,?,?,?,?)`;

    const values =[user_id, title, amount, type, category, description, transaction_date];

    db.query(insert, values, (err, result)=>{
        if(err)
        {
            console.error(err);

            return res.status(500).json({
                //500 error means unexpected condition
                message: "Failed to add Transaction"
            });
        }

        res.status(201).json({
            message: "Transaction added Successfully",
            transactionId: result.insertId
        });
    });
};

//display data
const getTransaction = (req, res)=>{
    const {user_id} = req.query;

    if(!user_id)
    {
        return res.status(400).json({
            message: "User id is required"
        });
    }

    const display = `SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC`;

    db.query(display, [user_id], (err, result)=>{
        if(err)
        {
            console.error(err);
            return res.status(500).json({
                message: "Transaction Failed"
            });
        }

        res.status(200).json(result);
    });
}

//edit data
const updateTransaction = (req, res)=>{
    //get transaction id through url
    const {id} = req.params;

    //req data from frontend
    const{
        user_id,
        title,
        amount,
        type, 
        category,
        description,
        transaction_date
    } = req.body;

    //check if all field is filled
    if(!user_id || !title || !amount || !type || !category || !transaction_date)
    {
        return res.status(400).json({
            message: "please fill all required fields"
        });
    }

    const update = `UPDATE transactions SET title=?, amount=?, type=?, category=?, description=?,transaction_date=? WHERE id=? AND user_id=?`;

    const values =[title, amount, type, category, description || "", transaction_date, id, user_id];

    db.query(update, values, (err, result)=>{
        if(err)
        {
            console.error(err);
            return res.status(500).json({
                message:"Update failed"
            });
        }

        //check whether the transaction exist for this user
        if(result.affectedRows === 0)
        {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        //update successfully
        res.status(200).json({
            message:"Updated Successfully",

        });
    });
}

const deleteTransaction = (req, res) =>{
    const {id} = req.params;
    const {user_id} = req.body;

    const del = "DELETE FROM transactions WHERE id=? AND user_id=?";
    db.query(del, [id, user_id], (err,result) =>{
        if(err)
        {
            return res.status(500).json({
                message: "Error to delete a Transaction",
                error: err
            });
        }

        if(result.affectedRows === 0 )
        {
            return res.status(404).json({
                message: "Transaction not found"
            })
        }

        return res.status(200).json({
            message: "Transaction Deleted Successfully"
        });
    });
}

//export the function so transactionRoute.js can use it
module.exports = {addTransaction, getTransaction, updateTransaction, deleteTransaction};