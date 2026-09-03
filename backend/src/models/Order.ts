import mongoose, { Document, Schema } from 'mongoose';

export interface IOrderItem {
  productId: string;
  productName: string;
  productHindiName?: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  inquiryId?: string;
  buyerId: string;
  buyerName: string;
  buyerOrg?: string;
  buyerPhone?: string;
  artisanId: string;
  artisanName: string;
  artisanLocation?: string;
  items: IOrderItem[];
  totalAmount: number;
  advanceAmount?: number;
  remainingAmount?: number;
  advancePaymentId?: string;
  finalPaymentId?: string;
  shippingAddress: string;
  deliveryCity: string;
  status: string;
  paymentStatus: string;
  expectedDeliveryDate?: Date;
  trackingNumber?: string;
  timeline: {
    status: string;
    timestamp: Date;
    note: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  productHindiName: { type: String },
  productImage: { type: String },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true }
});

const OrderSchema: Schema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    inquiryId: { type: String },
    
    buyerId: { type: String, required: true, index: true },
    buyerName: { type: String, required: true },
    buyerOrg: { type: String },
    buyerPhone: { type: String },
    
    artisanId: { type: String, required: true, index: true },
    artisanName: { type: String, required: true },
    artisanLocation: { type: String },
    
    items: [OrderItemSchema],
    totalAmount: { type: Number, required: true },
    advanceAmount: { type: Number },
    remainingAmount: { type: Number },
    advancePaymentId: { type: String },
    finalPaymentId: { type: String },
    
    shippingAddress: { type: String, required: true },
    deliveryCity: { type: String, required: true },
    
    status: { type: String, default: 'new' },
    paymentStatus: { type: String, default: 'pending' },
    
    expectedDeliveryDate: { type: Date },
    trackingNumber: { type: String },
    
    timeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String }
      }
    ]
  },
  {
    timestamps: true
  }
);

// Virtual for ID mapped to _id
OrderSchema.virtual('id').get(function() {
  return this._id.toHexString();
});
OrderSchema.set('toJSON', { virtuals: true });

export default mongoose.model<IOrder>('Order', OrderSchema);
