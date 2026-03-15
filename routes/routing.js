
const express = require('express')
const userController = require('../controllers/userController')
const carController = require('../controllers/carController')


const router = express.Router()

// User routes
router.post('/register', userController.registerController)
router.post('/login', userController.loginController)

// payment
// router.put('/car/:id/pay', carController.carPaymentController)




module.exports = router