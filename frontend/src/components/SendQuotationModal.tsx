import React, { useState } from 'react';
import { X, Send, DollarSign, Truck, Loader2 } from 'lucide-react';
import { Inquiry } from '../types';
import { API_BASE_URL } from '../config';

interface SendQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  inquiry: Inquiry | null;
  onSendQuotation: (inquiryId: string, quote: { unitPrice: number; estimatedDeliveryDays: number; artisanNotes: string }) => void;
}

export const SendQuotationModal: React.FC<SendQuotationModalProps> = ({ isOpen, onClose, inquiry, onSendQuotation }) => {
  if (!isOpen || !inquiry) return null;

  const [unitPrice, setUnitPrice] = useState<number>(inquiry.targetPrice || 0);
  const [estimatedDeliveryDays, setEstimatedDeliveryDays] = useState<number>(14);
  const [artisanNotes, setArtisanNotes] = useState('');
  
  // Shipping calculation state
  const [pickupPincode, setPickupPincode] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [weight, setWeight] = useState<number>(1);
  const [shippingCost, setShippingCost] = useState<number>(0);
  const [isCalculating, setIsCalculating] = useState(false);
  const [shippingError, setShippingError] = useState('');

  const calculateShipping = async () => {
    if (!pickupPincode || !deliveryPincode || !weight) {
      setShippingError('Please fill in pincodes and weight');
      return;
    }
    
    setIsCalculating(true);
    setShippingError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/shipping/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickup_postcode: pickupPincode,
          delivery_postcode: deliveryPincode,
          weight: weight
        })
      });
      const data = await response.json();
      if (data.success) {
        setShippingCost(data.rate);
        if (data.estimatedDeliveryDays) {
          setEstimatedDeliveryDays(parseInt(data.estimatedDeliveryDays) || 5);
        }
      } else {
        setShippingError(data.error || 'Failed to calculate rates');
      }
    } catch (err) {
      setShippingError('Network error connecting to shipping API');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSend = () => {
    onSendQuotation(inquiry.id, {
      unitPrice,
      estimatedDeliveryDays,
      artisanNotes
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            Send Quotation
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Product Requested</p>
            <div className="flex items-center gap-3">
              <img src={inquiry.productImage} alt={inquiry.productName} className="w-10 h-10 rounded-lg object-cover" />
              <div>
                <p className="text-sm font-bold text-slate-900">{inquiry.productName}</p>
                <p className="text-xs text-slate-500">Requested Quantity: <span className="font-bold text-slate-700">{inquiry.quantity}</span></p>
              </div>
            </div>
            {inquiry.message && (
              <div className="mt-3 text-sm text-slate-600 italic bg-white p-2 rounded-lg border border-slate-100">
                "{inquiry.message}"
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Unit Price (₹)</label>
              <input 
                type="number" 
                value={unitPrice} 
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all" 
              />
              <p className="text-[10px] text-slate-400 mt-1">Buyer's Target Price was ₹{inquiry.targetPrice}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Estimated Delivery (Days)</label>
              <input 
                type="number" 
                value={estimatedDeliveryDays} 
                onChange={(e) => setEstimatedDeliveryDays(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all" 
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Notes for Buyer</label>
              <textarea 
                value={artisanNotes} 
                onChange={(e) => setArtisanNotes(e.target.value)}
                placeholder="E.g., We can customize the color as requested..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all min-h-[80px]" 
              />
            </div>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <Truck className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-800">Shiprocket Rate Calculator</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Pickup PIN</label>
                <input type="text" value={pickupPincode} onChange={e => setPickupPincode(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500" placeholder="e.g. 110020" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Delivery PIN</label>
                <input type="text" value={deliveryPincode} onChange={e => setDeliveryPincode(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500" placeholder="e.g. 400001" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Weight (kg)</label>
                <input type="number" step="0.1" value={weight} onChange={e => setWeight(Number(e.target.value))} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500" />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={calculateShipping}
                disabled={isCalculating}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {isCalculating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Get Live Rates'}
              </button>
              
              {shippingCost > 0 && (
                <div className="text-xs font-bold text-indigo-700 bg-indigo-100 px-2 py-1 rounded-md">
                  Shipping: ₹{shippingCost}
                </div>
              )}
            </div>
            {shippingError && <p className="text-[10px] text-red-500 mt-2 font-medium">{shippingError}</p>}
          </div>
          
          <div className="bg-green-50 text-green-800 p-3 rounded-xl border border-green-100 text-sm flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs text-green-700/80">
              <span>Items Total ({inquiry.quantity} pcs):</span>
              <span>₹{(unitPrice * inquiry.quantity).toLocaleString('en-IN')}</span>
            </div>
            {shippingCost > 0 && (
              <div className="flex items-center justify-between text-xs text-green-700/80">
                <span>Shipping Cost:</span>
                <span>₹{shippingCost.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-green-200/50 mt-1">
              <span className="font-bold">Estimated Grand Total:</span>
              <span className="font-black text-lg text-green-900">₹{((unitPrice * inquiry.quantity) + shippingCost).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer">
            Cancel
          </button>
          <button 
            onClick={handleSend}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" /> Send Quotation
          </button>
        </div>
      </div>
    </div>
  );
};
