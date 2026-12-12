const db = require("../config/db");

//get budget for user
const getBudget = (req, res) => {
    const { user_id } = req.query;

    if (!user_id) {
        return res.status(400).json({
            message: "User id is required"
        });
    }

    const display = `SELECT id, user_id, category, amount, DATE_FORMAT(month, '%Y-%m') AS month, created_at FROM budgets WHERE user_id=? ORDER BY month DESC`;

    db.query(display, [user_id], (err, results) => {
        if (err) {
            console.error("Get budget error:", err);
            return res.status(500).json({
                message: "Failed to fetch budget",
                error: err.message
            });
        }

        return res.status(200).json(results);
    });
}

//Add new Budget
const addBudget = async (req, res) => {
    const { user_id, category, amount, month } = req.body;

    if (!user_id || typeof category !== "string" || !category.trim() || amount === undefined || amount === null || !month) {
        return res.status(400).json({
            message: "All Field are required to fill"
        })
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Budget should be greater then 0"
        })
    }

    //validate Date format and valid month
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({
            message: "Month must be in YYYY-MM format"
        });
    }

    //store first day of transaction of selected month
    const budgetMonth = `${month}-01`;

    let connection;
    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        //lock monthly budget until transaction complete
        const [monthly] = await connection.execute(
            `SELECT amount FROM monthly_budgets WHERE user_id=? AND month=? FOR UPDATE`,
            [user_id, budgetMonth]
        );

        //monthly budget is required before adding category budget
        if (monthly.length === 0) {
            await connection.rollback();
            return res.status(400).json({
                message: "Monthly Budget should be declare first"
            });
        }

        //read existing category
        const [categories] = await connection.execute(
            `SELECT amount FROM budgets WHERE user_id=? AND month=? FOR UPDATE`,
            [user_id, budgetMonth]
        );

        //calculate amount in paise to avoid decimal rounding errors
        const monthlyAmount = Math.round(Number(monthly[0].amount) * 100);
        const categoryAmount = Math.round(Number(amount) * 100);

        const allocatedAmount = categories.reduce(
            (total, row) => total + Math.round(Number(row.amount) * 100), 0
        );

        const availableAmount = monthlyAmount - allocatedAmount;

        //check new category fits within monthly budget
        if (categoryAmount <= 0 || categoryAmount > availableAmount) {
            await connection.rollback();

            return res.status(400).json({
                message: "Budget should be positive number within the available monthly budget",
                available_amount: availableAmount / 100
            });
        }

        //save the category budget
        const [result] = await connection.execute(
            `INSERT INTO budgets (user_id, category, amount, month) VALUES (?,?,?,?)`,
            [user_id, category, categoryAmount / 100, budgetMonth]
        );

        await connection.commit();
        return res.status(201).json({
            message: "Budget Added successfully",
            budgetId: result.insertId
        });
    }
    catch (err) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback error", rollbackError);
            }
        }

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Budget already exist for this category and month"
            });
        }

        console.error("Add budget error:", err);

        return res.status(500).json({
            message: "Faile to add budget"
        });
    }
    finally {
        if (connection)
            connection.release();
    }
};

//Update the budget
const updateBudget = async (req, res) => {
    const { id } = req.params;
    const { user_id, category, amount, month } = req.body;

    //check weather all field are provided
    if (!user_id || typeof category !== "string" || !category.trim() || amount === undefined || amount === null || !month) {
        return res.status(400).json({
            message: "All required fields must be filled"
        });
    }

    //check weather the amount is valid or not
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "amount must be greater then 0"
        });
    }

    //validate Date format and valid month
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({
            message: "Month must be in YYYY-MM format"
        });
    }

    const budgetMonth = `${month}-01`;

    let connection;

    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        // Lock the monthly budget before checking allocations
        const [monthly] = await connection.execute(
            `SELECT amount FROM monthly_budgets WHERE user_id=? AND month=? FOR UPDATE`,
            [user_id, budgetMonth]
        );

        if (monthly.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                message: "Monthly budget not found"
            });
        }

        // Get the existing budget
        const [existingBudget] = await connection.execute(
            `SELECT id, amount, DATE_FORMAT(month, '%Y-%m') AS month FROM budgets WHERE id=? AND user_id=? FOR UPDATE`,
            [id, user_id]
        );

        // Check if the budget exists
        if (existingBudget.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Budget not found"
            });

        }

        if (existingBudget[0].month !== month) {
            await connection.rollback();

            return res.status(400).json({
                message: "Budget does not belong to the selected month"
            });
        }

        const monthlyAmount = Math.round(Number(monthly[0].amount) * 100);
        const updatedAmount = Math.round(Number(amount) * 100);

        // Get other category budgets for the selected month
        const [categories] = await connection.execute(
            `SELECT amount FROM budgets WHERE user_id=? AND month=? AND id!=? FOR UPDATE`,
            [user_id, budgetMonth, id]
        );

        // Calculate total allocation of other categories
        const allocatedAmount = categories.reduce(
            (total, row) => total + Math.round(Number(row.amount) * 100),
            0
        );

        const availableAmount = monthlyAmount - allocatedAmount;

        // Check if the updated budget exceeds the monthly limit
        if (updatedAmount > availableAmount) {
            await connection.rollback();

            return res.status(400).json({
                message: "Updated budget exceeds the available monthly budget",
                available_amount: availableAmount / 100
            });
        }

        // Update the existing category budget
        const [result] = await connection.execute(
            `UPDATE budgets SET category=?, amount=? WHERE id=? AND user_id=?`,
            [category.trim(), updatedAmount / 100, id, user_id]
        );

        // Commit the transaction
        await connection.commit();

        return res.status(200).json({
            message: "Budget updated successfully"
        });

    }
    catch (err) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback error:", rollbackError);
            }
        }

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Budget already exists for this category and month"
            });
        }

        console.error("Update budget error:", err);

        return res.status(500).json({
            message: "Failed to update budget"
        });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

