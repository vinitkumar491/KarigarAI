import React, { useState } from 'react';
import { ShieldCheck, Loader2, CreditCard, AlertCircle } from 'lucide-react';
import { initiateRazorpayCheckout, InitiatePaymentParams } from '../utils/razorpay';

export interface RazorpayCheckoutButtonProps {
  amountInRupees?: number;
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
  buttonText?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'compact' | 'outline';
  disabled?: boolean;
  showEscrowBadge?: boolean;
  onPaymentSuccess?: (result: {
    payment_id: string;
    order_id: string;
    signature: string;
    verificationResult: any;
  }) => void;
  onPaymentError?: (error: { step: string; message: string }) => void;
  onPaymentDismiss?: () => void;
}

export const RazorpayCheckoutButton: React.FC<RazorpayCheckoutButtonProps> = ({
  amountInRupees,
  amountInPaise,
  currency = 'INR',
  receipt,
  name = 'KarigarAI Marketplace',
  description = 'Artisan Escrow Protected Payment',
  prefill,
  notes,
  internalOrderId,
  buttonText,
  className = '',
  variant = 'primary',
  disabled = false,
  showEscrowBadge = false,
  onPaymentSuccess,
  onPaymentError,
  onPaymentDismiss
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Compute display amount
  const displayAmount =
    amountInRupees !== undefined
      ? amountInRupees
      : amountInPaise !== undefined
      ? Math.round(amountInPaise / 100)
      : null;

  const handleCheckoutClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading || disabled) return;

    setIsLoading(true);
    setErrorMessage(null);

    await initiateRazorpayCheckout({
      amountInRupees,
      amountInPaise,
      currency,
      receipt,
      name,
      description,
      prefill,
      notes,
      internalOrderId,
      onSuccess: (result) => {
        setIsLoading(false);
        setErrorMessage(null);
        onPaymentSuccess?.(result);
      },
      onError: (err) => {
        setIsLoading(false);
        setErrorMessage(err.message);
        onPaymentError?.(err);
      },
      onDismiss: () => {
        setIsLoading(false);
        onPaymentDismiss?.();
      }
    });
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 shadow-sm';
      case 'compact':
        return 'bg-teal-600 hover:bg-teal-700 text-white py-1.5 px-3 text-xs shadow-xs';
      case 'outline':
        return 'bg-white hover:bg-teal-50 text-teal-800 border border-teal-300 shadow-xs';
      case 'primary':
      default:
        return 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-md shadow-teal-900/20';
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        id="rzp-checkout-btn"
        disabled={disabled || isLoading}
        onClick={handleCheckoutClick}
        className={`relative inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-all cursor-pointer select-none ${getVariantStyles()} ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'active:scale-98'
        } ${className || 'px-5 py-2.5 text-xs sm:text-sm'}`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Opening Razorpay Modal...</span>
          </>
        ) : (
          <>
            <CreditCard className="w-4 h-4 shrink-0 text-white/90" />
            <span>
              {buttonText ||
                (displayAmount !== null
                  ? `Pay ₹${displayAmount.toLocaleString('en-IN')} with Razorpay`
                  : 'Pay with Razorpay')}
            </span>
            {showEscrowBadge && (
              <span className="ml-1 bg-white/20 backdrop-blur-xs text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded font-mono">
                Escrow
              </span>
            )}
          </>
        )}
      </button>

      {/* Escrow note under button if requested */}
      {showEscrowBadge && !isLoading && (
        <div className="flex items-center gap-1 text-[10px] text-teal-800">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span>Govt Escrow Protected via Razorpay Standard Checkout</span>
        </div>
      )}

      {/* Error alert message */}
      {errorMessage && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded-lg mt-1 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};

export default RazorpayCheckoutButton;
