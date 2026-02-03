const mongoose = require("mongoose")

const carSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    brand:{
        type:String,
        required:true
    },
    type:{
        type:String,
        required:true
    },
    pricePerDay:{
        type:Number,
        required:true
    },
    location:{
        type:String,
        required:true
    },
    imageURL:{
        type:String,
        required:true
    },
    about:{
        type:String,
        required:true
    },
    fuelType:{
        type:String,
        required:true
    },
    seats:{
        type:Number,
        required:true
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    // Add bookings array to track unavailable dates
    bookings: [{
      startDate: {
        type: Date,
        required: true
      },
      endDate: {
        type: Date,
        required: true
      },
      userId: {
        type: String,
        required: true
      }
    }]
})

module.exports = mongoose.model("Car", carSchema);
