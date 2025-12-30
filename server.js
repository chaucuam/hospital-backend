const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");


const connectDB = require("./config/db");
const appointmentRoutes = require("./routes/appointmentRoutes");
const resultRoutes = require("./routes/resultRoutes");
console.log("👉 resultRoutes =", require("./routes/resultRoutes"));

dotenv.config();


connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/appointments", appointmentRoutes);
app.use("/api/results", resultRoutes);

app.use("/api/auth", require("./routes/authRoutes"));


app.get("/", (req, res) => {
  res.send("🏥 Hospital backend is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("🚀 Server running at http://localhost:" + PORT);
});
