// const express = require("express");
// const router = express.Router();

// const bookingController = require("../controllers/bookingController");
// const verifyToken = require("../middlewares/verifyToken");
// const verifyAdmin = require("../middlewares/verifyAdmin");

// // USER: Create booking
// router.post(
//   "/create-booking",
//   verifyToken,
//   bookingController.createBooking
// );

// // ADMIN: Get all bookings
// router.get(
//   "/admin/bookings",
//   verifyToken,
//   verifyAdmin,
//   bookingController.getAllBookings
// );

// // ADMIN: Approve
// router.put(
//   "/approve-booking/:id",
//   verifyToken,
//   verifyAdmin,
//   bookingController.approveBooking
// );

// // ADMIN: Reject
// router.put(
//   "/reject-booking/:id",
//   verifyToken,
//   verifyAdmin,
//   bookingController.rejectBooking
// );

// // USER: Get my bookings
// router.get(
//   "/user/bookings/:id",
//   verifyToken,
//   bookingController.getUserBookings
// );

// module.exports = router;
