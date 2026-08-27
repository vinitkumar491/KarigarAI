import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  artisanId: string;
  artisanName: string;
  artisanPhone?: string;
  artisanLocation?: string;
  artisanState?: string;
  craftCluster?: string;
  
  name: string;
  hindiName?: string;
  shortDescription?: string;
  hindiShortDescription?: string;
  description?: string;
  hindiDescription?: string;
  
  category: string;
  subcategory?: string;
  materials: string[];
  dimensions?: string;
  weight?: string;
  productionTime?: string;
  handmadeStatus?: boolean;
  
  // Images
  originalImage?: string;
  enhancedImage?: string;
  selectedBackground?: string;
  imageGallery: string[];
  
  // Pricing
  price: number;
  suggestedPrice?: number;
  suggestedPriceRange?: {
    min: number;
    max: number;
    confidence: string;
    rationale: string;
    costBreakdown: {
      rawMaterialCost: number;
      laborHours: number;
      laborHourlyRate: number;
      craftPremium: number;
      platformBenchmark: number;
    };
  };
  
  // Inventory
  quantity: number;
  reservedQuantity: number;
  soldQuantity: number;
  minBulkOrderQuantity: number;
  bulkDiscountPercentage: number;
  lowStockThreshold: number;
  
  // Metadata
  status: string;
  tags: string[];
  seoKeywords: string[];
  viewsCount: number;
  inquiriesCount: number;
  
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    artisanId: { type: String, required: true, index: true },
    artisanName: { type: String, required: true },
    artisanPhone: { type: String },
    artisanLocation: { type: String },
    artisanState: { type: String },
    craftCluster: { type: String },
    
    name: { type: String, required: true },
    hindiName: { type: String },
    shortDescription: { type: String },
    hindiShortDescription: { type: String },
    description: { type: String },
    hindiDescription: { type: String },
    
    category: { type: String, required: true },
    subcategory: { type: String },
    materials: [{ type: String }],
    dimensions: { type: String },
    weight: { type: String },
    productionTime: { type: String },
    handmadeStatus: { type: Boolean, default: true },
    
    originalImage: { type: String },
    enhancedImage: { type: String },
    selectedBackground: { type: String },
    imageGallery: [{ type: String }],
    
    price: { type: Number, required: true },
    suggestedPrice: { type: Number },
    suggestedPriceRange: {
      min: { type: Number },
      max: { type: Number },
      confidence: { type: String },
      rationale: { type: String },
      costBreakdown: {
        rawMaterialCost: { type: Number },
        laborHours: { type: Number },
        laborHourlyRate: { type: Number },
        craftPremium: { type: Number },
        platformBenchmark: { type: Number }
      }
    },
    
    quantity: { type: Number, default: 1 },
    reservedQuantity: { type: Number, default: 0 },
    soldQuantity: { type: Number, default: 0 },
    minBulkOrderQuantity: { type: Number, default: 1 },
    bulkDiscountPercentage: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    
    status: { type: String, default: 'published' },
    tags: [{ type: String }],
    seoKeywords: [{ type: String }],
    viewsCount: { type: Number, default: 0 },
    inquiriesCount: { type: Number, default: 0 },
  },
  {
    timestamps: true
  }
);

// Virtual for ID mapped to _id
ProductSchema.virtual('id').get(function() {
  return this._id.toHexString();
});
ProductSchema.set('toJSON', { virtuals: true });

export default mongoose.model<IProduct>('Product', ProductSchema);
