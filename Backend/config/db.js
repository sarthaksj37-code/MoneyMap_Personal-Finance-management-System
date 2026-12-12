const mysql = require("mysql2");
const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "Moneymap",
    waitForConnections: true,
    connectionLimit: 10
});

db.getConnection((err, connection) =>{
    if(err) {
        console.log("Database connection failed: ", err.message);
        return;
    }

    console.log("Mysql Connected Successfully!");
    connection.release();
});

module.exports = db;