require("dotenv").config();
const express = require("express");
const cors = require("cors");

const deviceRoutes = require("./routes/deviceRoutes");  

let app = express();
app.use(cors());
app.use(express.json());

app.use("/", deviceRoutes); 

app.listen(9000, () => { console.log("Server is running on port 9000") })