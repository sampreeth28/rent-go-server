const express = require("express");
const router = express.Router();
const {
  cancelBooking,
} = require("../controllers/bookingController");


const bookingController = require("../controllers/bookingController");

// Create booking (User)
router.post("/create-booking", bookingController.createBooking);

// Cancel booking (User)
router.put("/cancel-booking/:id", cancelBooking);

// Get all bookings (Admin)
router.get("/admin/bookings", bookingController.getAllBookings);

// Approve booking
router.put("/approve-booking/:id", bookingController.approveBooking);

// Reject booking
router.put("/reject-booking/:id", bookingController.rejectBooking);


// Get bookings of logged in user
router.get(
  "/user/bookings/:userId",
  bookingController.getUserBookings
);

// ================= ADMIN STATS =================
router.get("/admin/stats", bookingController.getAdminStats);

module.exports = router;



module.exports = router;
