require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const mongoSanitize = require("express-mongo-sanitize");



require("./jobs/overdueTaskJob");
const cors = require("cors");


const app = express();
app.use(cors());
app.use(express.json());
const forceHttps = require("./middleware/forceHttps");
const helmet = require("helmet");



app.use(mongoSanitize());
app.use(forceHttps);
app.use(helmet());
const signupRoutes = require("./routes/signupRoutes");
const loginRoutes = require("./routes/loginRoutes");
const logoutRoutes = require("./routes/logoutRoutes");
const taskRoutes = require("./routes/taskRoutes");


app.use("/auth", signupRoutes);
app.use("/auth", loginRoutes);
app.use("/auth", logoutRoutes);
app.use("/tasks", taskRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
