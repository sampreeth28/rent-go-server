// backend/routes/bookingRoutes.js
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// Create booking (after payment)
router.post('/create-booking', bookingController.createBooking);

// Get all bookings (admin)
router.get('/all-bookings', bookingController.getAllBookings);

// Get pending bookings (admin)
router.get('/pending-bookings', bookingController.getPendingBookings);

// Get user bookings
router.get('/user-bookings/:userId', bookingController.getUserBookings);

// Get booking details
router.get('/booking/:bookingId', bookingController.getBookingDetails);

// Approve booking (admin)
router.put('/approve-booking/:id', bookingController.approveBooking);

// Reject booking (admin)
router.put('/reject-booking/:id', bookingController.rejectBooking);

// Cancel booking (user)
router.put('/cancel-booking/:id', bookingController.cancelBooking);

// Admin stats
router.get('/admin-stats', bookingController.getAdminStats);

module.exports = router;