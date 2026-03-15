const Booking = require("../model/bookingModel");
const Car = require("../model/carModel");


// ================= CREATE BOOKING (AFTER PAYMENT) =================
exports.createBooking = async (req, res) => {
  try {

    const {
      userId,
      carId,
      pickupDate,
      dropoffDate,
      pickupLocation,
      totalPrice,
      paymentId,
      paymentStatus,
      userDetails,
      carDetails,
    } = req.body;

    // Validate required fields
    if (
      !userId ||
      !carId ||
      !pickupDate ||
      !dropoffDate ||
      !pickupLocation ||
      !totalPrice ||
      !paymentId
    ) {
      return res.status(400).json("All fields required");
    }

    // Check payment status
    if (paymentStatus !== 'completed') {
      return res.status(400).json("Payment must be completed");
    }

    // ✅ Check if car is available
    const car = await Car.findById(carId);

    if (!car) {
      return res.status(404).json("Car not found");
    }

    if (car.isAvailable === false) {
      return res.status(400).json("Car is not available");
    }

    // Check for booking conflicts
    const existingBooking = await Booking.findOne({
      carId: carId,
      $or: [
        {
          pickupDate: { $lt: new Date(dropoffDate) },
          dropoffDate: { $gt: new Date(pickupDate) },
          status: { $in: ['PENDING', 'CONFIRMED'] }
        }
      ]
    });

    if (existingBooking) {
      return res.status(400).json("Car is already booked for these dates");
    }

    // Create booking with payment info
    const newBooking = new Booking({
      userId,
      carId,
      pickupDate,
      dropoffDate,
      pickupLocation,
      totalPrice,
      paymentId,      // Add payment ID
      paymentStatus: 'completed',  // Mark as paid
      userDetails: {
        name: userDetails?.name || '',
        email: userDetails?.email || '',
        phone: userDetails?.phone || ''
      },
      carDetails: {
        name: carDetails?.name || car.name,
        brand: carDetails?.brand || car.brand,
        pricePerDay: carDetails?.pricePerDay || car.pricePerDay
      },
      status: 'PENDING'  // Waiting for admin approval
    });

    await newBooking.save();

    console.log('✅ Booking created after payment:', newBooking._id);

    res.status(201).json({
      message: "Booking created successfully. Waiting for admin approval.",
      booking: newBooking,
    });

  } catch (error) {

    console.error("Create Booking Error:", error);

    res.status(500).json({
      message: "Booking failed",
      error: error.message
    });
  }
};



// ================= GET ALL BOOKINGS (ADMIN) =================
exports.getAllBookings = async (req, res) => {
  try {

    const bookings = await Booking.find()
      .populate("userId", "username email licenseImage")
      .populate("carId", "name imageURL licenseImage pricePerDay isAvailable")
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



// ================= GET PENDING BOOKINGS (ADMIN) =================
exports.getPendingBookings = async (req, res) => {
  try {

    const bookings = await Booking.find({ status: 'PENDING' })
      .populate("userId", "username email licenseImage")
      .populate("carId", "name imageURL licenseImage pricePerDay isAvailable")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (err) {

    console.error("Get pending bookings error:", err);

    res.status(500).json({
      message: "Failed to fetch pending bookings",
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

    // Only approve if payment is completed
    if (booking.paymentStatus !== 'completed') {
      return res.status(400).json("Payment not confirmed");
    }

    // Update booking
    booking.status = "CONFIRMED";
    booking.approvedAt = new Date();
    await booking.save();

    // ✅ Block the car
    await Car.findByIdAndUpdate(
      booking.carId,
      { isAvailable: false }
    );

    console.log('✅ Booking approved:', req.params.id);

    res.status(200).json({
      message: "Booking approved and car blocked",
      booking
    });

  } catch (error) {

    console.error("Approve Error:", error);

    res.status(500).json({
      message: "Approve failed",
      error: error.message
    });
  }
};



// ================= REJECT BOOKING =================
exports.rejectBooking = async (req, res) => {
  try {

    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json("Rejection reason required");
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        status: "REJECTED",
        rejectReason: reason,
        rejectedAt: new Date()
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json("Booking not found");
    }

    // TODO: Process refund if payment was made
    // if (booking.paymentId) {
    //   await stripe.refunds.create({
    //     payment_intent: booking.paymentId,
    //   });
    // }

    console.log('❌ Booking rejected:', req.params.id);

    res.status(200).json({
      message: "Booking rejected with reason",
      booking,
    });

  } catch (error) {
    console.error("Reject Error:", error);

    res.status(500).json({
      message: "Reject failed",
      error: error.message
    });
  }
};




// ================= GET USER BOOKINGS =================
exports.getUserBookings = async (req, res) => {
  try {

    const userId = req.params.userId;

    const bookings = await Booking.find({ userId })
      .populate("carId", "name imageURL pricePerDay isAvailable brand")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (error) {

    console.error("Get User Bookings Error:", error);

    res.status(500).json({
      message: "Failed to fetch user bookings",
      error: error.message
    });
  }
};


// ================= GET BOOKING DETAILS =================
exports.getBookingDetails = async (req, res) => {
  try {

    const booking = await Booking.findById(req.params.bookingId)
      .populate("userId", "username email phone")
      .populate("carId", "name brand imageURL pricePerDay");

    if (!booking) {
      return res.status(404).json("Booking not found");
    }

    res.status(200).json(booking);

  } catch (error) {

    console.error("Get Booking Details Error:", error);

    res.status(500).json({
      message: "Failed to fetch booking details",
      error: error.message
    });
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

    const pendingBookings = await Booking.countDocuments({
      status: 'PENDING'
    });

    const confirmedBookings = await Booking.countDocuments({
      status: 'CONFIRMED'
    });

    const totalRevenue = await Booking.aggregate([
      {
        $match: { status: 'CONFIRMED' }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalPrice' }
        }
      }
    ]);

    res.status(200).json({
      totalCars,
      availableCars,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      totalRevenue: totalRevenue[0]?.total || 0
    });

  } catch (error) {
    console.error("Admin Stats Error:", error);

    res.status(500).json({
      message: "Failed to fetch admin stats",
      error: error.message
    });
  }
};


// ================= CANCEL BOOKING (USER) =================
exports.cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json("Booking not found");
    }

    if (booking.status === "CANCELLED") {
      return res.status(400).json("Booking already cancelled");
    }

    if (booking.status === "REJECTED") {
      return res.status(400).json("Cannot cancel rejected booking");
    }

    // ✅ Allow cancelling CONFIRMED also
    booking.status = "CANCELLED";
    booking.cancelledAt = new Date();

    await booking.save();

    // ✅ Make car available again
    await Car.findByIdAndUpdate(booking.carId, {
      isAvailable: true,
    });

    console.log("🔴 Booking cancelled:", bookingId);

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });

  } catch (error) {
    console.error("Cancel Booking Error:", error);

    res.status(500).json({
      message: "Cancel failed",
      error: error.message,
    });
  }
};

