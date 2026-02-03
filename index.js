require('dotenv').config();
const express = require('express');
const cors = require('cors');
require('./config/db');

const userRoutes = require('./routes/routing');
const carRoutes = require('./routes/carRouting');
const bookingRoutes = require('./routes/bookingRoutes'); // ✅ ADD

const RentServer = express();

// Enable CORS
RentServer.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
RentServer.use(express.json());
RentServer.use(express.urlencoded({ extended: true }));

// Routes
RentServer.use(userRoutes);
RentServer.use(carRoutes);
RentServer.use(bookingRoutes); // ✅ ADD

// Home route
RentServer.get('/', (req, res) => {
  res.status(200).send('<h1>Rent&go Server Started on PORT 3000...</h1>');
});

const PORT = 3000;

RentServer.listen(PORT, () => {
  console.log(`Rent&go Server Started on PORT ${PORT}...`);
});
