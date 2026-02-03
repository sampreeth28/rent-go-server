// backend/routes/carRoutes.js
const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');

// Car API Routes

// 1. Add a new car
router.post('/addCar', carController.addCar);

// 2. Get all cars
router.get('/getAllCars', carController.getAllCars);

// 3. Get cars by location and date (NEW - for location & date filtering)
router.get('/getCarsByLocationAndDate', carController.getCarsByLocationAndDate);

// 4. Get car by ID
router.get('/getCarById/:id', carController.getCarById);

// 5. Update car details
router.put('/updateCar/:id', carController.updateCar);

// 6. Delete car
router.delete('/deleteCar/:id', carController.deleteCar);

// 7. Add booking to car (NEW - for tracking bookings)
router.post('/addBooking/:carId', carController.addBooking);

module.exports = router;