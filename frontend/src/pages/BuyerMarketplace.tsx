import { API_BASE_URL } from '../config';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import { Product, Inquiry, Order, BuyerProfile, ChatMessage, ChatConversation } from '../types';
import { ImageUpload } from '../components/ImageUpload';
import { CRAFT_CATEGORIES } from '../mockData';
import { speakText } from '../utils/speech';
import confetti from 'canvas-confetti';
import { RazorpayCheckoutButton } from '../components/RazorpayCheckoutButton';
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
  Building2,
  MessageSquare,
  MoreVertical,
  Plus,
  CreditCard,
  Clock
} from 'lucide-react';

interface BuyerMarketplaceProps {
  buyer: BuyerProfile;
  products: Product[];
  inquiries: Inquiry[];
  orders: Order[];
  onSubmitInquiry: (inquiryData: Partial<Inquiry>) => void;
  onAcceptQuotationAndOrder: (inquiry: Inquiry, paymentDetails?: any) => void;
  onDirectOrder?: (product: Product, buyer: BuyerProfile, paymentDetails: any) => void;
  onSettleRemainingPayment?: (orderId: string, paymentDetails: any) => void;
  onUpdateInquiryStatus?: (inquiryId: string, status: any) => void;
  onUpdateBuyerProfile?: (profile: BuyerProfile) => void;
}

