import express, { Request, Response } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import OrderModel from '../models/Order';

export const paymentRouter = express.Router();

/**
 * GET /api/razorpay-key
 * Returns the public Razorpay Key ID for the client
 */
paymentRouter.get('/razorpay-key', (req: Request, res: Response) => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  if (!key_id) {
    return res.status(401).json({ success: false, error: 'Razorpay Key ID is not configured' });
  }
  return res.json({ success: true, key_id });
});

/**
 * POST /api/create-order
 * Creates a Razorpay order
 * Request: { amount (in paise), currency, receipt, notes }
 * Return: { order_id, amount, currency }
 * Minimum amount: 100 paise
 */
paymentRouter.post('/create-order', async (req: Request, res: Response) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body;

    // Validate amount
    const numericAmount = Number(amount);
    if (!numericAmount || isNaN(numericAmount) || numericAmount < 100) {
      return res.status(400).json({
        success: false,
        error: 'Invalid amount. Minimum amount must be at least 100 paise (₹1).'
      });
    }

    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_id || !key_secret) {
      return res.status(401).json({
        success: false,
        error: 'Authentication failed: Razorpay credentials are not configured.'
      });
    }

    // Initialize Razorpay SDK instance
    const razorpay = new Razorpay({
      key_id,
      key_secret
    });

    const receiptId = receipt || `rcpt_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const options = {
      amount: Math.round(numericAmount),
      currency: (currency || 'INR').toUpperCase(),
      receipt: String(receiptId),
      notes: notes || {}
    };

    const order = await razorpay.orders.create(options);

    return res.status(200).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (err: any) {
    console.error('Razorpay Create Order Error:', err);

    // Auth failures from Razorpay API
    if (
      err?.statusCode === 401 ||
      (err?.error && typeof err.error === 'object' && err.error.code === 'BAD_REQUEST_ERROR' && String(err.error.description).includes('Unauthorized'))
    ) {
      return res.status(401).json({
        success: false,
        error: 'Razorpay authentication failed'
      });
    }

    // Razorpay API error or server failure
    return res.status(500).json({
      success: false,
      error: err?.error?.description || err?.message || 'Failed to create Razorpay order'
    });
  }
});

/**
 * POST /api/verify-payment
 * Verifies Razorpay payment signature
 * Algorithm: HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET)
 * Compare generated signature with razorpay_signature
 * Return success only if signatures match
 */
paymentRouter.post('/verify-payment', async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId
    } = req.body;

    // Validate missing fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required parameters: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.'
      });
    }

    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_secret) {
      return res.status(401).json({
        success: false,
        message: 'Razorpay secret key is not configured on the server.'
      });
    }

    // Generate expected HMAC-SHA256 signature
    const dataToSign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', key_secret)
      .update(dataToSign)
      .digest('hex');

    // Timing-safe comparison to prevent timing attacks
    let isSignatureValid = false;
    try {
      const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
      const actualBuf = Buffer.from(razorpay_signature, 'utf-8');
      if (expectedBuf.length === actualBuf.length) {
        isSignatureValid = crypto.timingSafeEqual(expectedBuf, actualBuf);
      }
    } catch {
      isSignatureValid = false;
    }

    // Handle signature mismatch
    if (!isSignatureValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Signature mismatch.'
      });
    }

    // Signatures match - update order if orderId provided
    let updatedOrder = null;
    if (orderId) {
      try {
        const existingOrder = await OrderModel.findById(orderId);
        if (existingOrder) {
          if (existingOrder.paymentStatus === 'advance_received') {
            // Milestone 2: 60% Final Settlement Upon Delivery
            existingOrder.paymentStatus = 'paid';
            existingOrder.finalPaymentId = razorpay_payment_id;
            existingOrder.timeline.push({
              status: existingOrder.status,
              timestamp: new Date(),
              note: `Remaining 60% final balance settled via Razorpay (Payment ID: ${razorpay_payment_id}). Full 100% payment complete.`
            });
            await existingOrder.save();
            updatedOrder = existingOrder;
          } else {
            // Milestone 1: 40% Advance Payment
            const advance = Math.round(existingOrder.totalAmount * 0.40);
            const remaining = existingOrder.totalAmount - advance;
            existingOrder.paymentStatus = 'advance_received';
            existingOrder.advancePaymentId = razorpay_payment_id;
            existingOrder.advanceAmount = advance;
            existingOrder.remainingAmount = remaining;
            existingOrder.timeline.push({
              status: 'accepted',
              timestamp: new Date(),
              note: `40% Advance Escrow payment verified via Razorpay (Payment ID: ${razorpay_payment_id}). Remaining 60% (₹${remaining.toLocaleString('en-IN')}) due upon delivery.`
            });
            await existingOrder.save();
            updatedOrder = existingOrder;
          }
        }
      } catch (dbErr) {
        console.warn('Optional OrderModel update error in payment verification:', dbErr);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id,
      order: updatedOrder
    });
  } catch (err: any) {
    console.error('Razorpay Payment Verification Error:', err);
    return res.status(500).json({
      success: false,
      message: err?.message || 'Internal server error during payment verification'
    });
  }
});

export default paymentRouter;
