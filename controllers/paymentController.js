// const Stripe = require("stripe");

// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// // ================= CREATE PAYMENT INTENT =================

// exports.createPaymentIntent = async (req, res) => {
//   try {
//     const { amount } = req.body;

//     if (!amount) {
//       return res.status(400).json({ message: "Amount required" });
//     }

//     const paymentIntent = await stripe.paymentIntents.create({
//       amount: amount * 100, // convert ₹ to paise
//       currency: "inr",
//       automatic_payment_methods: {
//         enabled: true,
//       },
//     });

//     res.status(200).json({
//       clientSecret: paymentIntent.client_secret,
//     });

//   } catch (error) {
//     console.error("Stripe Error:", error);

//     res.status(500).json({
//       message: "Payment failed",
//       error: error.message,
//     });
//   }
// };