//deleting existing budget
const deleteBudget = (req, res) => {
    const { id } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
        return res.status(400).json({
            message: "User id required"
        });
    }

    //delete query
    const remove = `DELETE FROM budgets WHERE id=? AND user_id=?`;

    //execute query
    db.query(remove, [id, user_id], (err, result) => {
        if (err) {
            console.error("Delete Budget Error", err);

            return res.status(500).json({
                message: "Failed to delete budget"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Budget Not found"
            });
        }

        return res.status(200).json({
            message: "Budget deleted successfully"
        });
    });
};

//get monthly budgets
const getMonthlyBudget = (req, res) => {
    const { user_id, month } = req.query;

    //check whether required fields and provide or not
    if (!user_id || !month) {
        return res.status(400).json({
            message: "User id and month are required"
        });
    }

    //Validate the selected month
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({
            message: "Month must be in YYYY-MM format with a valid month"
        });
    }

    //Convert the month into its first-day date
    const budgetMonth = `${month}-01`;

    const sql = ` SELECT
            mb.id,
            mb.user_id,
            mb.amount,
            DATE_FORMAT(mb.month, '%Y-%m') AS month,
            COALESCE(SUM(b.amount), 0) AS allocated_amount,
            mb.amount - COALESCE(SUM(b.amount), 0) AS available_amount
        FROM monthly_budgets AS mb
        LEFT JOIN budgets AS b
            ON b.user_id = mb.user_id
            AND b.month = mb.month
        WHERE mb.user_id = ? AND mb.month = ?
        GROUP BY mb.id, mb.user_id, mb.amount, mb.month
    `;

    db.query(sql, [user_id, budgetMonth], (err, results) => {
        if (err) {
            console.error("Get monthly budget error", err);

            return res.status(500).json({
                message: "Failed to fetch monthly budget"
            });
        }

        if (results.length === 0) {
            return res.status(200).json(null);
        }

        //Convert database decimal values into numbers
        const budget = {
            ...results[0],
            amount: Number(results[0].amount),
            allocated_amount: Number(results[0].allocated_amount),
            available_amount: Number(results[0].available_amount)
        };

        return res.status(200).json(budget);
    });
};

// Add a monthly budget
const addMonthlyBudget = async (req, res) => {
    const { user_id, amount, month } = req.body;

    if (!user_id || amount === undefined || amount === null || !month) {
        return res.status(400).json({
            message: "User id, amount and month are required"
        });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Monthly budget must be greater than 0"
        });
    }

    // Validate the month format and range
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({
            message: "Month must be in YYYY-MM format with a valid month"
        });
    }

    const budgetMonth = `${month}-01`;

    let connection;


    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        // Lock the existing monthly budget
        const [monthly] = await connection.execute(
            `SELECT id, amount FROM monthly_budgets
     WHERE user_id=? AND month=? FOR UPDATE`,
            [user_id, budgetMonth]
        );

        // Create a monthly budget if it does not exist
        if (monthly.length === 0) {
            await connection.execute(
                `INSERT INTO monthly_budgets (user_id, amount, month)
         VALUES (?, ?, ?)`,
                [user_id, Math.round(Number(amount) * 100) / 100, budgetMonth]
            );
        }

        // Get total allocated category budget
        const [categories] = await connection.execute(
            `SELECT amount FROM budgets
     WHERE user_id=? AND month=? FOR UPDATE`,
            [user_id, budgetMonth]
        );

        // Calculate total allocation in paise
        const allocatedAmount = categories.reduce(
            (total, row) => total + Math.round(Number(row.amount) * 100),
            0
        );

        const monthlyAmount = Math.round(Number(amount) * 100);

        // Ensure monthly budget covers all category allocations
        if (monthlyAmount < allocatedAmount) {
            await connection.rollback();

            return res.status(400).json({
                message: "Monthly budget cannot be less than allocated category budgets",
                allocated_amount: allocatedAmount / 100
            });
        }

        // Update the existing monthly budget
        if (monthly.length > 0) {
            await connection.execute(
                `UPDATE monthly_budgets SET amount=? WHERE id=? AND user_id=?`,
                [monthlyAmount / 100, monthly[0].id, user_id]
            );
        }

        // Commit the transaction
        await connection.commit();

        return res.status(200).json({
            message: "Monthly budget saved successfully"
        });

    }
    catch (err) {
        if (connection) 
        {
            try 
            {
                await connection.rollback();
            } catch (rollbackError) 
            {
                console.error("Rollback error:", rollbackError);
            }
        }

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Monthly budget already exists. Please try again."
            });
        }

        console.error("Monthly budget error:", err);

        return res.status(500).json({
            message: "Failed to save monthly budget"
        });

    }
    finally {
        if (connection) {
            connection.release();
        }
    }
    
};

module.exports = { getBudget, addBudget, updateBudget, deleteBudget, getMonthlyBudget, addMonthlyBudget };