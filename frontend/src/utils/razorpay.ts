import { API_BASE_URL, RAZORPAY_KEY_ID } from '../config';
import {
  RazorpayOptions,
  RazorpayPaymentSuccessResponse,
  RazorpayPaymentFailureResponse
} from '../types/razorpay';

export interface InitiatePaymentParams {
  /**
   * Amount in Rupees (will be converted to paise) or provide amountInPaise directly
   */
  amountInRupees?: number;
  /**
   * Exact amount in paise (minimum 100 paise = ₹1)
   */
  amountInPaise?: number;
  currency?: string;
  receipt?: string;
  name?: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  internalOrderId?: string;
  onSuccess?: (result: {
    payment_id: string;
    order_id: string;
    signature: string;
    verificationResult: any;
  }) => void;
  onError?: (error: { step: 'script' | 'create_order' | 'checkout' | 'verify'; message: string }) => void;
  onDismiss?: () => void;
}

/**
 * Dynamically ensures the Razorpay checkout script is loaded
 */
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('Failed to load Razorpay Checkout script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Triggers the Razorpay Standard Web Checkout flow:
 * 1. Calls backend POST /api/create-order
 * 2. Opens Razorpay Modal with the generated order_id
 * 3. On success, verifies signature via POST /api/verify-payment
 * 4. Handles dismiss and failure events
 */
export const initiateRazorpayCheckout = async ({
  amountInRupees,
  amountInPaise,
  currency = 'INR',
  receipt,
  name = 'KarigarAI Artisan Marketplace',
  description = 'Artisan Escrow Protected Payment',
  prefill,
  notes,
  internalOrderId,
  onSuccess,
  onError,
  onDismiss
}: InitiatePaymentParams): Promise<void> => {
  try {
    // Determine amount in paise
    let finalAmountInPaise = amountInPaise;
    if (finalAmountInPaise === undefined && amountInRupees !== undefined) {
      finalAmountInPaise = Math.round(amountInRupees * 100);
    }

    if (!finalAmountInPaise || finalAmountInPaise < 100) {
      const err = {
        step: 'create_order' as const,
        message: 'Invalid amount. Minimum amount must be at least ₹1 (100 paise).'
      };
      onError?.(err);
      return;
    }

    // Step 1: Ensure Razorpay SDK script is ready
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
      const err = {
        step: 'script' as const,
        message: 'Could not connect to Razorpay payment gateway. Please check your internet connection.'
      };
      onError?.(err);
      return;
    }

    // Step 2: Backend POST /api/create-order
    const createOrderResponse = await fetch(`${API_BASE_URL}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: finalAmountInPaise,
        currency,
        receipt: receipt || `rcpt_${Date.now()}`,
        notes: notes || {}
      })
    });

    const createOrderData = await createOrderResponse.json();

    if (!createOrderResponse.ok || !createOrderData.order_id) {
      const err = {
        step: 'create_order' as const,
        message: createOrderData.error || 'Failed to initialize payment order on server.'
      };
      onError?.(err);
      return;
    }

    const { order_id, amount, currency: orderCurrency } = createOrderData;

    // Use Key ID from environment or backend
    const keyId = RAZORPAY_KEY_ID;
    if (!keyId) {
      const err = {
        step: 'create_order' as const,
        message: 'Razorpay Public Key ID is missing.'
      };
      onError?.(err);
      return;
    }

    // Step 3: Configure Razorpay Standard Checkout options
    const options: RazorpayOptions = {
      key: keyId,
      amount: amount,
      currency: orderCurrency || currency,
      name,
      description,
      order_id,
      prefill: {
        name: prefill?.name || '',
        email: prefill?.email || '',
        contact: prefill?.contact || ''
      },
      notes: notes || {},
      theme: {
        color: '#0d9488' // KarigarAI brand teal
      },
      modal: {
        ondismiss: () => {
          console.log('Razorpay modal closed by user');
          onDismiss?.();
        }
      },
      handler: async (response: RazorpayPaymentSuccessResponse) => {
        try {
          // Step 4: Backend POST /api/verify-payment
          const verifyResponse = await fetch(`${API_BASE_URL}/api/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: internalOrderId
            })
          });

          const verifyData = await verifyResponse.json();

          if (verifyResponse.ok && verifyData.success) {
            onSuccess?.({
              payment_id: response.razorpay_payment_id,
              order_id: response.razorpay_order_id,
              signature: response.razorpay_signature,
              verificationResult: verifyData
            });
          } else {
            onError?.({
              step: 'verify',
              message: verifyData.message || 'Payment signature verification failed.'
            });
          }
        } catch (verifyErr: any) {
          onError?.({
            step: 'verify',
            message: verifyErr.message || 'Server error while verifying payment signature.'
          });
        }
      }
    };

    const rzp = new window.Razorpay(options);

    // Listen for payment failure events
    rzp.on('payment.failed', (response: RazorpayPaymentFailureResponse) => {
      console.error('Razorpay payment failed:', response.error);
      onError?.({
        step: 'checkout',
        message: response.error.description || 'Payment was declined or failed by bank.'
      });
    });

    // Open Razorpay Standard Checkout Modal
    rzp.open();
  } catch (error: any) {
    console.error('Razorpay checkout initialization error:', error);
    onError?.({
      step: 'checkout',
      message: error.message || 'An unexpected error occurred during checkout.'
    });
  }
};
