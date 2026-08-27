import React, { useState } from 'react';
import { Product, Inquiry, Order, ArtisanProfile } from '../types';
import { ImageUpload } from '../components/ImageUpload';
import { EditProductModal } from '../components/EditProductModal';
import { speakText } from '../utils/speech';
import {
  Sparkles,
  Package,
  ShoppingBag,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Send,
  Truck,
  Building2,
  DollarSign,
  Plus,
  Volume2,
  Eye,
  Edit,
  Sliders,
  Check,
  X,
  CreditCard,
  MapPin,
  Award
} from 'lucide-react';

interface ArtisanDashboardProps {
  artisan: ArtisanProfile;
  products: Product[];
  inquiries: Inquiry[];
  orders: Order[];
  language: 'hi' | 'en';
  onOpenStudio: () => void;
  onUpdateProduct: (product: Product) => void;
  onSendQuotation: (inquiryId: string, quote: { unitPrice: number; estimatedDeliveryDays: number; artisanNotes: string }) => void;
  onUpdateOrderStatus: (orderId: string, status: any, note: string) => void;
  onUpdateInquiryStatus?: (inquiryId: string, status: any) => void;
  onUpdateArtisanProfile?: (profile: ArtisanProfile) => void;
}

export const ArtisanDashboard: React.FC<ArtisanDashboardProps> = ({
  artisan,
  products,
  inquiries,
  orders,
  language,
  onOpenStudio,
  onUpdateProduct,
  onSendQuotation,
  onUpdateOrderStatus,
  onUpdateInquiryStatus,
  onUpdateArtisanProfile
}) => {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState<'catalog' | 'inquiries' | 'orders' | 'profile'>('catalog');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState<Partial<ArtisanProfile>>({});

  // Quotation drawer state
  const [quotingInquiryId, setQuotingInquiryId] = useState<string | null>(null);
  const [quotePrice, setQuotePrice] = useState<number>(1600);
  const [quoteDays, setQuoteDays] = useState<number>(25);
  const [quoteNote, setQuoteNote] = useState<string>('नमस्ते। हम उचित गुणवत्ता और प्रमाणन के साथ समय पर डिलीवरी करेंगे।');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const artisanProducts = products.filter(p => p.artisanId === artisan.id || p.artisanName === artisan.name);
  console.log('inquiries:', inquiries); const artisanInquiries = inquiries.filter(i => i.artisanId === artisan.id || i.artisanName === artisan.name);
  const artisanOrders = orders.filter(o => o.artisanId === artisan.id || o.artisanName === artisan.name);

  const pendingInquiriesCount = artisanInquiries.filter(i => i.status === 'pending').length;
  const lowStockProducts = artisanProducts.filter(p => p.quantity <= p.lowStockThreshold);
  const totalSales = artisanOrders.reduce((sum, o) => sum + o.totalAmount, 0) + artisan.totalSalesValue;

  const handleVoiceSummary = () => {
    if (isHi) {
      speakText(
        `नमस्ते ${artisan.name} जी। आपके पास कुल ${artisanProducts.length} उत्पाद सूचीबद्ध हैं। ${pendingInquiriesCount} नए थोक ऑर्डर अनुरोध लंबित हैं।`,
        'hi'
      );
    } else {
      speakText(
        `Hello ${artisan.name}. You have ${artisanProducts.length} active listings, and ${pendingInquiriesCount} pending bulk inquiries.`,
        'en'
      );
    }
  };

  const submitQuotation = (inqId: string) => {
    onSendQuotation(inqId, {
      unitPrice: quotePrice,
      estimatedDeliveryDays: quoteDays,
      artisanNotes: quoteNote
    });
    setQuotingInquiryId(null);
  };

  return (
    <div className="space-y-6">
      {/* Artisan Hero Banner & Digitalize Card */}
      <div className="bg-teal-900/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-teal-950/20 border border-teal-800/80">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={artisan.profileImage}
              alt={artisan.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-teal-400/60 shadow-md"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {isHi ? `नमस्ते, ${artisan.name}` : `Good Morning, ${artisan.name}`}
                </h1>
                <span className="bg-teal-400/20 text-teal-200 border border-teal-400/30 text-[11px] px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-teal-300" />
                  {isHi ? 'प्रमाणित कारीगर' : 'Verified Artisan'}
                </span>
              </div>
              <p className="text-xs text-teal-100/80 mt-1 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-300" />
                  {artisan.location}
                </span>
                <span>•</span>
                <span className="font-semibold text-teal-200">{artisan.craftType}</span>
                <span>•</span>
                <span>ID: {artisan.pehnchaanId || 'PEHCHAN-CG-BST-2024-8842'}</span>
              </p>
            </div>
          </div>

          {/* Quick Voice & Studio Actions */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={handleVoiceSummary}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-teal-800/80 backdrop-blur-xs text-teal-50 px-4 py-2.5 rounded-xl font-semibold text-xs border border-teal-700/80 hover:bg-teal-700 transition-colors cursor-pointer"
              title="Voice Summary"
            >
              <Volume2 className="w-4 h-4 text-teal-300" />
              <span>{isHi ? 'आवाज़ में सुनें' : 'Audio Summary'}</span>
            </button>

            <button
              onClick={onOpenStudio}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white text-teal-900 px-5 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-slate-900/10 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-teal-700" />
              <span>{isHi ? '+ नया उत्पाद (AI Studio)' : 'Digitalize Craft (AI Studio)'}</span>
            </button>
          </div>
        </div>

        {/* 4 Metric KPI Cards in Sleek Card Style */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-teal-800/80">
          <div className="bg-white/85 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-sm shadow-slate-200/50 text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{isHi ? 'सक्रिय उत्पाद' : 'Active Products'}</span>
              <Package className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{artisanProducts.length}</div>
            <span className="text-xs text-slate-400 mt-1 block">{isHi ? 'कैटलॉग में लाइव' : 'Live on Marketplace'}</span>
          </div>

          <div className="bg-white/85 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-sm shadow-slate-200/50 text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{isHi ? 'थोक अनुरोध' : 'B2B Inquiries'}</span>
              <ShoppingBag className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{pendingInquiriesCount}</div>
            <span className="text-xs text-amber-600 font-medium mt-1 block">
              {pendingInquiriesCount > 0 ? (isHi ? '3 नए - कार्रवाई आवश्यक' : `${pendingInquiriesCount} New - Action Required`) : (isHi ? 'अप-टू-डेट' : 'All responded')}
            </span>
          </div>

          <div className="bg-white/85 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-sm shadow-slate-200/50 text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{isHi ? 'कुल बिक्री' : 'Total Sales'}</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">₹{totalSales.toLocaleString('en-IN')}</div>
            <div className="flex items-center gap-1 text-emerald-600 text-xs font-medium mt-1">
              <span>+18% vs last month</span>
            </div>
          </div>

          <div className="bg-white/85 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-sm shadow-slate-200/50 text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{isHi ? 'कम स्टॉक' : 'Low Stock Alert'}</span>
              <AlertCircle className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{lowStockProducts.length}</div>
            <span className="text-xs text-slate-400 mt-1 block">{isHi ? 'उत्पादन आवश्यक' : 'Needs Production'}</span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-slate-100/80 backdrop-blur-xs p-1 rounded-xl flex items-center gap-1 border border-slate-200/70 overflow-x-auto">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'catalog'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{isHi ? 'मेरा कैटलॉग व स्टॉक' : 'My Catalog'}</span>
          <span className="bg-teal-800/60 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
            {artisanProducts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('inquiries')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'inquiries'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{isHi ? 'थोक अनुरोध (Inquiries)' : 'B2B Inquiries'}</span>
          {pendingInquiriesCount > 0 && (
            <span className="bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
              {pendingInquiriesCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>{isHi ? 'ऑर्डर ट्रैकिंग व डिलीवरी' : 'Orders & Dispatch'}</span>
          <span className="bg-slate-300 text-slate-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
            {artisanOrders.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{isHi ? 'पहचान व बैंक विवरण' : 'Artisan Profile & Bank'}</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: PRODUCT CATALOG & INVENTORY MANAGEMENT
         ======================================================== */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {isHi ? 'आपके उत्पाद व स्टॉक स्थिति' : 'Active Digital Listings & Stock Levels'}
            </h2>
            <button
              onClick={onOpenStudio}
              className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? 'नया उत्पाद जोड़ें' : 'Add New Product'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {artisanProducts.map(product => {
              const isLow = product.quantity <= product.lowStockThreshold;
              return (
                <div
                  key={product.id}
                  className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 overflow-hidden shadow-sm shadow-slate-200/50 hover:shadow-md hover:shadow-slate-300/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Image & Status Badge */}
                    <div className="relative h-48 bg-slate-100/80">
                      <img
                        src={product.enhancedImage || product.originalImage}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
                          {product.category}
                        </span>
                        {isLow && (
                          <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-xs">
                            <AlertCircle className="w-3 h-3" />
                            {isHi ? 'कम स्टॉक' : 'Low Stock'}
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2 right-2 bg-white/95 backdrop-blur-xs text-slate-900 font-extrabold text-sm px-2.5 py-1 rounded-lg shadow-sm border border-slate-100">
                        ₹{product.price}
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-4 space-y-2">
                      <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                        {isHi ? product.hindiName || product.name : product.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2">
                        {isHi ? product.hindiShortDescription : product.shortDescription}
                      </p>

                      {/* Stock & Stats row */}
                      <div className="grid grid-cols-3 gap-1 bg-slate-50/80 backdrop-blur-xs p-2 rounded-xl border border-slate-100/80 text-center text-[11px] mt-2">
                        <div>
                          <span className="text-slate-400 block text-[9px]">{isHi ? 'उपलब्ध' : 'Available'}</span>
                          <span className="font-bold text-slate-800">{product.quantity}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">{isHi ? 'आरक्षित' : 'Reserved'}</span>
                          <span className="font-bold text-slate-800">{product.reservedQuantity}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px]">{isHi ? 'बिक्री' : 'Sold'}</span>
                          <span className="font-bold text-emerald-700">{product.soldQuantity}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stock Quick Actions */}
                  <div className="p-3 bg-slate-50/80 backdrop-blur-xs border-t border-slate-100/80 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          const newQty = Math.max(0, product.quantity - 5);
                          onUpdateProduct({ ...product, quantity: newQty });
                        }}
                        className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center cursor-pointer transition-colors"
                        title="Reduce stock by 5"
                      >
                        -5
                      </button>
                      <button
                        onClick={() => {
                          const newQty = product.quantity + 10;
                          onUpdateProduct({ ...product, quantity: newQty });
                        }}
                        className="w-7 h-7 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                        title="Add 10 units"
                      >
                        +10
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingProduct(product)}
                        className="w-7 h-7 rounded-lg bg-teal-100 hover:bg-teal-200 text-teal-700 flex items-center justify-center cursor-pointer transition-colors"
                        title={isHi ? 'संपादित करें' : 'Edit Product'}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          speakText(
                            isHi
                              ? `${product.hindiName || product.name}, कीमत ₹${product.price}, उपलब्ध स्टॉक ${product.quantity}`
                              : `${product.name}, price rupees ${product.price}, available units ${product.quantity}`,
                            isHi ? 'hi' : 'en'
                          )
                        }
                        className="w-7 h-7 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                        title="Listen"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: B2B BULK INQUIRIES & QUOTATION DRAWER
         ======================================================== */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {isHi ? 'थोक खरीदारों के अनुरोध और कोटेशन' : 'Inbound B2B Bulk Inquiries & Quotation Desk'}
          </h2>

          {artisanInquiries.length === 0 ? (
            <div className="bg-slate-50/80 backdrop-blur-sm p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">
                {isHi ? 'वर्तमान में कोई नया थोक अनुरोध नहीं है।' : 'No pending bulk inquiries right now.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {artisanInquiries.map(inq => (
                <div
                  key={inq.id}
                  className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-4 sm:p-5 shadow-sm shadow-slate-200/50 hover:shadow-md hover:shadow-slate-300/40 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100/80 pb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={inq.productImage}
                        alt={inq.productName}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                      />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-teal-800 bg-teal-50/90 border border-teal-100 px-2 py-0.5 rounded-sm">
                          {inq.buyerOrg || inq.buyerName} ({inq.buyerType})
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1">
                          {isHi ? inq.productHindiName || inq.productName : inq.productName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {isHi ? 'मांग:' : 'Requirement:'} <strong className="text-slate-800">{inq.quantity} इकाइयाँ (Units)</strong> •{' '}
                          {isHi ? 'लक्षित मूल्य:' : 'Target Price:'} <strong>₹{inq.targetPrice}/unit</strong>
                        </p>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div>
                      {inq.status === 'pending' && (
                        <span className="bg-amber-100/80 backdrop-blur-xs text-amber-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-amber-200/60 shadow-xs">
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                          {isHi ? 'कोटेशन प्रतीक्षारत' : 'Pending Quote'}
                        </span>
                      )}
                      {inq.status === 'quoted' && (
                        <span className="bg-blue-100/80 backdrop-blur-xs text-blue-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-blue-200/60 shadow-xs">
                          <Check className="w-3.5 h-3.5 text-blue-600" />
                          {isHi ? 'कोटेशन भेजा गया' : 'Quotation Sent'}
                        </span>
                      )}
                      {inq.status === 'accepted' && (
                        <span className="bg-emerald-100/80 backdrop-blur-xs text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-emerald-200/60 shadow-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          {isHi ? 'ऑर्डर स्वीकृत' : 'Order Confirmed'}
                        </span>
                      )}
                      {inq.status === 'rejected' && (
                        <span className="bg-red-100/80 backdrop-blur-xs text-red-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-red-200/60 shadow-xs">
                          <X className="w-3.5 h-3.5 text-red-600" />
                          {isHi ? 'रद्द' : 'Rejected'}
                        </span>
                      )}
                      {inq.status === 'cancelled' && (
                        <span className="bg-slate-100/80 backdrop-blur-xs text-slate-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-slate-200/60 shadow-xs">
                          <X className="w-3.5 h-3.5 text-slate-600" />
                          {isHi ? 'वापस लिया गया' : 'Withdrawn'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Buyer Message */}
                  <div className="bg-slate-50/80 backdrop-blur-xs p-3 rounded-xl border border-slate-100/80 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900 block mb-1">
                      {isHi ? 'खरीदार का संदेश:' : 'Buyer Note:'}
                    </span>
                    <p className="italic">"{inq.message}"</p>
                    <div className="mt-2 text-[11px] text-slate-500 flex flex-wrap gap-3">
                      <span>
                        📍 {isHi ? 'डिलीवरी स्थान:' : 'Delivery Location:'} <strong>{inq.deliveryLocation}</strong>
                      </span>
                      <span>
                        📅 {isHi ? 'आवश्यक तिथि:' : 'Required by:'} <strong>{inq.requiredByDate}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Sent Quotation Info if already quoted */}
                  {inq.quotation && (
                    <div className="bg-teal-50/80 backdrop-blur-xs p-3 rounded-xl border border-teal-200/80 text-xs space-y-1 shadow-xs">
                      <div className="font-bold text-teal-950 flex items-center justify-between">
                        <span>{isHi ? 'आपका भेजा गया कोटेशन:' : 'Your Submitted Quotation:'}</span>
                        <span className="text-teal-800 font-extrabold">
                          ₹{inq.quotation.unitPrice}/unit (कुल ₹{inq.quotation.totalAmount.toLocaleString('en-IN')})
                        </span>
                      </div>
                      <p className="text-teal-900/90 text-[11px]">{inq.quotation.artisanNotes}</p>
                      <span className="text-[10px] text-teal-700 block">
                        ⏱️ अनुमानित समय: {inq.quotation.estimatedDeliveryDays} दिन
                      </span>
                    </div>
                  )}

                  {/* Quotation Action Button */}
                  {inq.status === 'pending' && (
                    <div>
                      {quotingInquiryId === inq.id ? (
                        /* Quotation Form Drawer */
                        <div className="bg-slate-50/90 backdrop-blur-sm p-4 rounded-xl border border-slate-200/80 space-y-3 mt-2 shadow-xs animate-in fade-in">
                          <h4 className="text-xs font-bold text-slate-900">
                            {isHi ? 'कोटेशन तैयार करें और भेजें' : 'Prepare & Submit Formal Quotation'}
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                                {isHi ? 'प्रस्तावित इकाई मूल्य (₹ / Unit):' : 'Quoted Unit Price (₹):'}
                              </label>
                              <input
                                type="number"
                                value={quotePrice}
                                onChange={e => setQuotePrice(Number(e.target.value))}
                                className="w-full bg-white/90 border border-slate-300 rounded-lg p-2 text-xs font-bold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                                {isHi ? 'उत्पादन व डिलीवरी दिन (Days):' : 'Estimated Delivery Days:'}
                              </label>
                              <input
                                type="number"
                                value={quoteDays}
                                onChange={e => setQuoteDays(Number(e.target.value))}
                                className="w-full bg-white/90 border border-slate-300 rounded-lg p-2 text-xs font-bold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                              {isHi ? 'कारीगर संदेश व शर्तें:' : 'Artisan Note to Buyer:'}
                            </label>
                            <input
                              type="text"
                              value={quoteNote}
                              onChange={e => setQuoteNote(e.target.value)}
                              className="w-full bg-white/90 border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                              onClick={() => setQuotingInquiryId(null)}
                              className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200/70 rounded-lg cursor-pointer transition-colors"
                            >
                              {isHi ? 'रद्द करें' : 'Cancel'}
                            </button>
                            <button
                              onClick={() => submitQuotation(inq.id)}
                              className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm shadow-teal-700/20 cursor-pointer transition-all"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{isHi ? 'कोटेशन भेजें' : 'Send Quotation'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setQuotePrice(inq.targetPrice || 1600);
                              setQuotingInquiryId(inq.id);
                            }}
                            className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm shadow-teal-700/20 cursor-pointer transition-all"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isHi ? 'कोटेशन भेजें (Send Quotation)' : 'Respond with Quotation'}</span>
                          </button>
                          {onUpdateInquiryStatus && (
                            <button
                              onClick={() => onUpdateInquiryStatus(inq.id, 'rejected')}
                              className="bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>{isHi ? 'रद्द करें' : 'Reject Request'}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 3: ORDER DISPATCH & STAGES
         ======================================================== */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {isHi ? 'ऑर्डर की स्थिति व बैच उत्पादन' : 'Confirmed Orders & Fulfillment Workflow'}
          </h2>

          {artisanOrders.length === 0 ? (
            <div className="bg-slate-50/80 backdrop-blur-sm p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <Truck className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">{isHi ? 'कोई सक्रिय ऑर्डर नहीं है।' : 'No active orders.'}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {artisanOrders.map(order => (
                <div
                  key={order.id}
                  className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-5 shadow-sm shadow-slate-200/50 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100/80 pb-3">
                    <div>
                      <span className="text-xs font-bold text-teal-700 font-mono">{order.orderNumber}</span>
                      <h3 className="text-sm font-bold text-slate-900">{order.buyerOrg || order.buyerName}</h3>
                      <p className="text-xs text-slate-500">
                        {isHi ? 'कुल राशि:' : 'Total Amount:'}{' '}
                        <strong className="text-emerald-700">₹{order.totalAmount.toLocaleString('en-IN')}</strong> (Advance Escrow Paid)
                      </p>
                    </div>

                    {/* Status Progress Stepper */}
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold overflow-x-auto">
                      {[
                        { id: 'accepted', label: isHi ? 'स्वीकृत' : 'Accepted' },
                        { id: 'processing', label: isHi ? 'उत्पादन' : 'In Crafting' },
                        { id: 'ready', label: isHi ? 'तैयार' : 'Ready' },
                        { id: 'shipped', label: isHi ? 'भेजा गया' : 'Shipped' },
                        { id: 'completed', label: isHi ? 'पूर्ण' : 'Delivered' }
                      ].map((step) => {
                        const isCurrent = order.status === step.id;
                        return (
                          <button
                            key={step.id}
                            onClick={() => onUpdateOrderStatus(order.id, step.id, `Status updated to ${step.label}`)}
                            className={`px-2.5 py-1 rounded-lg border text-center transition-all cursor-pointer whitespace-nowrap ${
                              isCurrent
                                ? 'bg-teal-600 text-white border-teal-600 font-bold shadow-xs'
                                : 'bg-slate-50/80 text-slate-600 border-slate-200/80 hover:bg-slate-100'
                            }`}
                          >
                            {step.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs bg-slate-50/80 backdrop-blur-xs p-2.5 rounded-xl border border-slate-100/80">
                        <div className="flex items-center gap-2">
                          <img src={item.productImage} alt={item.productName} className="w-9 h-9 rounded-lg object-cover border border-slate-200" />
                          <div>
                            <span className="font-semibold text-slate-900">{item.productName}</span>
                            <span className="text-slate-500 text-[11px] block">
                              {item.quantity} x ₹{item.unitPrice}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-slate-800">₹{item.totalPrice.toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  {/* Timeline History */}
                  <div className="text-[11px] text-slate-500 bg-teal-50/50 backdrop-blur-xs p-3 rounded-xl border border-teal-100/80">
                    <span className="font-bold text-teal-950 block mb-1">{isHi ? 'ऑर्डर इतिहास:' : 'Fulfillment Log:'}</span>
                    <ul className="space-y-1">
                      {order.timeline.map((t, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                          <span>
                            <strong className="text-slate-800">{t.status.toUpperCase()}:</strong> {t.note}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 4: ARTISAN PROFILE & PEHCHAN DETAILS
         ======================================================== */}
      {activeTab === 'profile' && (
        <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-6 shadow-sm shadow-slate-200/50 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100/80 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isHi ? 'कारीगर पहचान व बैंक खाता विवरण' : 'Artisan Profile & Direct Bank Information'}
              </h2>
              <p className="text-xs text-slate-500">
                {isHi
                  ? 'सत्यापित पहचान पत्र'
                  : 'Verified ID linked with Platform'}
              </p>
            </div>
            <div className="flex gap-2">
              <span className="bg-emerald-100/80 backdrop-blur-xs text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-emerald-200/60 shadow-xs">
                <CheckCircle2 className="w-4 h-4" />
                {isHi ? 'सत्यापित खाता' : 'KYC Verified'}
              </span>
              {!isEditingProfile && (
                <button
                  onClick={() => {
                    setEditProfileData(artisan);
                    setIsEditingProfile(true);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  {isHi ? 'संपादित करें' : 'Edit Profile'}
                </button>
              )}
            </div>
          </div>

          {isEditingProfile ? (
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 mb-4">{isHi ? 'प्रोफ़ाइल अपडेट करें' : 'Update Profile Settings'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-slate-700">
                <div>
                  <label className="block mb-1">{isHi ? 'पूरा नाम' : 'Full Name'}</label>
                  <input type="text" value={editProfileData.name || ''} onChange={e => setEditProfileData({...editProfileData, name: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">{isHi ? 'फ़ोन नंबर' : 'Phone Number'}</label>
                  <input type="text" value={editProfileData.phone || ''} onChange={e => setEditProfileData({...editProfileData, phone: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div className="sm:col-span-2">
                  <ImageUpload 
                    currentImageUrl={editProfileData.profileImage}
                    onImageUploaded={(url) => setEditProfileData({...editProfileData, profileImage: url})}
                    label={isHi ? 'प्रोफ़ाइल छवि अपलोड करें' : 'Upload Profile Image'}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1">{isHi ? 'पता / स्थान' : 'Location'}</label>
                  <input type="text" value={editProfileData.location || ''} onChange={e => setEditProfileData({...editProfileData, location: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1">{isHi ? 'जीवनी (अंग्रेज़ी)' : 'Bio (English)'}</label>
                  <textarea value={editProfileData.bioEnglish || ''} onChange={e => setEditProfileData({...editProfileData, bioEnglish: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden h-20" />
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-4">
                <button onClick={() => setIsEditingProfile(false)} className="px-4 py-2 rounded-lg text-slate-600 bg-slate-200 hover:bg-slate-300 font-bold text-xs cursor-pointer">{isHi ? 'रद्द करें' : 'Cancel'}</button>
                <button 
                  onClick={() => {
                    if (onUpdateArtisanProfile && editProfileData) {
                      onUpdateArtisanProfile(editProfileData as ArtisanProfile);
                    }
                    setIsEditingProfile(false);
                  }} 
                  className="px-4 py-2 rounded-lg text-white bg-teal-600 hover:bg-teal-700 font-bold text-xs cursor-pointer"
                >
                  {isHi ? 'सहेजें' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pehchan Card */}
              <div className="bg-slate-900/95 backdrop-blur-md text-white p-6 rounded-2xl shadow-lg shadow-slate-900/20 space-y-4 relative overflow-hidden border border-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-teal-300 font-mono">
                    NATIONAL PLATFORM • PEHCHAN CARD
                  </span>
                  <span className="text-xs font-bold text-teal-400 bg-teal-950/80 px-2 py-0.5 rounded border border-teal-800/80">VERIFIED</span>
                </div>

              <div className="flex items-center gap-4 pt-2">
                <img
                  src={artisan.profileImage}
                  alt={artisan.name}
                  className="w-16 h-16 rounded-xl object-cover border-2 border-teal-400/60"
                />
                <div>
                  <h3 className="text-base font-bold text-white">{artisan.name}</h3>
                  <p className="text-xs text-teal-200">{artisan.craftType}</p>
                  <p className="text-[11px] text-slate-400">{artisan.clusterLocation}</p>
                </div>
              </div>

                <div className="pt-3 border-t border-slate-800/80 text-xs font-mono text-slate-300 flex justify-between">
                  <span>Pehchan ID:</span>
                  <span className="font-bold text-white">{artisan.pehnchaanId || 'PEHCHAN-CG-BST-2024-8842'}</span>
                </div>
              </div>

              {/* Bank Details */}
            <div className="bg-slate-50/80 backdrop-blur-sm p-5 rounded-2xl border border-slate-200/70 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <CreditCard className="w-4 h-4 text-teal-600" />
                <span>{isHi ? 'प्रत्यक्ष भुगतान बैंक विवरण (Direct Bank/UPI)' : 'Direct Settlement Account'}</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/70">
                  <span className="text-slate-500">{isHi ? 'खाता धारक' : 'Account Holder'}</span>
                  <span className="font-semibold text-slate-900">{artisan.bankDetails?.accountHolder || artisan.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/70">
                  <span className="text-slate-500">{isHi ? 'खाता संख्या' : 'Account Number'}</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {artisan.bankDetails?.accountNumber || '91802004551234'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/70">
                  <span className="text-slate-500">{isHi ? 'IFSC कोड' : 'IFSC Code'}</span>
                  <span className="font-mono font-semibold text-slate-900">{artisan.bankDetails?.ifsc || 'SBIN0001244'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">{isHi ? 'UPI आईडी' : 'UPI ID'}</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {artisan.bankDetails?.upiId || 'ramlal.baghel@sbi'}
                  </span>
                </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          isHi={isHi}
          onClose={() => setEditingProduct(null)}
          onSave={(updatedProduct) => {
            onUpdateProduct(updatedProduct);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
};

