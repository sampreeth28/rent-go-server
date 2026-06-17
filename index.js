require("dotenv").config();
const express = require("express");
const cors = require("cors");
require("./config/db");
const path = require("path");

const userRoutes = require("./routes/routing");
const carRoutes = require("./routes/carRouting");
const uploadRoutes = require("./routes/uploadRoutes"); // ✅ ADD
const paymentRoutes = require("./routes/paymentRoutes");
const bookingRoutes = require('./routes/bookingRoutes');
const RentServer = express();

// Enable CORS
RentServer.use(
  cors({
    origin: [
    "http://localhost:5173",
    "https://rent-go-frontend-1bcv.vercel.app"
  ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parser
RentServer.use(express.json());
RentServer.use(express.urlencoded({ extended: true }));

// ✅ STATIC FILES (MUST BE BEFORE ROUTES)
RentServer.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Routes
RentServer.use(userRoutes);
RentServer.use(carRoutes);
RentServer.use(uploadRoutes); // ✅ ADD
RentServer.use('/api/bookings', bookingRoutes);
RentServer.use('/api/payment', paymentRoutes);

// Home route
RentServer.get("/", (req, res) => {
  res
    .status(200)
    .send("<h1>Rent&go Server Started on PORT 3000...</h1>");
});

const PORT = 3000;

RentServer.listen(PORT, () => {
  console.log(`Rent&go Server Started on PORT ${PORT}...`);
});
