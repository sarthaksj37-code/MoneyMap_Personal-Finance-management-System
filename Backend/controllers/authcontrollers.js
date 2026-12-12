const db = require("../config/db");
const bcrypt = require("bcrypt");


const signup = async (req, res) =>{
    try {
        const {name, email, password} = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All Fields are required"
            });
        }

        //store user in existingUser
        const [existingUser] = await db.promise().query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        //Check if user user exist or not
        if(existingUser.length > 0) {
            return res.status(409).json({
                message: "Email already resgistered!"
            });
        }

        const hashedpassword = await bcrypt.hash(password, 10);

        await db.promise().query(
            "INSERT INTO users (name, email, password) VALUES (?,?,?)", [name, email, hashedpassword] 
        );

        res.status(201).json({
            message: "User registered successfully"
        });
    } catch (error) {
        console.error("Signup Error:", error);
        
        res.status(500).json({
            message: "Server Error"
        });
    }
};


//login page
const login = async (req,res) => {
    try {
        console.log("body:", req.body); //tempropry
        const {email, password} = req.body;

        if(!email || !password) {
            return res.status(400).json({
                message: "All Fields are required"
            })
        }

        //finding the user
        const [users] = await db.promise().query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        //User not found
        if(users.length === 0) {
            return res.status(401).json({
                message: "User Not Found!!"
            });
        }

        const user = users[0];
        //comparing the pass
        console.log("Enter password:", password);
        console.log("Database password:", user.password);


        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password match:", isPasswordCorrect);

        if(!isPasswordCorrect) {
            return res.status(401).json({
                message: "Password is Incorrect"
            });
        }

        res.status(200).json({
            message: "Login successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch(error) {
        console.error("Login error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {signup, login};