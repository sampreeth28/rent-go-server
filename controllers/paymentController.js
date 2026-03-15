// backend/controllers/paymentController.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create payment intent
exports.createPaymentIntent = async (req, res) => {
  try {
    const { carId, userId, amount, rentalDays } = req.body;

    console.log('Creating payment intent:', { carId, userId, amount, rentalDays });

    if (!carId || !userId || !amount || amount <= 0) {
      return res.status(400).json({ 
        message: 'Missing or invalid required fields' 
      });
    }

    // Create payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // Amount should be in cents
      currency: 'inr',
      metadata: {
        carId,
        userId,
        rentalDays,
      },
      description: `Car rental payment - Car ID: ${carId}`,
    });

    console.log('Payment intent created:', paymentIntent.id);

    res.status(200).json({
      message: 'Payment intent created',
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({
      message: 'Error creating payment intent',
      error: error.message,
    });
  }
};

// Confirm payment (optional - Stripe handles this on client side)
exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({ 
        message: 'Payment intent ID is required' 
      });
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    console.log('Payment intent status:', paymentIntent.status);

    if (paymentIntent.status === 'succeeded') {
      res.status(200).json({
        message: 'Payment confirmed',
        status: 'succeeded',
        paymentIntentId: paymentIntent.id,
      });
    } else {
      res.status(400).json({
        message: 'Payment not yet confirmed',
        status: paymentIntent.status,
      });
    }
  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({
      message: 'Error confirming payment',
      error: error.message,
    });
  }
};

// Handle Stripe webhook (optional - for additional security)
exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntentSucceeded = event.data.object;
        console.log('Payment intent succeeded:', paymentIntentSucceeded.id);
        // You can update booking status here if needed
        break;

      case 'payment_intent.payment_failed':
        const paymentIntentFailed = event.data.object;
        console.log('Payment intent failed:', paymentIntentFailed.id);
        // You can reject booking here if needed
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get payment status
exports.getPaymentStatus = async (req, res) => {
  try {
    const { paymentIntentId } = req.params;

    if (!paymentIntentId) {
      return res.status(400).json({ 
        message: 'Payment intent ID is required' 
      });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    res.status(200).json({
      paymentIntentId: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      created: paymentIntent.created,
    });
  } catch (error) {
    console.error('Error getting payment status:', error);
    res.status(500).json({
      message: 'Error getting payment status',
      error: error.message,
    });
  }
};