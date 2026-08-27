import React, { useState } from 'react';
import { Product, Inquiry, Order, BuyerProfile } from '../types';
import { ImageUpload } from '../components/ImageUpload';
import { CRAFT_CATEGORIES } from '../mockData';
import { speakText } from '../utils/speech';
import confetti from 'canvas-confetti';
import {
  Search,
  Filter,
  ShoppingBag,
  Sparkles,
  Award,
  MapPin,
  Tag,
  CheckCircle2,
  Volume2,
  X,
  Layers,
  Send,
  Truck,
  ArrowRight,
  ShieldCheck,
  Building2
} from 'lucide-react';

interface BuyerMarketplaceProps {
  buyer: BuyerProfile;
  products: Product[];
  inquiries: Inquiry[];
  orders: Order[];
  language: 'hi' | 'en';
  onSubmitInquiry: (inquiryData: Partial<Inquiry>) => void;
  onAcceptQuotationAndOrder: (inquiry: Inquiry) => void;
  onUpdateInquiryStatus?: (inquiryId: string, status: any) => void;
  onUpdateBuyerProfile?: (profile: BuyerProfile) => void;
}

export const BuyerMarketplace: React.FC<BuyerMarketplaceProps> = ({
  buyer,
  products,
  inquiries,
  orders,
  language,
  onSubmitInquiry,
  onAcceptQuotationAndOrder,
  onUpdateInquiryStatus,
  onUpdateBuyerProfile
}) => {
  const isHi = language === 'hi';
  const [activeTab, setActiveTab] = useState<'explore' | 'my_rfqs' | 'my_orders' | 'profile'>('explore');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState<Partial<BuyerProfile>>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [priceSort, setPriceSort] = useState<'default' | 'asc' | 'desc'>('default');

  // Product detail view state
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  // Bulk RFQ Modal State
  const [isRfqModalOpen, setIsRfqModalOpen] = useState(false);
  const [rfqProduct, setRfqProduct] = useState<Product | null>(null);
  const [rfqQuantity, setRfqQuantity] = useState<number>(50);
  const [rfqTargetPrice, setRfqTargetPrice] = useState<number>(1500);
  const [rfqDeliveryDate, setRfqDeliveryDate] = useState<string>('2026-09-30');
  const [rfqLocation, setRfqLocation] = useState<string>(buyer.location || 'New Delhi Central Warehouse');
  const [rfqMessage, setRfqMessage] = useState<string>('We require authenticated bulk pieces for retail distribution.');
  const [isSubmittingRfq, setIsSubmittingRfq] = useState(false);

  // Filter products
  const filteredProducts = products.filter(p => {
    if (p.status !== 'published') return false;
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    if (selectedState !== 'All' && p.artisanState !== selectedState) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.hindiName.toLowerCase().includes(q) ||
        p.artisanName.toLowerCase().includes(q) ||
        p.artisanLocation.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  if (priceSort === 'asc') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (priceSort === 'desc') {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  const buyerInquiries = inquiries.filter(i => i.buyerId === buyer.id || i.buyerOrg === buyer.organization);
  const buyerOrders = orders.filter(o => o.buyerId === buyer.id || o.buyerOrg === buyer.organization);

  const handleOpenRfq = (product: Product) => {
    setRfqProduct(product);
    setRfqQuantity(product.minBulkOrderQuantity || 20);
    setRfqTargetPrice(Math.round(product.price * 0.88));
    setIsRfqModalOpen(true);
  };

  const handleSubmitRfq = async () => {
    if (!rfqProduct) return;
    setIsSubmittingRfq(true);

    try {
      const inquiryPayload: Partial<Inquiry> = {
        productId: rfqProduct.id,
        productName: rfqProduct.name,
        productHindiName: rfqProduct.hindiName,
        productImage: rfqProduct.enhancedImage || rfqProduct.originalImage,
        productCategory: rfqProduct.category,
        buyerId: buyer.id,
        buyerName: buyer.name,
        buyerOrg: buyer.organization,
        buyerPhone: buyer.phone,
        buyerEmail: buyer.email,
        buyerType: buyer.businessType,
        artisanId: rfqProduct.artisanId,
        artisanName: rfqProduct.artisanName,
        artisanLocation: rfqProduct.artisanLocation,
        quantity: rfqQuantity,
        targetPrice: rfqTargetPrice,
        requiredByDate: rfqDeliveryDate,
        deliveryLocation: rfqLocation,
        message: rfqMessage
      };

      onSubmitInquiry(inquiryPayload);
      setIsRfqModalOpen(false);

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingRfq(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Buyer Header Banner */}
      <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-950/20 border border-slate-800/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-teal-400" />
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {isHi ? 'राष्ट्रीय हस्तशिल्प B2B बाज़ार' : 'National Artisan B2B Marketplace'}
              </h1>
              <span className="bg-teal-500/20 text-teal-300 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-teal-500/30">
                Verified Platform
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              {isHi
                ? 'प्रमाणित कारीगरों और स्वयं सहायता समूहों से सीधे प्रामाणिक हस्तशिल्प, वस्त्र एवं सजावट थोक में खरीदें।'
                : 'Direct procurement from verified master artisans, SHGs, and tribal clusters across India. Zero middlemen.'}
            </p>
          </div>

          {/* Buyer Profile Chip */}
          <div className="bg-slate-800/80 backdrop-blur-sm p-3.5 rounded-2xl border border-slate-700/80 text-xs shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Procuring Enterprise</span>
            <div className="font-bold text-white text-sm">{buyer.organization}</div>
            <div className="text-teal-300 text-[11px] mt-0.5">
              {buyer.name} • {buyer.businessType}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-100/80 backdrop-blur-xs p-1 rounded-xl flex items-center gap-1 border border-slate-200/70 overflow-x-auto">
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'explore'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{isHi ? 'उत्पाद खोजें (Explore)' : 'Explore Marketplace'}</span>
          <span className="bg-teal-800/60 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
            {filteredProducts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('my_rfqs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'my_rfqs'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>{isHi ? 'मेरे थोक अनुरोध (RFQs)' : 'My Bulk Inquiries & Quotes'}</span>
          <span className="bg-slate-300 text-slate-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
            {buyerInquiries.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('my_orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'my_orders'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>{isHi ? 'मेरे ऑर्डर्स (Orders)' : 'My Confirmed Orders'}</span>
          <span className="bg-slate-300 text-slate-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
            {buyerOrders.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{isHi ? 'प्रोफ़ाइल सेटिंग्स' : 'Profile Settings'}</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: EXPLORE MARKETPLACE
         ======================================================== */}
      {activeTab === 'explore' && (
        <div className="space-y-6">
          {/* Search & Filter Bar */}
          <div className="bg-white/85 backdrop-blur-md p-4 rounded-2xl border border-slate-200/70 shadow-sm shadow-slate-200/50 space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Search Input */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={
                    isHi
                      ? 'क्राफ्ट, सामग्री, या राज्य खोजें (e.g. Bastar brass, Silk, Bamboo)...'
                      : 'Search crafts, materials, artisan clusters (e.g. Dhokra, Channapatna, Madhubani)...'
                  }
                  className="w-full pl-10 pr-4 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                />
              </div>

              {/* State Filter */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={selectedState}
                  onChange={e => setSelectedState(e.target.value)}
                  className="w-full sm:w-auto bg-slate-50/80 border border-slate-200 text-xs font-semibold rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                >
                  <option value="All">{isHi ? 'सभी राज्य (All States)' : 'All States'}</option>
                  <option value="Chhattisgarh">Chhattisgarh (Bastar)</option>
                  <option value="Bihar">Bihar (Mithila / Madhubani)</option>
                  <option value="Karnataka">Karnataka (Channapatna)</option>
                  <option value="Rajasthan">Rajasthan (Jaipur)</option>
                  <option value="Uttar Pradesh">Uttar Pradesh (Varanasi)</option>
                </select>

                {/* Price Sort */}
                <select
                  value={priceSort}
                  onChange={e => setPriceSort(e.target.value as any)}
                  className="w-full sm:w-auto bg-slate-50/80 border border-slate-200 text-xs font-semibold rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                >
                  <option value="default">{isHi ? 'मूल्य क्रम (Sort)' : 'Price Sort'}</option>
                  <option value="asc">{isHi ? 'कीमत: कम से ज्यादा' : 'Price: Low to High'}</option>
                  <option value="desc">{isHi ? 'कीमत: ज्यादा से कम' : 'Price: High to Low'}</option>
                </select>
              </div>
            </div>

            {/* Category Pill Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {isHi ? 'सभी श्रेणियां (All)' : 'All Categories'}
              </button>
              {CRAFT_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-teal-600 text-white font-bold shadow-xs'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {isHi ? cat.hindiName : cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-md p-12 rounded-2xl text-center border border-dashed border-slate-300">
              <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">
                {isHi ? 'कोई उत्पाद नहीं मिला' : 'No matching artisan products found'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isHi ? 'कृपया फ़िल्टर रीसेट करें या नया खोज शब्द आज़माएं।' : 'Try clearing filters or search query.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 overflow-hidden shadow-sm shadow-slate-200/50 hover:shadow-lg hover:shadow-teal-900/10 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Image Header with Studio Tag */}
                    <div className="relative h-56 bg-slate-100/80 overflow-hidden">
                      <img
                        src={product.enhancedImage || product.originalImage}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                        <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                          {product.category}
                        </span>
                        <span className="bg-teal-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                          <Award className="w-3 h-3" />
                          GI Tagged
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-xs text-slate-900 font-extrabold text-sm px-3 py-1 rounded-xl shadow-md border border-slate-100">
                        ₹{product.price}
                        <span className="text-[10px] text-slate-500 font-normal"> / unit</span>
                      </div>
                    </div>

                    {/* Product Body */}
                    <div className="p-4 space-y-2.5">
                      {/* Artisan Attribution */}
                      <div className="flex items-center gap-1.5 text-[11px] text-teal-800 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span className="truncate">{product.artisanName} • {product.artisanLocation}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-teal-700 transition-colors">
                        {isHi ? product.hindiName || product.name : product.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {isHi ? product.hindiShortDescription : product.shortDescription}
                      </p>

                      {/* Bulk Wholesale Discount Pill */}
                      <div className="bg-teal-50/80 backdrop-blur-xs p-2 rounded-xl border border-teal-100/80 flex items-center justify-between text-[11px]">
                        <span className="text-teal-900 font-medium">
                          {isHi ? 'न्यूनतम थोक ऑर्डर:' : 'Min. Bulk Order:'} <strong>{product.minBulkOrderQuantity} pcs</strong>
                        </span>
                        <span className="text-emerald-700 font-bold">
                          {product.bulkDiscountPercentage}% {isHi ? 'छूट' : 'Bulk Off'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-3 bg-slate-50/80 backdrop-blur-xs border-t border-slate-100/80 flex items-center gap-2">
                    <button
                      onClick={() => setActiveProduct(product)}
                      className="flex-1 bg-white/90 hover:bg-slate-100 text-slate-800 text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200/80 transition-colors cursor-pointer text-center shadow-xs"
                    >
                      {isHi ? 'विवरण देखें' : 'View Catalog'}
                    </button>

                    <button
                      onClick={() => handleOpenRfq(product)}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2 px-3 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer text-center flex items-center justify-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isHi ? 'थोक कोटेशन मांगें' : 'Bulk RFQ'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 2: BUYER'S BULK INQUIRIES & QUOTATIONS
         ======================================================== */}
      {activeTab === 'my_rfqs' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {isHi ? 'आपके भेजे गए थोक अनुरोध और प्राप्त कोटेशन' : 'Submitted Bulk RFQs & Artisan Quotations'}
          </h2>

          {buyerInquiries.length === 0 ? (
            <div className="bg-slate-50/80 backdrop-blur-sm p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <Tag className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">
                {isHi ? 'आपने अभी तक कोई थोक अनुरोध नहीं भेजा है।' : 'No active inquiries submitted.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {buyerInquiries.map(inq => (
                <div
                  key={inq.id}
                  className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-5 shadow-sm shadow-slate-200/50 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100/80 pb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={inq.productImage}
                        alt={inq.productName}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                      />
                      <div>
                        <span className="text-[10px] font-bold text-teal-800 bg-teal-50/90 border border-teal-100 px-2 py-0.5 rounded-sm">
                          Artisan: {inq.artisanName} ({inq.artisanLocation})
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1">{inq.productName}</h3>
                        <p className="text-xs text-slate-500">
                          {isHi ? 'अनुरोधित मात्रा:' : 'Requested Quantity:'} <strong className="text-slate-800">{inq.quantity} units</strong> •{' '}
                          {isHi ? 'लक्षित मूल्य:' : 'Target Price:'} <strong>₹{inq.targetPrice}/unit</strong>
                        </p>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div>
                      {inq.status === 'pending' && (
                        <span className="bg-amber-100/80 backdrop-blur-xs text-amber-900 text-xs font-bold px-3 py-1 rounded-full border border-amber-200/60 shadow-xs">
                          {isHi ? 'कारीगर उत्तर की प्रतीक्षा में' : 'Awaiting Artisan Response'}
                        </span>
                      )}
                      {inq.status === 'quoted' && (
                        <span className="bg-emerald-100/80 backdrop-blur-xs text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-emerald-200/60 shadow-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isHi ? 'कोटेशन प्राप्त हुआ!' : 'Quotation Received!'}
                        </span>
                      )}
                      {inq.status === 'accepted' && (
                        <span className="bg-blue-100/80 backdrop-blur-xs text-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-blue-200/60 shadow-xs">
                          {isHi ? 'ऑर्डर में परिवर्तित' : 'Order Placed'}
                        </span>
                      )}
                      {inq.status === 'rejected' && (
                        <span className="bg-red-100/80 backdrop-blur-xs text-red-800 text-xs font-bold px-3 py-1 rounded-full border border-red-200/60 shadow-xs flex items-center gap-1">
                          <X className="w-3.5 h-3.5" />
                          {isHi ? 'कारीगर द्वारा रद्द' : 'Rejected by Artisan'}
                        </span>
                      )}
                      {inq.status === 'cancelled' && (
                        <span className="bg-slate-100/80 backdrop-blur-xs text-slate-800 text-xs font-bold px-3 py-1 rounded-full border border-slate-200/60 shadow-xs flex items-center gap-1">
                          <X className="w-3.5 h-3.5" />
                          {isHi ? 'आपने वापस लिया' : 'Withdrawn'}
                        </span>
                      )}
                    </div>
                  </div>

                  {inq.status === 'pending' && onUpdateInquiryStatus && (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => onUpdateInquiryStatus(inq.id, 'cancelled')}
                        className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{isHi ? 'अनुरोध वापस लें' : 'Withdraw Request'}</span>
                      </button>
                    </div>
                  )}

                  {/* If Quotation has been received, show action to accept & convert to Order */}
                  {inq.quotation && (
                    <div className="bg-teal-50/80 backdrop-blur-xs p-4 rounded-xl border border-teal-200/80 space-y-3 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-teal-800">
                            {isHi ? 'कारीगर का औपचारिक कोटेशन:' : 'Formal Artisan Quotation:'}
                          </span>
                          <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                            ₹{inq.quotation.unitPrice} <span className="text-xs font-normal text-slate-500">/ unit</span>{' '}
                            (Total: ₹{inq.quotation.totalAmount.toLocaleString('en-IN')})
                          </div>
                        </div>

                        <div className="text-xs text-slate-600">
                          ⏱️ {isHi ? 'डिलीवरी समय:' : 'Est. Delivery:'} <strong>{inq.quotation.estimatedDeliveryDays} days</strong>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 italic bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-teal-100/80">
                        "{inq.quotation.artisanNotes}"
                      </p>

                      {inq.status === 'quoted' && (
                        <div className="flex justify-end pt-1">
                          <button
                            onClick={() => onAcceptQuotationAndOrder(inq)}
                            className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{isHi ? 'कोटेशन स्वीकार करें व ऑर्डर करें' : 'Accept Quotation & Confirm Order'}</span>
                          </button>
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
          TAB 3: BUYER'S CONFIRMED ORDERS
         ======================================================== */}
      {activeTab === 'my_orders' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {isHi ? 'आपके सक्रिय ऑर्डर्स व ट्रैकिंग' : 'Confirmed Orders & Real-time Tracking'}
          </h2>

          {buyerOrders.length === 0 ? (
            <div className="bg-slate-50/80 backdrop-blur-sm p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <Truck className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">
                {isHi ? 'वर्तमान में कोई सक्रिय ऑर्डर नहीं है।' : 'No placed orders yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {buyerOrders.map(order => (
                <div
                  key={order.id}
                  className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-5 shadow-sm shadow-slate-200/50 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100/80 pb-3">
                    <div>
                      <span className="text-xs font-bold text-teal-700 font-mono">{order.orderNumber}</span>
                      <h3 className="text-sm font-bold text-slate-900">Artisan: {order.artisanName}</h3>
                      <p className="text-xs text-slate-500">
                        {isHi ? 'कुल मूल्य:' : 'Total Value:'}{' '}
                        <strong className="text-emerald-700">₹{order.totalAmount.toLocaleString('en-IN')}</strong> (Govt
                        Escrow Protected)
                      </p>
                    </div>

                    <span className="bg-emerald-100/80 backdrop-blur-xs text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-200/60 shadow-xs">
                      Status: {order.status}
                    </span>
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
                              {item.quantity} units @ ₹{item.unitPrice}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-slate-800">₹{item.totalPrice.toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  {/* Progress log */}
                  <div className="text-[11px] text-slate-500 bg-slate-50/80 backdrop-blur-xs p-3 rounded-xl border border-slate-100/80">
                    <span className="font-bold text-slate-800 block mb-1">
                      {isHi ? 'शिपिंग व निर्माण लॉग:' : 'Tracking Timeline:'}
                    </span>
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
          PRODUCT DETAIL MODAL
         ======================================================== */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="bg-white/95 backdrop-blur-md w-full max-w-3xl rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200/80 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-slate-900/95 backdrop-blur-sm text-white px-6 py-4 flex items-center justify-between border-b border-slate-800/80">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                {activeProduct.category} • GI Certified
              </span>
              <button
                onClick={() => setActiveProduct(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <img
                  src={activeProduct.enhancedImage || activeProduct.originalImage}
                  alt={activeProduct.name}
                  className="w-full h-72 object-cover rounded-2xl border border-slate-200/80 shadow-sm"
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-teal-800 font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-600" />
                      {activeProduct.artisanLocation}
                    </span>
                    <button
                      onClick={() =>
                        speakText(
                          isHi
                            ? activeProduct.hindiDescription || activeProduct.description
                            : activeProduct.description,
                          isHi ? 'hi' : 'en'
                        )
                      }
                      className="p-1.5 rounded-lg text-teal-700 bg-teal-50 hover:bg-teal-100 cursor-pointer transition-colors"
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">
                    {isHi ? activeProduct.hindiName || activeProduct.name : activeProduct.name}
                  </h2>

                  <div className="text-2xl font-extrabold text-teal-800">
                    ₹{activeProduct.price} <span className="text-xs font-normal text-slate-500">/ unit</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isHi ? activeProduct.hindiDescription : activeProduct.description}
                  </p>

                  <div className="bg-slate-50/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-200/70 text-xs space-y-1.5 text-slate-800">
                    <div>
                      <strong className="text-slate-900">{isHi ? 'सामग्री:' : 'Materials:'}</strong>{' '}
                      {Array.isArray(activeProduct.materials) ? activeProduct.materials.join(', ') : activeProduct.materials}
                    </div>
                    <div>
                      <strong className="text-slate-900">{isHi ? 'नाप / आकार:' : 'Dimensions:'}</strong> {activeProduct.dimensions}
                    </div>
                    <div>
                      <strong className="text-slate-900">{isHi ? 'उत्पादन समय:' : 'Craft Cycle:'}</strong> {activeProduct.productionTime}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/90 backdrop-blur-sm border-t border-slate-200/80 p-4 px-6 flex items-center justify-between">
              <button
                onClick={() => setActiveProduct(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer transition-colors"
              >
                {isHi ? 'बंद करें' : 'Close'}
              </button>

              <button
                onClick={() => {
                  const p = activeProduct;
                  setActiveProduct(null);
                  handleOpenRfq(p);
                }}
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>{isHi ? 'थोक कोटेशन मांगें (Submit Bulk RFQ)' : 'Submit Bulk RFQ'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: PROFILE SETTINGS
         ======================================================== */}
      {activeTab === 'profile' && (
        <div className="bg-white/85 backdrop-blur-md p-6 rounded-2xl border border-slate-200/70 shadow-sm shadow-slate-200/50">
          <div className="flex items-center justify-between border-b border-slate-100/80 pb-4 mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isHi ? 'प्रोफ़ाइल सेटिंग्स' : 'Buyer Profile Settings'}
              </h2>
              <p className="text-xs text-slate-500">
                {isHi ? 'अपनी संस्था और संपर्क विवरण अपडेट करें' : 'Update your organization and contact details'}
              </p>
            </div>
            {!isEditingProfile && (
              <button
                onClick={() => {
                  setEditProfileData(buyer);
                  setIsEditingProfile(true);
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
              >
                {isHi ? 'संपादित करें' : 'Edit Profile'}
              </button>
            )}
          </div>

          {isEditingProfile ? (
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-slate-700">
                <div>
                  <label className="block mb-1">{isHi ? 'संस्था का नाम' : 'Organization Name'}</label>
                  <input type="text" value={editProfileData.organization || ''} onChange={e => setEditProfileData({...editProfileData, organization: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">{isHi ? 'संपर्क व्यक्ति का नाम' : 'Contact Name'}</label>
                  <input type="text" value={editProfileData.name || ''} onChange={e => setEditProfileData({...editProfileData, name: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1">{isHi ? 'ईमेल' : 'Email Address'}</label>
                  <input type="email" value={editProfileData.email || ''} onChange={e => setEditProfileData({...editProfileData, email: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">{isHi ? 'फ़ोन नंबर' : 'Phone Number'}</label>
                  <input type="text" value={editProfileData.phone || ''} onChange={e => setEditProfileData({...editProfileData, phone: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">{isHi ? 'व्यवसाय का प्रकार' : 'Business Type'}</label>
                  <input type="text" value={editProfileData.businessType || ''} onChange={e => setEditProfileData({...editProfileData, businessType: e.target.value as any})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div className="sm:col-span-2">
                  <ImageUpload 
                    currentImageUrl={editProfileData.profileImage}
                    onImageUploaded={(url) => setEditProfileData({...editProfileData, profileImage: url})}
                    label={isHi ? 'प्रोफ़ाइल छवि अपलोड करें' : 'Upload Profile Image'}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1">{isHi ? 'पता / स्थान' : 'Location / Address'}</label>
                  <input type="text" value={editProfileData.location || ''} onChange={e => setEditProfileData({...editProfileData, location: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-4">
                <button onClick={() => setIsEditingProfile(false)} className="px-4 py-2 rounded-lg text-slate-600 bg-slate-200 hover:bg-slate-300 font-bold text-xs cursor-pointer">{isHi ? 'रद्द करें' : 'Cancel'}</button>
                <button 
                  onClick={() => {
                    if (onUpdateBuyerProfile && editProfileData) {
                      onUpdateBuyerProfile(editProfileData as BuyerProfile);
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
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <img src={buyer.profileImage} alt={buyer.organization} className="w-24 h-24 rounded-2xl object-cover border border-slate-200" />
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{buyer.organization}</h3>
                  <p className="text-sm text-slate-500">{buyer.businessType} • {buyer.location}</p>
                </div>
                <div className="text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <p><span className="font-semibold text-slate-700">{isHi ? 'संपर्क व्यक्ति:' : 'Contact Person:'}</span> {buyer.name}</p>
                  <p><span className="font-semibold text-slate-700">{isHi ? 'ईमेल:' : 'Email:'}</span> {buyer.email}</p>
                  <p><span className="font-semibold text-slate-700">{isHi ? 'फ़ोन:' : 'Phone:'}</span> {buyer.phone}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          BULK INQUIRY (RFQ) SUBMISSION MODAL
         ======================================================== */}
      {isRfqModalOpen && rfqProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="bg-white/95 backdrop-blur-md w-full max-w-xl rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200/80 overflow-hidden space-y-4">
            <div className="bg-slate-900/95 backdrop-blur-sm text-white px-6 py-4 flex items-center justify-between border-b border-slate-800/80">
              <div>
                <h3 className="text-base font-bold">{isHi ? 'थोक कोटेशन अनुरोध (B2B Bulk RFQ)' : 'Submit Bulk Procurement RFQ'}</h3>
                <p className="text-xs text-teal-300">Artisan: {rfqProduct.artisanName}</p>
              </div>
              <button
                onClick={() => setIsRfqModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="flex items-center gap-3 bg-slate-50/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-200/70">
                <img
                  src={rfqProduct.enhancedImage || rfqProduct.originalImage}
                  alt={rfqProduct.name}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{rfqProduct.name}</h4>
                  <span className="text-teal-800 font-semibold">Standard Catalog Price: ₹{rfqProduct.price}/unit</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isHi ? 'आवश्यक मात्रा (Units):' : 'Required Quantity (Units):'}
                  </label>
                  <input
                    type="number"
                    value={rfqQuantity}
                    onChange={e => setRfqQuantity(Number(e.target.value))}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-bold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isHi ? 'लक्षित मूल्य (₹ / Unit):' : 'Target Price (₹ / Unit):'}
                  </label>
                  <input
                    type="number"
                    value={rfqTargetPrice}
                    onChange={e => setRfqTargetPrice(Number(e.target.value))}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-bold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isHi ? 'डिलीवरी आवश्यक तिथि:' : 'Required by Date:'}
                  </label>
                  <input
                    type="date"
                    value={rfqDeliveryDate}
                    onChange={e => setRfqDeliveryDate(e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {isHi ? 'डिलीवरी गंतव्य शहर:' : 'Destination Delivery City:'}
                  </label>
                  <input
                    type="text"
                    value={rfqLocation}
                    onChange={e => setRfqLocation(e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isHi ? 'विशेष आवश्यकताएं / नोट:' : 'Custom Requirements & Specifications:'}
                </label>
                <textarea
                  value={rfqMessage}
                  onChange={e => setRfqMessage(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="bg-slate-50/90 backdrop-blur-sm border-t border-slate-200/80 px-6 py-4 flex items-center justify-between">
              <button
                onClick={() => setIsRfqModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer transition-colors"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>

              <button
                onClick={handleSubmitRfq}
                disabled={isSubmittingRfq}
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSubmittingRfq
                    ? isHi
                      ? 'भेजा जा रहा है...'
                      : 'Sending RFQ...'
                    : isHi
                    ? 'अनुरोध भेजें'
                    : 'Submit Inquiry to Artisan'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