export const BuyerMarketplace: React.FC<BuyerMarketplaceProps> = ({
  buyer,
  products,
  inquiries,
  orders,
  onSubmitInquiry,
  onAcceptQuotationAndOrder,
  onDirectOrder,
  onSettleRemainingPayment,
  onUpdateInquiryStatus,
  onUpdateBuyerProfile
}) => {
  const [activeTab, setActiveTab] = useState<'explore' | 'my_rfqs' | 'my_orders' | 'profile' | 'messages'>('explore');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState('');
  const [conversationSearch, setConversationSearch] = useState('');
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [selectedArtisanForNewChat, setSelectedArtisanForNewChat] = useState<string>('');
  const [newChatInitialMessage, setNewChatInitialMessage] = useState<string>('');

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const messagingContainerRef = React.useRef<HTMLDivElement>(null);

  const buyerInquiries = (inquiries || []).filter(i => i.buyerId === buyer?.id || (buyer?.organization && i.buyerOrg === buyer.organization));
  const buyerOrders = (orders || []).filter(o => o.buyerId === buyer?.id || (buyer?.organization && o.buyerOrg === buyer.organization));

  useEffect(() => {
    if (activeTab === 'messages') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  useEffect(() => {
    if (messagesEndRef.current) {
      const parent = messagesEndRef.current.parentElement;
      if (parent) {
        parent.scrollTo({
          top: parent.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  }, [messages, activeConversationId]);

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(API_BASE_URL);
    if (buyer?.id) {
      socketRef.current.emit('join', buyer.id);
    }

    socketRef.current.on('chat_message', (msg: ChatMessage) => {
      setMessages(prev => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      setConversations(prev => prev.map(c =>
        c.id === msg.conversationId ? { ...c, lastMessage: msg, updatedAt: msg.timestamp, unreadCount: c.unreadCount + (msg.senderId !== buyer?.id ? 1 : 0) } : c
      ));
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [buyer?.id]);

  useEffect(() => {
    // Static mock data
    const baseConversations: ChatConversation[] = [];

    const fetchMessages = async () => {
      if (!buyer?.id) return;
      try {
        const response = await fetch(`${API_BASE_URL}/api/messages?userId=${buyer.id}`);
        const data = await response.json();

        let dbMessages: ChatMessage[] = [];
        if (data.success) {
          dbMessages = data.messages;
        }

        const groupedConvs = new Map<string, ChatConversation>();
        const allMessages: ChatMessage[] = [...dbMessages];

        // add base conversations
        baseConversations.forEach(c => groupedConvs.set(c.id, c));

        buyerInquiries.forEach(i => {
          // Exactly ONE conversation thread per artisan (person)
          const artId = i.artisanId || 'artisan';
          const convId = `conv-${buyer.id}-${artId}`;
          let conv = groupedConvs.get(convId);

          const msgTimestamp = i.createdAt || new Date().toISOString();
          const hasQuote = i.status === 'quoted' || i.status === 'quotation_sent';

          const cleanText = i.message?.trim() || `Bulk inquiry for ${i.productName}. Quantity: ${i.quantity} units, Target: ₹${i.targetPrice}/unit.`;

          const newMsg: ChatMessage = {
            id: `msg-${i.id}`,
            conversationId: convId,
            senderId: buyer.id,
            senderRole: 'buyer' as const,
            text: cleanText,
            timestamp: msgTimestamp,
            isRead: true,
            inquiryId: i.id
          };

          allMessages.push(newMsg);

          const refProduct = products.find(p => p.artisanId === artId || p.artisanName === i.artisanName);
          const craftDesc = refProduct?.category ? `${refProduct.category} Craft` : (refProduct?.craftCluster || 'Verified Master Artisan');

          if (!conv) {
            conv = {
              id: convId,
              participantId: artId,
              participantName: i.artisanName || 'Master Artisan',
              participantRole: 'artisan' as const,
              participantAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(i.artisanName || 'Artisan')}&background=0D9488&color=fff`,
              participantOrg: craftDesc,
              unreadCount: hasQuote ? 1 : 0,
              updatedAt: msgTimestamp,
              lastMessage: newMsg
            };
            groupedConvs.set(convId, conv);
          } else {
            if (hasQuote) conv.unreadCount += 1;
            if (new Date(msgTimestamp) > new Date(conv.updatedAt)) {
              conv.updatedAt = msgTimestamp;
              conv.lastMessage = newMsg;
            }
          }
        });

        // Add standalone or direct DB messages to the artisan's conversation
        dbMessages.forEach(msg => {
          let artId = '';
          if (msg.senderRole === 'artisan') {
            artId = msg.senderId;
          } else {
            const clean = msg.conversationId.replace(/^conv-/, '');
            const parts = clean.split('-');
            const other = parts.find(p => p !== buyer.id && p !== 'direct' && !p.startsWith('inq') && p.length > 5);
            artId = other || parts[1] || 'artisan';
          }

          const convId = `conv-${buyer.id}-${artId}`;
          msg.conversationId = convId; // Consolidate under this artisan's conversation

          let conv = groupedConvs.get(convId);
          const refProduct = products.find(p => p.artisanId === artId);
          const artName = refProduct?.artisanName || (artId === '6a8f3c5a5079cb4d3dee6ac2' ? 'Vinit Kumar' : (artId === '6a912a938151120357f7d643' ? 'ABC' : 'Master Artisan'));
          const craftDesc = refProduct?.category ? `${refProduct.category} Craft` : (refProduct?.craftCluster || 'Verified Master Artisan');

          if (!conv) {
            conv = {
              id: convId,
              participantId: artId,
              participantName: artName,
              participantRole: 'artisan',
              participantAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(artName)}&background=0D9488&color=fff`,
              participantOrg: craftDesc,
              unreadCount: 0,
              updatedAt: msg.timestamp,
              lastMessage: msg
            };
            groupedConvs.set(convId, conv);
          } else {
            if (new Date(msg.timestamp) > new Date(conv.updatedAt)) {
              conv.updatedAt = msg.timestamp;
              conv.lastMessage = msg;
            }
          }
        });

        const sortedConvs = Array.from(groupedConvs.values()).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        setConversations(sortedConvs);
        setMessages(allMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));

        if (sortedConvs.length > 0) {
          setActiveConversationId(prev => {
            if (!prev || !sortedConvs.some(c => c.id === prev)) {
              return sortedConvs[0].id;
            }
            return prev;
          });
        }
      } catch (err) {
        console.error('Failed to fetch messages', err);
      }
    };

    fetchMessages();
  }, [inquiries, buyer.id, products]);

  const handleSendMessage = () => {
    if (!newMessageText.trim() || !activeConversationId) return;

    const activeConv = conversations.find(c => c.id === activeConversationId);
    if (!activeConv) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: activeConversationId,
      senderId: buyer.id,
      senderRole: 'buyer',
      text: newMessageText.trim(),
      timestamp: new Date().toISOString(),
      isRead: true
    };

    // Emit to socket
    if (socketRef.current) {
      socketRef.current.emit('chat_message', {
        message: newMsg,
        receiverId: activeConv.participantId
      });
    }

    // Persist to backend database
    fetch(`${API_BASE_URL}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: newMsg,
        receiverId: activeConv.participantId
      })
    }).catch(err => console.warn('Failed to save message to server:', err));

    setMessages(prev => [...prev, newMsg]);
    setNewMessageText('');

    setConversations(prev => prev.map(c =>
      c.id === activeConversationId ? { ...c, lastMessage: newMsg, updatedAt: new Date().toISOString() } : c
    ));
  };

  const handleStartNewChat = (artisanId: string, artisanName: string, initialText?: string, productContext?: string) => {
    const convId = `conv-${buyer.id}-${artisanId}`;
    const text = initialText?.trim() || `Namaste ${artisanName}, I am interested in collaborating and procuring your authentic handcrafted pieces.`;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: convId,
      senderId: buyer.id,
      senderRole: 'buyer',
      text,
      timestamp: new Date().toISOString(),
      isRead: true
    };

    const refProduct = products.find(p => p.artisanId === artisanId);
    const craftDesc = productContext ? `Product: ${productContext}` : (refProduct?.category ? `${refProduct.category} Craft` : (refProduct?.craftCluster || 'Verified Master Artisan'));

    setConversations(prev => {
      const existing = prev.find(c => c.id === convId);
      if (existing) {
        return prev.map(c => c.id === convId ? { ...c, lastMessage: newMsg, updatedAt: new Date().toISOString() } : c);
      }
      const newConv: ChatConversation = {
        id: convId,
        participantId: artisanId,
        participantName: artisanName,
        participantRole: 'artisan',
        participantAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(artisanName)}&background=0D9488&color=fff`,
        participantOrg: craftDesc,
        unreadCount: 0,
        updatedAt: new Date().toISOString(),
        lastMessage: newMsg
      };
      return [newConv, ...prev];
    });

    setMessages(prev => [...prev, newMsg]);
    setActiveConversationId(convId);
    setActiveTab('messages');
    setIsNewChatModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Emit to socket and save to backend
    if (socketRef.current) {
      socketRef.current.emit('chat_message', {
        message: newMsg,
        receiverId: artisanId
      });
    }
    fetch(`${API_BASE_URL}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: newMsg, receiverId: artisanId })
    }).catch(e => console.warn('Failed to save new chat message:', e));
  };

  const availableArtisans = useMemo(() => {
    const map = new Map<string, { id: string; name: string; location: string; craft: string }>();
    products.forEach(p => {
      if (p.artisanId && !map.has(p.artisanId)) {
        map.set(p.artisanId, {
          id: p.artisanId,
          name: p.artisanName,
          location: p.artisanLocation,
          craft: p.category
        });
      }
    });
    return Array.from(map.values());
  }, [products]);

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
  const [rfqLocation, setRfqLocation] = useState<string>(buyer?.location || 'New Delhi Central Warehouse');
  const [rfqMessage, setRfqMessage] = useState<string>('');
  const [isSubmittingRfq, setIsSubmittingRfq] = useState(false);

  // Razorpay Quick Test Checkout Modal State
  const [isRazorpayDemoOpen, setIsRazorpayDemoOpen] = useState(false);
  const [demoAmount, setDemoAmount] = useState<number>(500);
  const [demoPaymentSuccess, setDemoPaymentSuccess] = useState<any>(null);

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

  const handleOpenRfq = (product: Product) => {
    setRfqProduct(product);
    setRfqQuantity(product.minBulkOrderQuantity || 20);
    setRfqTargetPrice(Math.round(product.price * 0.88));
    setRfqMessage(`Namaste ${product.artisanName}, we are interested in procuring ${product.minBulkOrderQuantity || 20} units of "${product.name}". Please confirm lead time and your best wholesale price.`);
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
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">National Artisan B2B Marketplace</h1>
              <span className="bg-teal-500/20 text-teal-300 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-teal-500/30">
                Verified Platform
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1.5 max-w-2xl leading-relaxed">Direct procurement from verified master artisans, SHGs, and tribal clusters across India. Zero middlemen.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setDemoPaymentSuccess(null);
                setIsRazorpayDemoOpen(true);
              }}
              className="bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold px-4 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-md shadow-teal-900/30 cursor-pointer border border-teal-400/30 active:scale-98"
              title="Test Razorpay Standard Checkout with custom amount"
            >
              <CreditCard className="w-4 h-4 text-teal-200" />
              <span>Razorpay Checkout</span>
              <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded font-mono">Test</span>
            </button>

            {/* Buyer Profile Chip */}
            <div className="bg-slate-800/80 backdrop-blur-sm p-3.5 rounded-2xl border border-slate-700/80 text-xs shadow-xs">
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Procuring Enterprise</span>
              <div className="font-bold text-white text-sm">{buyer?.organization || buyer?.name || 'Enterprise Buyer'}</div>
              <div className="text-teal-300 text-[11px] mt-0.5">
                {buyer?.name || 'Authorized Buyer'} • {buyer?.businessType || 'Wholesaler'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-100/80 backdrop-blur-xs p-1 rounded-xl flex items-center gap-1 border border-slate-200/70 overflow-x-auto">
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === 'explore'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Explore Marketplace</span>
          <span className="bg-teal-800/60 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
            {filteredProducts.length}
          </span>
        </button>



        <button
          onClick={() => setActiveTab('my_orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === 'my_orders'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
        >
          <Truck className="w-4 h-4" />
          <span>My Confirmed Orders</span>
          <span className="bg-slate-300 text-slate-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
            {buyerOrders.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('messages')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === 'messages'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Messages</span>
          <span className={`${conversations.reduce((acc, c) => acc + c.unreadCount, 0) > 0 ? 'bg-red-500 text-white' : 'bg-slate-300 text-slate-800'} text-[10px] px-2 py-0.5 rounded-full font-bold`}>
            {conversations.reduce((acc, c) => acc + c.unreadCount, 0)}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === 'profile'
              ? 'bg-teal-600 text-white shadow-xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Profile Settings</span>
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
                    false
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
                  <option value="All">All States</option>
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
                  <option value="default">Price Sort</option>
                  <option value="asc">Price: Low to High</option>
                  <option value="desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category Pill Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all cursor-pointer ${selectedCategory === 'All'
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                  }`}
              >All Categories</button>
              {CRAFT_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all cursor-pointer ${selectedCategory === cat.id
                      ? 'bg-teal-600 text-white font-bold shadow-xs'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                    }`}
                >
                  {false ? cat.hindiName : cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-md p-12 rounded-2xl text-center border border-dashed border-slate-300">
              <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-800">No matching artisan products found</h3>
              <p className="text-xs text-slate-500 mt-1">Try clearing filters or search query.</p>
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
                        {false ? product.hindiName || product.name : product.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {false ? product.hindiShortDescription : product.shortDescription}
                      </p>

                      {/* Bulk Wholesale Discount Pill */}
                      <div className="bg-teal-50/80 backdrop-blur-xs p-2 rounded-xl border border-teal-100/80 flex items-center justify-between text-[11px]">
                        <span className="text-teal-900 font-medium">Min. Bulk Order:<strong>{product.minBulkOrderQuantity} pcs</strong>
                        </span>
                        <span className="text-emerald-700 font-bold">
                          {product.bulkDiscountPercentage}% 'Bulk Off'
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-3 bg-slate-50/80 backdrop-blur-xs border-t border-slate-100/80 flex items-center gap-2">
                    <button
                      onClick={() => setActiveProduct(product)}
                      className="flex-1 bg-white/90 hover:bg-slate-100 text-slate-800 text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200/80 transition-colors cursor-pointer text-center shadow-xs"
                    >View Catalog</button>

                    <button
                      onClick={() => handleOpenRfq(product)}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2 px-3 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer text-center flex items-center justify-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Bulk RFQ</span>
                    </button>

                    <button
                      onClick={() => handleStartNewChat(product.artisanId, product.artisanName, `Hello ${product.artisanName}, I am inquiring about "${product.name}".`, product.name)}
                      className="p-2 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-xl border border-teal-200 transition-colors cursor-pointer"
                      title={`Direct Chat with Artisan ${product.artisanName}`}
                    >
                      <MessageSquare className="w-4 h-4" />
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
          <h2 className="text-base font-bold text-slate-900">Submitted Bulk RFQs & Artisan Quotations</h2>

          {buyerInquiries.length === 0 ? (
            <div className="bg-slate-50/80 backdrop-blur-sm p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <Tag className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No active inquiries submitted.</p>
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
                        <p className="text-xs text-slate-500">Requested Quantity:<strong className="text-slate-800">{inq.quantity} units</strong> •{' '}
                          'Target Price:' <strong>₹{inq.targetPrice}/unit</strong>
                        </p>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div>
                      {inq.status === 'pending' && (
                        <span className="bg-amber-100/80 backdrop-blur-xs text-amber-900 text-xs font-bold px-3 py-1 rounded-full border border-amber-200/60 shadow-xs">Awaiting Artisan Response</span>
                      )}
                      {inq.status === 'quoted' && (
                        <span className="bg-emerald-100/80 backdrop-blur-xs text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-emerald-200/60 shadow-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />Quotation Received!</span>
                      )}
                      {inq.status === 'accepted' && (
                        <span className="bg-blue-100/80 backdrop-blur-xs text-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-blue-200/60 shadow-xs">Order Placed</span>
                      )}
                      {inq.status === 'rejected' && (
                        <span className="bg-red-100/80 backdrop-blur-xs text-red-800 text-xs font-bold px-3 py-1 rounded-full border border-red-200/60 shadow-xs flex items-center gap-1">
                          <X className="w-3.5 h-3.5" />Rejected by Artisan</span>
                      )}
                      {inq.status === 'cancelled' && (
                        <span className="bg-slate-100/80 backdrop-blur-xs text-slate-800 text-xs font-bold px-3 py-1 rounded-full border border-slate-200/60 shadow-xs flex items-center gap-1">
                          <X className="w-3.5 h-3.5" />Withdrawn</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        const targetConvId = `conv-${buyer.id}-${inq.artisanId || 'artisan'}-${inq.id}`;
                        setActiveConversationId(targetConvId);
                        setActiveTab('messages');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 border border-teal-200 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                      <span>Chat with Artisan</span>
                    </button>

                    {inq.status === 'pending' && onUpdateInquiryStatus && (
                      <button
                        onClick={() => onUpdateInquiryStatus(inq.id, 'cancelled')}
                        className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Withdraw Request</span>
                      </button>
                    )}
                  </div>

                  {/* If Quotation has been received, show action to accept & convert to Order */}
                  {inq.quotation && (() => {
                    const total = inq.quotation.totalAmount;
                    const advance = Math.round(total * 0.40);
                    const remaining = total - advance;
                    return (
                      <div className="bg-teal-50/80 backdrop-blur-xs p-4 rounded-xl border border-teal-200/80 space-y-3 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-teal-800">Formal Artisan Quotation:</span>
                            <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                              ₹{inq.quotation.unitPrice} <span className="text-xs font-normal text-slate-500">/ unit</span>{' '}
                              (Total: ₹{total.toLocaleString('en-IN')})
                            </div>
                          </div>

                          <div className="text-xs text-slate-600">
                            ⏱️ 'Est. Delivery:' <strong>{inq.quotation.estimatedDeliveryDays} days</strong>
                          </div>
                        </div>

                        {/* Escrow Milestone Breakdown */}
                        <div className="bg-white/90 p-2.5 rounded-xl border border-teal-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded text-[10px]">Milestone 1</span>
                            <span className="text-slate-700">40% Advance (Now):</span>
                            <strong className="text-teal-900">₹{advance.toLocaleString('en-IN')}</strong>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded text-[10px]">Milestone 2</span>
                            <span className="text-slate-500">60% upon Delivery:</span>
                            <strong className="text-slate-800">₹{remaining.toLocaleString('en-IN')}</strong>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 italic bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-teal-100/80">
                          "{inq.quotation.artisanNotes}"
                        </p>

                        {inq.status === 'quoted' && (
                          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                            <RazorpayCheckoutButton
                              amountInRupees={advance}
                              name="KarigarAI 40% Advance Escrow"
                              description={`40% Advance for ${inq.productName} (60% on delivery)`}
                              prefill={{
                                name: buyer.name,
                                email: buyer.email,
                                contact: buyer.phone
                              }}
                              buttonText={`Pay 40% Advance (₹${advance.toLocaleString('en-IN')}) via Razorpay`}
                              showEscrowBadge={true}
                              onPaymentSuccess={(res) => {
                                confetti({ particleCount: 80, spread: 60 });
                                onAcceptQuotationAndOrder(inq, res);
                                setActiveTab('my_orders');
                              }}
                            />
                            <button
                              onClick={() => onAcceptQuotationAndOrder(inq)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                            >
                              Confirm without Online Pay
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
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
          <h2 className="text-base font-bold text-slate-900">Confirmed Orders & Real-time Tracking</h2>

          {buyerOrders.length === 0 ? (
            <div className="bg-slate-50/80 backdrop-blur-sm p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <Truck className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No placed orders yet.</p>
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
                        'Total Value:'{' '}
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

                  {/* Escrow Milestone Progress & Final Payment Action */}
                  {(() => {
                    const advancePaid = order.advanceAmount || Math.round(order.totalAmount * 0.40);
                    const remainingBal = order.remainingAmount || (order.totalAmount - advancePaid);
                    const isDelivered = order.status.toLowerCase() === 'completed' || order.status.toLowerCase() === 'delivered';
                    const isFullyPaid = order.paymentStatus === 'paid';

                    return (
                      <div className="space-y-3 pt-1">
                        {/* Milestone Summary Pill */}
                        <div className="bg-slate-50/90 rounded-xl p-3 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded text-[10px]">
                              Milestone 1 (40%)
                            </span>
                            <span className="text-slate-600">Advance Escrow:</span>
                            <strong className="text-teal-900">₹{advancePaid.toLocaleString('en-IN')}</strong>
                            <span className="text-emerald-600 font-semibold text-[11px]">✓ Paid</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${isFullyPaid ? 'bg-emerald-100 text-emerald-800' : isDelivered ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}`}>
                              Milestone 2 (60%)
                            </span>
                            <span className="text-slate-600">Final Delivery Balance:</span>
                            <strong className="text-slate-800">₹{remainingBal.toLocaleString('en-IN')}</strong>
                            <span className={`text-[11px] font-semibold ${isFullyPaid ? 'text-emerald-600' : isDelivered ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                              {isFullyPaid ? '✓ Paid' : isDelivered ? '● Due Now' : '○ Pending Delivery'}
                            </span>
                          </div>
                        </div>

                        {/* If Delivered & Remaining 60% is Due */}
                        {isDelivered && !isFullyPaid && (
                          <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-2xl border border-amber-200 shadow-xs space-y-3 animate-in fade-in">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="bg-amber-500 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md tracking-wider">
                                    Action Required
                                  </span>
                                  <h4 className="text-sm font-bold text-slate-900">
                                    Order Delivered! Complete Remaining 60% Payment
                                  </h4>
                                </div>
                                <p className="text-xs text-slate-600 mt-1">
                                  Artisan {order.artisanName} has delivered your order. Please complete the remaining 60% settlement of{' '}
                                  <strong className="text-amber-950 font-bold">₹{remainingBal.toLocaleString('en-IN')}</strong> via Razorpay to release funds.
                                </p>
                              </div>
                              <div className="text-left sm:text-right">
                                <span className="text-[10px] uppercase font-bold text-amber-800">Due Now:</span>
                                <div className="text-lg font-extrabold text-amber-900">
                                  ₹{remainingBal.toLocaleString('en-IN')}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                              <RazorpayCheckoutButton
                                amountInRupees={remainingBal}
                                internalOrderId={order.id}
                                name="KarigarAI 60% Final Settlement"
                                description={`Final 60% Settlement for Delivered Order #${order.orderNumber}`}
                                prefill={{
                                  name: buyer.name,
                                  email: buyer.email,
                                  contact: buyer.phone
                                }}
                                buttonText={`Pay Remaining 60% (₹${remainingBal.toLocaleString('en-IN')}) via Razorpay`}
                                showEscrowBadge={true}
                                onPaymentSuccess={(res) => {
                                  confetti({ particleCount: 100, spread: 70 });
                                  if (onSettleRemainingPayment) {
                                    onSettleRemainingPayment(order.id, res);
                                  }
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* If 100% Fully Paid */}
                        {isFullyPaid && (
                          <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-200/80 flex items-center justify-between text-xs text-emerald-800 font-semibold">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>100% Fully Settled (40% Advance + 60% Delivery Balance Cleared)</span>
                            </div>
                            <span className="text-[10px] uppercase bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full font-mono font-bold">
                              Escrow Cleared
                            </span>
                          </div>
                        )}

                        {/* If Not Yet Delivered */}
                        {!isDelivered && !isFullyPaid && (
                          <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs text-slate-600">
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>
                                40% Advance Secured in Escrow. Remaining 60% (₹{remainingBal.toLocaleString('en-IN')}) payable once artisan marks order as <strong>Delivered</strong>.
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-teal-800 font-bold bg-teal-50 border border-teal-100 px-2 py-0.5 rounded">
                              Milestone 1 Paid
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Progress log */}
                  <div className="text-[11px] text-slate-500 bg-slate-50/80 backdrop-blur-xs p-3 rounded-xl border border-slate-100/80">
                    <span className="font-bold text-slate-800 block mb-1">Tracking Timeline:</span>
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
                          false
                            ? activeProduct.hindiDescription || activeProduct.description
                            : activeProduct.description,
                          false ? 'hi' : 'en'
                        )
                      }
                      className="p-1.5 rounded-lg text-teal-700 bg-teal-50 hover:bg-teal-100 cursor-pointer transition-colors"
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">
                    {false ? activeProduct.hindiName || activeProduct.name : activeProduct.name}
                  </h2>

                  <div className="text-2xl font-extrabold text-teal-800">
                    ₹{activeProduct.price} <span className="text-xs font-normal text-slate-500">/ unit</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {false ? activeProduct.hindiDescription : activeProduct.description}
                  </p>

                  <div className="bg-slate-50/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-200/70 text-xs space-y-1.5 text-slate-800">
                    <div>
                      <strong className="text-slate-900">Materials:</strong>{' '}
                      {Array.isArray(activeProduct.materials) ? activeProduct.materials.join(', ') : activeProduct.materials}
                    </div>
                    <div>
                      <strong className="text-slate-900">Dimensions:</strong> {activeProduct.dimensions}
                    </div>
                    <div>
                      <strong className="text-slate-900">Craft Cycle:</strong> {activeProduct.productionTime}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/90 backdrop-blur-sm border-t border-slate-200/80 p-4 px-6 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setActiveProduct(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer transition-colors"
              >Close</button>

              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const sampleTotal = activeProduct.price;
                  const sampleAdvance = Math.round(sampleTotal * 0.40);
                  const sampleRemaining = sampleTotal - sampleAdvance;
                  return (
                    <RazorpayCheckoutButton
                      amountInRupees={sampleAdvance}
                      name={`Sample (40% Advance): ${activeProduct.name}`}
                      description={`40% Advance for Sample Unit. Remaining ₹${sampleRemaining} due on delivery.`}
                      prefill={{
                        name: buyer.name,
                        email: buyer.email,
                        contact: buyer.phone
                      }}
                      buttonText={`Buy Sample: Pay 40% (₹${sampleAdvance})`}
                      variant="outline"
                      showEscrowBadge={true}
                      onPaymentSuccess={(res) => {
                        confetti({ particleCount: 80, spread: 60 });
                        if (onDirectOrder) {
                          onDirectOrder(activeProduct, buyer, res);
                        }
                        setActiveProduct(null);
                        setActiveTab('my_orders');
                      }}
                    />
                  );
                })()}

                <button
                  onClick={() => {
                    const p = activeProduct;
                    setActiveProduct(null);
                    handleStartNewChat(p.artisanId, p.artisanName, `Hello ${p.artisanName}, I am inquiring about "${p.name}".`, p.name);
                  }}
                  className="px-4 py-2.5 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                  <span>Chat with Artisan</span>
                </button>

                <button
                  onClick={() => {
                    const p = activeProduct;
                    setActiveProduct(null);
                    handleOpenRfq(p);
                  }}
                  className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Bulk RFQ</span>
                </button>
              </div>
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
              <h2 className="text-base font-bold text-slate-900">Buyer Profile Settings</h2>
              <p className="text-xs text-slate-500">Update your organization and contact details</p>
            </div>
            {!isEditingProfile && (
              <button
                onClick={() => {
                  setEditProfileData(buyer);
                  setIsEditingProfile(true);
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
              >Edit Profile</button>
            )}
          </div>

          {isEditingProfile ? (
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-slate-700">
                <div>
                  <label className="block mb-1">Organization Name</label>
                  <input type="text" value={editProfileData.organization || ''} onChange={e => setEditProfileData({ ...editProfileData, organization: e.target.value })} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">Contact Name</label>
                  <input type="text" value={editProfileData.name || ''} onChange={e => setEditProfileData({ ...editProfileData, name: e.target.value })} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1">Email Address</label>
                  <input type="email" value={editProfileData.email || ''} onChange={e => setEditProfileData({ ...editProfileData, email: e.target.value })} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">Phone Number</label>
                  <input type="text" value={editProfileData.phone || ''} onChange={e => setEditProfileData({ ...editProfileData, phone: e.target.value })} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div>
                  <label className="block mb-1">Business Type</label>
                  <input type="text" value={editProfileData.businessType || ''} onChange={e => setEditProfileData({ ...editProfileData, businessType: e.target.value as any })} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
                <div className="sm:col-span-2">
                  <ImageUpload
                    currentImageUrl={editProfileData.profileImage}
                    onImageUploaded={(url) => setEditProfileData({ ...editProfileData, profileImage: url })}
                    label='Upload Profile Image'
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1">Location / Address</label>
                  <input type="text" value={editProfileData.location || ''} onChange={e => setEditProfileData({ ...editProfileData, location: e.target.value })} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-teal-500 outline-hidden" />
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-4">
                <button onClick={() => setIsEditingProfile(false)} className="px-4 py-2 rounded-lg text-slate-600 bg-slate-200 hover:bg-slate-300 font-bold text-xs cursor-pointer">Cancel</button>
                <button
                  onClick={() => {
                    if (onUpdateBuyerProfile && editProfileData) {
                      onUpdateBuyerProfile(editProfileData as BuyerProfile);
                    }
                    setIsEditingProfile(false);
                  }}
                  className="px-4 py-2 rounded-lg text-white bg-teal-600 hover:bg-teal-700 font-bold text-xs cursor-pointer"
                >Save Changes</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <img
                src={buyer?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(buyer?.organization || buyer?.name || 'Buyer')}&background=0D9488&color=fff`}
                alt={buyer?.organization || 'Buyer'}
                className="w-24 h-24 rounded-2xl object-cover border border-slate-200"
              />
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{buyer?.organization || buyer?.name || 'Enterprise Buyer'}</h3>
                  <p className="text-sm text-slate-500">{(buyer?.businessType || 'Wholesaler')} • {(buyer?.location || 'India')}</p>
                </div>
                <div className="text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <p><span className="font-semibold text-slate-700">Contact Person:</span> {buyer?.name || 'Authorized Buyer'}</p>
                  <p><span className="font-semibold text-slate-700">Email:</span> {buyer?.email || 'N/A'}</p>
                  <p><span className="font-semibold text-slate-700">Phone:</span> {buyer?.phone || 'N/A'}</p>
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
                <h3 className="text-base font-bold">Submit Bulk Procurement RFQ</h3>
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
                  <label className="font-semibold text-slate-700 block mb-1">Required Quantity (Units):</label>
                  <input
                    type="number"
                    value={rfqQuantity}
                    onChange={e => setRfqQuantity(Number(e.target.value))}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-bold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Price (₹ / Unit):</label>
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
                  <label className="font-semibold text-slate-700 block mb-1">Required by Date:</label>
                  <input
                    type="date"
                    value={rfqDeliveryDate}
                    onChange={e => setRfqDeliveryDate(e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Destination Delivery City:</label>
                  <input
                    type="text"
                    value={rfqLocation}
                    onChange={e => setRfqLocation(e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-300 rounded-xl p-2.5 font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Custom Requirements & Specifications:</label>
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
              >Cancel</button>

              <button
                onClick={handleSubmitRfq}
                disabled={isSubmittingRfq}
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSubmittingRfq
                    ? false
                      ? 'भेजा जा रहा है...'
                      : 'Sending RFQ...'
                    : false
                      ? 'अनुरोध भेजें'
                      : 'Submit Inquiry to Artisan'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 5: MESSAGES
         ======================================================== */}
      {activeTab === 'messages' && (
        <div ref={messagingContainerRef} className="flex h-[calc(100vh-13rem)] min-h-[580px] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm max-w-[1400px] mx-auto animate-in fade-in duration-300">
          {/* Sidebar */}
          <div className="w-80 border-r border-slate-200 bg-slate-50 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-900 tracking-tight text-base">Messages</h3>
                <button
                  onClick={() => {
                    setSelectedArtisanForNewChat(availableArtisans[0]?.id || '');
                    setNewChatInitialMessage('');
                    setIsNewChatModalOpen(true);
                  }}
                  className="flex items-center gap-1 bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Chat</span>
                </button>
              </div>
              <div className="relative mt-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={conversationSearch}
                  onChange={e => setConversationSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full bg-slate-100 border-none rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-teal-600/20 outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations
                .filter(conv => {
                  if (!conversationSearch.trim()) return true;
                  const q = conversationSearch.toLowerCase();
                  return (
                    conv.participantName.toLowerCase().includes(q) ||
                    (conv.participantOrg || '').toLowerCase().includes(q) ||
                    (conv.lastMessage?.text || '').toLowerCase().includes(q)
                  );
                })
                .map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => { setActiveConversationId(conv.id); setConversations(conversations.map(c => c.id === conv.id ? { ...c, unreadCount: 0 } : c)); }}
                    className={`p-4 border-b border-slate-100 cursor-pointer transition-colors ${activeConversationId === conv.id ? 'bg-white border-l-4 border-l-teal-600' : 'hover:bg-slate-100 border-l-4 border-l-transparent'}`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={conv.participantAvatar} alt={conv.participantName} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <h4 className="font-bold text-sm text-slate-900 truncate">{conv.participantName}</h4>
                          <span className="text-[10px] text-slate-400 shrink-0">{new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="text-[10px] text-teal-700 font-semibold mb-1 truncate">{conv.participantOrg}</div>
                        <div className="flex justify-between items-center gap-2">
                          <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                            {conv.lastMessage?.text || 'No messages yet'}
                          </p>
                          {conv.unreadCount > 0 && (
                            <span className="w-4 h-4 bg-teal-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold shrink-0">{conv.unreadCount}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              {conversations.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs leading-relaxed">
                  No conversations yet.<br />Click <strong>New Chat</strong> above or submit an RFQ to start messaging.
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          {activeConversationId ? (() => {
            const activeConv = conversations.find(c => c.id === activeConversationId);
            const convMessages = messages.filter(m => m.conversationId === activeConversationId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

            return (
              <div className="flex-1 flex flex-col bg-white min-w-0">
                {/* Chat Header */}
                <div className="h-16 border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <img src={activeConv?.participantAvatar} alt={activeConv?.participantName} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h3 className="font-bold text-slate-900">{activeConv?.participantName}</h3>
                      <p className="text-xs text-teal-700 font-semibold">{activeConv?.participantOrg}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600 rounded-full transition-colors"><Search className="w-4 h-4" /></button>
                    <button className="p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600 rounded-full transition-colors"><MoreVertical className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                  <div className="text-center mb-6">
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Today</span>
                  </div>

                  {convMessages.map(msg => {
                    const isMe = msg.senderId === buyer.id;
                    const relatedInquiry = msg.inquiryId ? buyerInquiries.find(i => i.id === msg.inquiryId) : null;

                    return (
                      <div key={msg.id} className="flex flex-col">
                        {relatedInquiry && (
                          <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4 my-2 mx-auto max-w-md shadow-sm w-full">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h4 className="font-bold text-teal-900 text-sm">RFQ Submitted: {relatedInquiry.productName}</h4>
                                <p className="text-xs text-teal-700 mt-0.5">Quantity: {relatedInquiry.quantity} Units • Target: ₹{relatedInquiry.targetPrice}/unit</p>
                              </div>
                              <div className="bg-teal-100 text-teal-800 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                                {relatedInquiry.status === 'pending' ? 'Pending Quote' : 'Quote Received'}
                              </div>
                            </div>

                            {(relatedInquiry.status === 'quoted' || relatedInquiry.status === 'quotation_sent') && (
                              <div className="bg-white p-4 rounded-xl mt-3 border border-teal-200 shadow-sm">
                                <h5 className="text-xs font-bold text-slate-900 mb-2 border-b border-slate-100 pb-2">Artisan's Quotation</h5>
                                <div className="flex justify-between items-center mb-3">
                                  <div className="flex flex-col">
                                    <span className="text-sm font-bold text-teal-900">₹{relatedInquiry.quotation?.unitPrice || '0'} / unit</span>
                                    <span className="text-xs text-slate-500 font-semibold">Total: ₹{(relatedInquiry.quantity * (relatedInquiry.quotation?.unitPrice || 0)).toLocaleString('en-IN')}</span>
                                  </div>
                                  <span className="text-xs text-slate-500 flex items-center gap-1"><Truck className="w-3 h-3" /> Delivery in 14 days</span>
                                </div>

                                {(() => {
                                  const chatTotal = relatedInquiry.quantity * (relatedInquiry.quotation?.unitPrice || 0);
                                  const chatAdvance = Math.round(chatTotal * 0.40);
                                  const chatRemaining = chatTotal - chatAdvance;
                                  return (
                                    <div className="space-y-2">
                                      <div className="bg-teal-50 p-2 rounded-lg text-[11px] flex justify-between items-center text-teal-900 font-medium">
                                        <span>40% Advance: <strong>₹{chatAdvance.toLocaleString('en-IN')}</strong></span>
                                        <span className="text-slate-500">60% on Delivery: <strong>₹{chatRemaining.toLocaleString('en-IN')}</strong></span>
                                      </div>
                                      <RazorpayCheckoutButton
                                        amountInRupees={chatAdvance}
                                        name="KarigarAI 40% Advance Escrow"
                                        description={`40% Advance for ${relatedInquiry.productName} (60% on delivery)`}
                                        prefill={{
                                          name: buyer.name,
                                          email: buyer.email,
                                          contact: buyer.phone
                                        }}
                                        buttonText={`Pay 40% Advance (₹${chatAdvance.toLocaleString('en-IN')}) via Razorpay`}
                                        className="w-full"
                                        showEscrowBadge={true}
                                        onPaymentSuccess={(res) => {
                                          confetti({ particleCount: 80, spread: 60 });
                                          onAcceptQuotationAndOrder(relatedInquiry, res);
                                          setActiveTab('my_orders');
                                        }}
                                      />
                                      <button
                                        onClick={() => onAcceptQuotationAndOrder(relatedInquiry)}
                                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer text-center"
                                      >
                                        Accept without Online Pay
                                      </button>
                                    </div>
                                  );
                                })()}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Only show standard bubble if not an inquiry card, or if it is distinct custom chat text */}
                        {(!relatedInquiry || (msg.text && !msg.text.startsWith('Bulk inquiry for') && !msg.text.startsWith('Bulk order request for') && !msg.text.startsWith('We require authenticated'))) && (
                          <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${isMe ? 'bg-teal-600 text-white rounded-br-sm shadow-sm' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'}`}>
                              <p className="text-sm leading-relaxed">{msg.text}</p>
                              <div className={`text-[9px] mt-1 text-right ${isMe ? 'text-teal-100' : 'text-slate-400'}`}>
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Input */}
                <div className="p-4 border-t border-slate-200 bg-white shrink-0">
                  <div className="flex items-end gap-3">
                    <button
                      onClick={() => {
                        setSelectedArtisanForNewChat(availableArtisans[0]?.id || '');
                        setNewChatInitialMessage('');
                        setIsNewChatModalOpen(true);
                      }}
                      className="p-2.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-colors shrink-0 cursor-pointer"
                      title="Start another conversation"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-600/20 focus-within:border-teal-400 transition-all">
                      <textarea
                        value={newMessageText}
                        onChange={(e) => setNewMessageText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                        placeholder="Type a message to the artisan..."
                        className="w-full max-h-32 min-h-[44px] bg-transparent border-none p-3 text-sm focus:outline-none resize-none"
                        rows={1}
                      />
                    </div>
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessageText.trim()}
                      className="p-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors shrink-0 shadow-sm cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })() : (
            <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center text-teal-600 mb-3 border border-teal-100">
                <MessageSquare className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Direct Artisan Messaging</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Select an inquiry conversation from the sidebar, or start a new direct discussion with an artisan.
              </p>
              <button
                onClick={() => {
                  setSelectedArtisanForNewChat(availableArtisans[0]?.id || '');
                  setNewChatInitialMessage('');
                  setIsNewChatModalOpen(true);
                }}
                className="mt-4 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Start New Chat</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          NEW DIRECT CHAT MODAL
         ======================================================== */}
      {isNewChatModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200/80 overflow-hidden space-y-4">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold">Start New Artisan Conversation</h3>
                <p className="text-xs text-teal-300">Direct B2B connection with verified master artisans</p>
              </div>
              <button
                onClick={() => setIsNewChatModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Select Artisan Partner:</label>
                <select
                  value={selectedArtisanForNewChat}
                  onChange={e => setSelectedArtisanForNewChat(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                >
                  <option value="" disabled>Choose an artisan...</option>
                  {availableArtisans.map(art => (
                    <option key={art.id} value={art.id}>
                      {art.name} ({art.location} • {art.craft})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Initial Message:</label>
                <textarea
                  value={newChatInitialMessage}
                  onChange={e => setNewChatInitialMessage(e.target.value)}
                  rows={4}
                  placeholder="Ask about customization, bulk pricing, material authenticity, or production capacity..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-hidden resize-none"
                />
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
              <button
                onClick={() => setIsNewChatModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  const targetArtisan = availableArtisans.find(a => a.id === selectedArtisanForNewChat) || availableArtisans[0];
                  if (targetArtisan) {
                    handleStartNewChat(targetArtisan.id, targetArtisan.name, newChatInitialMessage);
                  }
                }}
                disabled={!selectedArtisanForNewChat && availableArtisans.length === 0}
                className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Start Conversation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          RAZORPAY STANDARD CHECKOUT SANDBOX MODAL
         ======================================================== */}
      {isRazorpayDemoOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200/80 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 to-teal-950 text-white p-6 relative">
              <button
                onClick={() => setIsRazorpayDemoOpen(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-1">
                <span className="bg-teal-500/20 text-teal-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-teal-500/30">
                  Standard Web Checkout
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Test Mode Active
                </span>
              </div>

              <h3 className="text-xl font-bold tracking-tight">Razorpay Payment Gateway</h3>
              <p className="text-xs text-slate-300 mt-1">
                Initiate order creation, load the official payment modal, and verify HMAC-SHA256 signatures in real-time.
              </p>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              {/* Payment Success State */}
              {demoPaymentSuccess ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3 animate-in fade-in">
                  <div className="flex items-center gap-2.5 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <span className="text-base">Payment Verified Successfully!</span>
                  </div>
                  <p className="text-xs text-emerald-700">
                    The backend signature check completed with 100% cryptographic match. Escrow funds recorded.
                  </p>
                  <div className="bg-white/90 rounded-xl p-3 text-[11px] font-mono space-y-1 border border-emerald-100 text-slate-700">
                    <div><strong className="text-slate-900">Payment ID:</strong> {demoPaymentSuccess.payment_id}</div>
                    <div><strong className="text-slate-900">Order ID:</strong> {demoPaymentSuccess.order_id}</div>
                    <div className="truncate"><strong className="text-slate-900">Signature:</strong> {demoPaymentSuccess.signature}</div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setDemoPaymentSuccess(null)}
                      className="text-xs font-bold text-teal-700 hover:text-teal-900 px-3 py-1.5 rounded-lg bg-emerald-100/60 hover:bg-emerald-100 transition-colors cursor-pointer"
                    >
                      Make Another Test Payment
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Amount Configuration */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Select or Enter Test Amount (₹ INR)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                      <input
                        type="number"
                        min="1"
                        value={demoAmount}
                        onChange={(e) => setDemoAmount(Math.max(1, Number(e.target.value) || 0))}
                        className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden transition-all"
                      />
                    </div>

                    {/* Quick amount presets */}
                    <div className="flex items-center gap-2 mt-2">
                      {[10, 100, 500, 2500, 15000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDemoAmount(preset)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${demoAmount === preset
                              ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                            }`}
                        >
                          ₹{preset.toLocaleString('en-IN')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Customer Prefill Summary */}
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 text-xs space-y-1.5 text-slate-600">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      <span>Prefill Information</span>
                      <span className="text-teal-700">Auto-filled</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Buyer Name:</span>
                      <span className="font-semibold text-slate-800">{buyer.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Enterprise:</span>
                      <span className="font-semibold text-slate-800">{buyer.organization}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Phone:</span>
                      <span className="font-semibold text-slate-800">{buyer.phone}</span>
                    </div>
                  </div>

                  {/* Checkout Action */}
                  <div className="pt-2">
                    <RazorpayCheckoutButton
                      amountInRupees={demoAmount}
                      name="KarigarAI Artisan Escrow"
                      description="Standard Checkout Verification Test"
                      prefill={{
                        name: buyer.name,
                        email: buyer.email,
                        contact: buyer.phone
                      }}
                      className="w-full py-3 text-sm"
                      buttonText={`Launch Razorpay Modal (₹${demoAmount.toLocaleString('en-IN')})`}
                      showEscrowBadge={true}
                      onPaymentSuccess={(res) => {
                        confetti({ particleCount: 100, spread: 70 });
                        setDemoPaymentSuccess(res);
                      }}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-100 p-4 px-6 flex items-center justify-between text-xs text-slate-500">
              <span>Test Key: <code className="text-teal-700 font-mono">rzp_test_TXY4mJF3Up1dfn</code></span>
              <button
                onClick={() => setIsRazorpayDemoOpen(false)}
                className="font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
