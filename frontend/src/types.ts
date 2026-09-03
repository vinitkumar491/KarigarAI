export type UserRole = 'artisan' | 'buyer' | 'admin';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  language: 'hi' | 'en' | 'bn' | 'mr' | 'te' | 'ta';
  location: string;
  state: string;
  district: string;
  profileImage: string;
  createdAt: string;
}

export interface ArtisanProfile extends User {
  craftType: string;
  category: string;
  experienceYears: number;
  organization?: string; // SHG or Cluster name
  clusterLocation: string;
  verificationStatus: 'verified' | 'pending' | 'in_review';
  pehnchaanId?: string; // Ministry Artisan ID
  bankDetails: {
    accountHolder: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
    upiId: string;
  };
  totalProductsCount: number;
  totalSalesValue: number;
  rating: number;
  bioHindi?: string;
  bioEnglish?: string;
}

export interface BuyerProfile extends User {
  organization: string;
  businessType: 'Retailer' | 'Wholesaler' | 'Exporter' | 'Corporate' | 'Govt Procurement' | 'Hospitality';
  gstin?: string;
  verificationStatus: 'verified' | 'pending';
  totalOrdersPlaced: number;
  totalPurchaseValue: number;
}

export type BackgroundStyle = 'original' | 'studio_white' | 'warm_ambient' | 'minimal_lifestyle';

export interface Product {
  id: string;
  artisanId: string;
  artisanName: string;
  artisanPhone: string;
  artisanLocation: string;
  artisanState: string;
  craftCluster: string;
  name: string;
  hindiName: string;
  shortDescription: string;
  hindiShortDescription: string;
  description: string;
  hindiDescription: string;
  category: string;
  subcategory: string;
  materials: string[];
  dimensions: string;
  weight: string;
  productionTime: string;
  handmadeStatus: boolean;
  
  // Images
  originalImage: string;
  enhancedImage: string;
  selectedBackground: BackgroundStyle;
  imageGallery: string[];
  
  // Pricing
  price: number;
  suggestedPrice: number;
  suggestedPriceRange: {
    min: number;
    max: number;
    confidence: 'High' | 'Medium' | 'Calculated';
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
  
  // Metadata & Tags
  status: 'published' | 'draft' | 'unpublished';
  tags: string[];
  seoKeywords: string[];
  viewsCount: number;
  inquiriesCount: number;
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus = 'pending' | 'quoted' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface QuotationDetails {
  unitPrice: number;
  totalAmount: number;
  estimatedDeliveryDays: number;
  artisanNotes: string;
  quotedAt: string;
}

export interface Inquiry {
  id: string;
  productId: string;
  productName: string;
  productHindiName: string;
  productImage: string;
  productCategory: string;
  
  buyerId: string;
  buyerName: string;
  buyerOrg: string;
  buyerPhone: string;
  buyerEmail: string;
  buyerType: string;
  
  artisanId: string;
  artisanName: string;
  artisanLocation: string;
  
  quantity: number;
  targetPrice: number;
  requiredByDate: string;
  deliveryLocation: string;
  message: string;
  
  status: InquiryStatus;
  quotation?: QuotationDetails;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'new' | 'accepted' | 'processing' | 'ready' | 'shipped' | 'completed' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  productHindiName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  inquiryId?: string;
  buyerId: string;
  buyerName: string;
  buyerOrg: string;
  buyerPhone: string;
  artisanId: string;
  artisanName: string;
  artisanLocation: string;
  items: OrderItem[];
  totalAmount: number;
  advanceAmount?: number;
  remainingAmount?: number;
  advancePaymentId?: string;
  finalPaymentId?: string;
  shippingAddress: string;
  deliveryCity: string;
  status: OrderStatus;
  paymentStatus: 'paid' | 'pending' | 'advance_received' | 'escrow';
  expectedDeliveryDate: string;
  trackingNumber?: string;
  timeline: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminMetrics {
  totalArtisans: number;
  activeArtisans: number;
  totalProducts: number;
  publishedProducts: number;
  totalBuyers: number;
  totalInquiries: number;
  completedOrders: number;
  totalSalesValue: number;
  avgCatalogCreationTimeMinutes: number;
  aiGenerationSuccessRate: number;
  aiPricingAdoptionRate: number;
  activeClusters: number;
}

export interface AppNotification {
  id: string;
  title: string;
  titleHi?: string;
  message: string;
  messageHi?: string;
  type: string;
  timestamp: string;
  read: boolean;
}

export interface SystemNotification {
  id: string;
  recipientId: string;
  role: UserRole | 'all';
  title: string;
  titleHindi?: string;
  message: string;
  messageHindi?: string;
  type: 'order' | 'inquiry' | 'price_alert' | 'system' | 'catalog';
  isRead: boolean;
  createdAt: string;
}

// AI Service Request & Response Interfaces
export interface AIImageEnhanceRequest {
  imageBase64?: string;
  sampleType?: string;
  backgroundStyle: BackgroundStyle;
  productHint?: string;
}

export interface AIImageEnhanceResponse {
  enhancedImage: string;
  detectedProduct: string;
  detectedCategory: string;
  qualityAnalysis: {
    lightingScore: number;
    centeringScore: number;
    backgroundRemoved: boolean;
    enhancementSummary: string;
  };
}

export interface AIExtractEntityRequest {
  transcript: string;
  language?: string;
  imageBase64?: string;
}

export interface AIExtractedEntities {
  productName: string;
  productHindiName: string;
  materials: string[];
  dimensions: string;
  weight: string;
  productionTime: string;
  color: string;
  handmadeStatus: boolean;
  category: string;
  subcategory: string;
  intendedUsage: string;
  estimatedLaborHours: number;
  estimatedRawMaterialCost: number;
}

export interface AICatalogGenerateRequest {
  productName: string;
  materials: string[];
  dimensions: string;
  craftType?: string;
  voiceTranscript?: string;
  category?: string;
}

export interface AICatalogGenerateResponse {
  englishTitle: string;
  hindiTitle: string;
  englishShortDescription: string;
  hindiShortDescription: string;
  englishDetailedDescription: string;
  hindiDetailedDescription: string;
  bulletFeaturesEn: string[];
  bulletFeaturesHi: string[];
  category: string;
  subcategory: string;
  materials: string[];
  dimensions: string;
  careInstructionsEn: string;
  careInstructionsHi: string;
  tags: string[];
  seoKeywords: string[];
}

export interface AIPricingRequest {
  category: string;
  subcategory?: string;
  materials: string[];
  rawMaterialCost: number;
  laborHours: number;
  laborHourlyRate?: number;
  productionDays?: number;
  dimensions?: string;
  artisanExperienceYears?: number;
}

export interface AIPricingResponse {
  suggestedPrice: number;
  recommendedRange: {
    min: number;
    max: number;
  };
  confidence: 'High' | 'Medium' | 'Calculated';
  explanation: string;
  explanationHindi: string;
  breakdown: {
    rawMaterialCost: number;
    laborCost: number;
    craftHeritageMarkup: number;
    marketComparisonRate: number;
    recommendedMarginPercentage: number;
  };
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
  isRead: boolean;
  inquiryId?: string;
}

export interface ChatConversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: UserRole;
  participantAvatar: string;
  participantOrg?: string;
  lastMessage?: ChatMessage;
  unreadCount: number;
  updatedAt: string;
  productId?: string;
}
