// carController.js
const Car = require("../model/carModel");

// Add a new car
exports.addCar = async (req, res) => {
  try {
    const { name, brand, type, pricePerDay, location, imageURL, about, fuelType, seats } = req.body;

    if (!name || !brand || !type || !pricePerDay || !location || !imageURL || !about || !fuelType || !seats) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newCar = new Car({
      name,
      brand,
      type,
      pricePerDay,
      location,
      imageURL,
      about,
      fuelType,
      seats,
      isAvailable: true,
      bookings: []
    });

    const savedCar = await newCar.save();
    res.status(201).json({ message: "Car added successfully", car: savedCar });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error adding car", error: error.message });
  }
};

// Get all cars
exports.getAllCars = async (req, res) => {
  try {
    const cars = await Car.find();
    res.status(200).json(cars);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching cars", error: error.message });
  }
};

// Get cars by location and availability within date range
exports.getCarsByLocationAndDate = async (req, res) => {
  try {
    const { location, pickupDate, dropoffDate } = req.query;

    // Validate inputs
    if (!location || !pickupDate || !dropoffDate) {
      return res.status(400).json({ message: "Location, pickup date, and dropoff date are required" });
    }

    // Convert string dates to Date objects
    const startDate = new Date(pickupDate);
    const endDate = new Date(dropoffDate);

    // Validate date logic
    if (startDate >= endDate) {
      return res.status(400).json({ message: "Pickup date must be before dropoff date" });
    }

    // Find cars by location (case-insensitive)
    const cars = await Car.find({ 
      location: { $regex: location, $options: 'i' },
      isAvailable: true 
    });

    // Filter cars based on date availability
    const availableCars = cars.filter(car => {
      // Check if there are any bookings that conflict with requested dates
      const hasConflict = car.bookings.some(booking => {
        // Booking conflict occurs if the requested dates overlap with any existing booking
        return !(endDate <= new Date(booking.startDate) || startDate >= new Date(booking.endDate));
      });

      return !hasConflict;
    });

    res.status(200).json(availableCars);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching cars", error: error.message });
  }
};

// Get car by ID
exports.getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    res.status(200).json(car);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching car", error: error.message });
  }
};

// Update car
exports.updateCar = async (req, res) => {
  try {
    const updatedCar = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedCar) {
      return res.status(404).json({ message: "Car not found" });
    }
    res.status(200).json({ message: "Car updated successfully", car: updatedCar });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating car", error: error.message });
  }
};

// Delete car
exports.deleteCar = async (req, res) => {
  try {
    console.log("Deleting car with ID:", req.params.id);
    const deletedCar = await Car.findByIdAndDelete(req.params.id);
    
    if (!deletedCar) {
      return res.status(404).json({ message: "Car not found" });
    }
    
    console.log("Car deleted successfully:", deletedCar);
    res.status(200).json({ message: "Car deleted successfully", car: deletedCar });
  } catch (error) {
    console.log("Delete error:", error);
    res.status(500).json({ message: "Error deleting car", error: error.message });
  }
};

// Add booking to a car
exports.addBooking = async (req, res) => {
  try {
    const { carId } = req.params;
    const { startDate, endDate, userId } = req.body;

    if (!startDate || !endDate || !userId) {
      return res.status(400).json({ message: "Start date, end date, and user ID are required" });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }

    // Add booking to car
    car.bookings.push({
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      userId
    });

    const updatedCar = await car.save();
    res.status(200).json({ message: "Booking added successfully", car: updatedCar });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error adding booking", error: error.message });
  }
};

// payment
// exports.carPaymentController = async(req,res)=>{
//   console.log("Inside carPaymentController");
//   // const { name, brand, type, pricePerDay, location, imageURL, about, fuelType, seats, _id } = req.body;
//   const usermail = req.payload
//   const {id} = req.params
//   try {
//     const carDetails = await cars.findById({_id:id})
//     carDetails.userId = usermail
//     await carDetails.save()
//     const { name, brand, type, pricePerDay, location, imageURL, about, fuelType, seats, _id }=carDetails
//     // checkout
//     const line_items = [{
//       price_data:{
//         currency: "usd",
//         product_data:{
//               name: name,
//               description:`${brand} | ${type}`,
//               metadata:{
//                 name,brand,type,pricePerDay,imageURL
//               }
//             },
//             unit_amount:Math.round(booking.totalPrice*100)
//       },
//       quantity:1
//     }]
//     const session = await stripe.checkout.sessions.create({
//       line_items,
//       mode: 'payment',
//       success_url: 'http://localhost:5173/user/pysuccess',
//       cancel_url: 'http://localhost:5173/user/pyfailed',
//       payment_method_types:["card"]
//     });
//     console.log(session);
//     res.status(200).json({checkoutURL:session.url})
//   } catch (error) {
//     console.log(error);
//     res.status(500).json(error)
//   }
// }