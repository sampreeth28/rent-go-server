
const express = require('express')
const userController = require('../controllers/userController')

const router = express.Router()

// User routes
router.post('/register', userController.registerController)
router.post('/login', userController.loginController)





module.exports = router