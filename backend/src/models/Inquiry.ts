import mongoose, { Document, Schema } from 'mongoose';

export interface IInquiry extends Document {
  productId: string;
  productName: string;
  productHindiName?: string;
  productImage?: string;
  productCategory?: string;
  
  buyerId: string;
  buyerName: string;
  buyerOrg?: string;
  buyerPhone?: string;
  buyerEmail?: string;
  buyerType?: string;
  
  artisanId: string;
  artisanName: string;
  artisanLocation?: string;
  
  quantity: number;
  targetPrice: number;
  requiredByDate: string;
  deliveryLocation: string;
  message: string;
  
  status: string;
  quotation?: {
    unitPrice: number;
    totalAmount: number;
    estimatedDeliveryDays: number;
    artisanNotes: string;
    quotedAt: Date;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema: Schema = new Schema(
  {
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    productHindiName: { type: String },
    productImage: { type: String },
    productCategory: { type: String },
    
    buyerId: { type: String, required: true, index: true },
    buyerName: { type: String, required: true },
    buyerOrg: { type: String },
    buyerPhone: { type: String },
    buyerEmail: { type: String },
    buyerType: { type: String },
    
    artisanId: { type: String, required: true, index: true },
    artisanName: { type: String, required: true },
    artisanLocation: { type: String },
    
    quantity: { type: Number, required: true },
    targetPrice: { type: Number, required: true },
    requiredByDate: { type: String, required: true },
    deliveryLocation: { type: String, required: true },
    message: { type: String },
    
    status: { type: String, default: 'pending' },
    
    quotation: {
      unitPrice: { type: Number },
      totalAmount: { type: Number },
      estimatedDeliveryDays: { type: Number },
      artisanNotes: { type: String },
      quotedAt: { type: Date }
    }
  },
  {
    timestamps: true
  }
);

// Virtual for ID mapped to _id
InquirySchema.virtual('id').get(function() {
  return this._id.toHexString();
});
InquirySchema.set('toJSON', { virtuals: true });

export default mongoose.model<IInquiry>('Inquiry', InquirySchema);
