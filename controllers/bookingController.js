const Booking = require("../model/bookingModel");
const Car = require("../model/carModel");


// ================= CREATE BOOKING =================
exports.createBooking = async (req, res) => {
  try {

    const {
      userId,
      carId,
      pickupDate,
      dropoffDate,
      pickupLocation,
      totalPrice,
    } = req.body;

    // Validate
    if (
      !userId ||
      !carId ||
      !pickupDate ||
      !dropoffDate ||
      !pickupLocation ||
      !totalPrice
    ) {
      return res.status(400).json("All fields required");
    }

    // ✅ Check if car is available
    const car = await Car.findById(carId);

    if (!car) {
      return res.status(404).json("Car not found");
    }

    if (car.isAvailable === false) {
      return res.status(400).json("Car is not available");
    }

    // Create booking
    const newBooking = new Booking({
      userId,
      carId,
      pickupDate,
      dropoffDate,
      pickupLocation,
      totalPrice,
    });

    await newBooking.save();

    res.status(201).json({
      message: "Booking created",
      booking: newBooking,
    });

  } catch (error) {

    console.error("Create Booking Error:", error);

    res.status(500).json("Booking failed");
  }
};



// ================= GET ALL BOOKINGS (ADMIN) =================
exports.getAllBookings = async (req, res) => {
  try {

    const bookings = await Booking.find()
      .populate("userId", "username email")
      .populate("carId", "name imageURL pricePerDay isAvailable")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (err) {

    console.error("Get bookings error:", err);

    res.status(500).json({
      message: "Failed to fetch bookings",
      error: err.message,
    });
  }
};



// ================= APPROVE BOOKING =================
exports.approveBooking = async (req, res) => {
  try {

    // Find booking
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json("Booking not found");
    }

    if (booking.status === "CONFIRMED") {
      return res.status(400).json("Already approved");
    }

    // Update booking
    booking.status = "CONFIRMED";
    await booking.save();

    // ✅ Block the car
    await Car.findByIdAndUpdate(
      booking.carId,
      { isAvailable: false }
    );

    res.status(200).json({
      message: "Booking approved and car blocked",
    });

  } catch (error) {

    console.error("Approve Error:", error);

    res.status(500).json("Approve failed");
  }
};



// ================= REJECT BOOKING =================
exports.rejectBooking = async (req, res) => {
  try {

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "REJECTED" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json("Booking not found");
    }

    res.status(200).json("Booking rejected");

  } catch (error) {

    console.error("Reject Error:", error);

    res.status(500).json("Reject failed");
  }
};



// ================= GET USER BOOKINGS =================
exports.getUserBookings = async (req, res) => {
  try {

    const userId = req.params.userId;

    const bookings = await Booking.find({ userId })
      .populate("carId", "name imageURL pricePerDay isAvailable")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (error) {

    console.error("Get User Bookings Error:", error);

    res.status(500).json("Failed to fetch user bookings");
  }
};


// ================= ADMIN DASHBOARD STATS =================
exports.getAdminStats = async (req, res) => {
  try {

    const totalCars = await Car.countDocuments();

    const availableCars = await Car.countDocuments({
      isAvailable: true,
    });

    const totalBookings = await Booking.countDocuments();

    res.status(200).json({
      totalCars,
      availableCars,
      totalBookings,
    });

  } catch (error) {
    console.error("Admin Stats Error:", error);

    res.status(500).json("Failed to fetch admin stats");
  }
};
