import React, { useState, useEffect, useMemo, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { AIPhotoEnhancerModal } from '../components/AIPhotoEnhancerModal';
import { SendQuotationModal } from '../components/SendQuotationModal';
import { Product, Inquiry, Order, OrderStatus, ArtisanProfile, ChatMessage, ChatConversation } from '../types';
import { ArtisanProfileModal } from '../components/ArtisanProfileModal';
import { GoogleTranslate } from '../components/GoogleTranslate';
import {
  Sparkles,
  Package,
  ShoppingBag,
  ShoppingCart,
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
  Loader2,
  X,
  CreditCard,
  MapPin,
  Award,
  Search,
  Bell,
  Home,
  List,
  Store,
  MessageSquare,
  GraduationCap,
  BarChart2,
  ChevronRight,
  Headphones,
  ExternalLink,
  MoreVertical,
  PlayCircle,
  Filter
} from 'lucide-react';
import { speakText } from '../utils/speech';
import { API_BASE_URL } from '../config';

interface ArtisanDashboardProps {
  artisan: ArtisanProfile;
  products: Product[];
  inquiries: Inquiry[];
  orders: Order[];
  onOpenStudio: () => void;
  onUpdateProduct: (product: Product) => void;
  onSendQuotation: (inquiryId: string, quote: any) => void;
  onUpdateOrderStatus: (orderId: string, status: any, note: string) => void;
  onUpdateInquiryStatus?: (inquiryId: string, status: any) => void;
  onUpdateArtisanProfile?: (profile: ArtisanProfile) => void;
}

export const ArtisanDashboard: React.FC<ArtisanDashboardProps> = ({
  artisan,
  products,
  inquiries,
  orders,
  onOpenStudio,
  onUpdateProduct,
  onSendQuotation,
  onUpdateOrderStatus,
  onUpdateInquiryStatus,
  onUpdateArtisanProfile
}) => {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'products' | 'orders' | 'messages' | 'marketplace' | 'reports'>('dashboard');
  const [isPhotoEnhancerOpen, setIsPhotoEnhancerOpen] = useState(false);
  const [quotingInquiryId, setQuotingInquiryId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>('conv1');
  const [newMessageText, setNewMessageText] = useState('');

  // Dashboard Quick Shipping Calculator
  const [calcPickupPincode, setCalcPickupPincode] = useState('');
  const [calcDeliveryPincode, setCalcDeliveryPincode] = useState('');
  const [calcWeight, setCalcWeight] = useState<number>(1);
  const [calcShippingCost, setCalcShippingCost] = useState<number>(0);
  const [calcIsCalculating, setCalcIsCalculating] = useState(false);
  const [calcShippingError, setCalcShippingError] = useState('');

  const handleDashboardCalculateShipping = async () => {
    if (!calcPickupPincode || !calcDeliveryPincode || !calcWeight) {
      setCalcShippingError('Please fill all fields');
      return;
    }
    setCalcIsCalculating(true);
    setCalcShippingError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/shipping/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickup_postcode: calcPickupPincode,
          delivery_postcode: calcDeliveryPincode,
          weight: calcWeight
        })
      });
      const data = await response.json();
      if (data.success) {
        setCalcShippingCost(data.rate);
      } else {
        setCalcShippingError(data.error || 'Failed');
      }
    } catch (err) {
      setCalcShippingError('Network error');
    } finally {
      setCalcIsCalculating(false);
    }
  };
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const messagingContainerRef = React.useRef<HTMLDivElement>(null);

  const rawInquiries = inquiries?.filter(i => i.artisanId === artisan.id || i.artisanName === artisan.name) || [];

  useEffect(() => {
    if (activeView === 'messages' && messagingContainerRef.current) {
      setTimeout(() => {
        if (messagingContainerRef.current) {
          const y = messagingContainerRef.current.getBoundingClientRect().top + window.scrollY - 100;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [activeView]);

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
    socketRef.current.emit('join', artisan.id);

    socketRef.current.on('chat_message', (msg: ChatMessage) => {
      setMessages(prev => {
        // Prevent duplicate if we just sent it
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      setConversations(prev => prev.map(c => 
        c.id === msg.conversationId ? { ...c, lastMessage: msg, updatedAt: msg.timestamp, unreadCount: c.unreadCount + (msg.senderId !== artisan.id ? 1 : 0) } : c
      ));
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [artisan.id]);

  useEffect(() => {
    // Basic mock conversations that exist independently of RFQs
    const baseConversations: ChatConversation[] = [];

    const fetchMessages = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/messages?userId=${artisan.id}`);
        const data = await response.json();
        
        let dbMessages: ChatMessage[] = [];
        if (data.success) {
          dbMessages = data.messages;
        }

        const groupedConvs = new Map<string, ChatConversation>();
        const allMessages: ChatMessage[] = [...dbMessages];
        
        // add base conversations
        baseConversations.forEach(c => groupedConvs.set(c.id, c));

        rawInquiries.forEach(i => {
          // Exactly ONE conversation per buyer (person)
          const bId = i.buyerId || 'buyer_unk';
          const convId = `conv-${bId}-${artisan.id}`;
          let conv = groupedConvs.get(convId);
          
          const msgTimestamp = i.createdAt || new Date().toISOString();
          const isUnread = i.status === 'pending';
          
          const cleanText = i.message?.trim() || `Bulk inquiry for ${i.productName}. Quantity: ${i.quantity} units, Target: ₹${i.targetPrice}/unit.`;
          
          const newMsg: ChatMessage = {
            id: `msg-${i.id}`,
            conversationId: convId,
            senderId: bId,
            senderRole: 'buyer' as const,
            text: cleanText,
            timestamp: msgTimestamp,
            isRead: !isUnread,
            inquiryId: i.id
          };
          
          allMessages.push(newMsg);
          
          if (!conv) {
            conv = {
              id: convId,
              participantId: bId,
              participantName: i.buyerName || 'Procurement Buyer',
              participantRole: 'buyer' as const,
              participantAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(i.buyerName || 'Buyer')}&background=0D9488&color=fff`,
              participantOrg: i.buyerOrg || 'Enterprise Procurement Buyer',
              unreadCount: isUnread ? 1 : 0,
              updatedAt: msgTimestamp,
              lastMessage: newMsg
            };
            groupedConvs.set(convId, conv);
          } else {
            if (isUnread) conv.unreadCount += 1;
            if (new Date(msgTimestamp) > new Date(conv.updatedAt)) {
              conv.updatedAt = msgTimestamp;
              conv.lastMessage = newMsg;
            }
          }
        });

        // Add standalone or direct DB messages to the buyer's conversation
        dbMessages.forEach(msg => {
          let bId = '';
          if (msg.senderRole === 'buyer') {
            bId = msg.senderId;
          } else {
            const clean = msg.conversationId.replace(/^conv-/, '');
            const parts = clean.split('-');
            const other = parts.find(p => p !== artisan.id && p !== 'direct' && !p.startsWith('inq') && p.length > 5);
            bId = other || parts[0] || 'buyer_unk';
          }
          const convId = `conv-${bId}-${artisan.id}`;
          msg.conversationId = convId;

          let conv = groupedConvs.get(convId);
          if (!conv) {
            conv = {
              id: convId,
              participantId: bId,
              participantName: 'Procurement Buyer',
              participantRole: 'buyer',
              participantAvatar: `https://ui-avatars.com/api/?name=Buyer&background=0D9488&color=fff`,
              participantOrg: 'Direct Buyer Discussion',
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

        const sortedConvs = Array.from(groupedConvs.values()).sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        setConversations(sortedConvs);
        setMessages(allMessages.sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));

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
  }, [inquiries, artisan.id]);

  const handleSendMessage = () => {
    if (!newMessageText.trim() || !activeConversationId) return;
    
    const activeConv = conversations.find(c => c.id === activeConversationId);
    if (!activeConv) return;
    
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: activeConversationId,
      senderId: artisan.id,
      senderRole: 'artisan',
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
    }).catch(e => console.warn('Failed to persist message:', e));
    
    setMessages([...messages, newMsg]);
    setNewMessageText('');
    
    setConversations(conversations.map(c => 
      c.id === activeConversationId ? { ...c, lastMessage: newMsg, updatedAt: new Date().toISOString() } : c
    ));
  };
  
  const artisanProducts = products?.filter(p => p.artisanId === artisan.id || p.artisanName === artisan.name) || [];
  
  const artisanActualOrders = orders?.filter(o => o.artisanId === artisan.id || o.artisanName === artisan.name) || [];
  const artisanOrders = [...artisanActualOrders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  const totalEarnings = artisanActualOrders.reduce((sum, o) => sum + o.totalAmount, 0) + (artisan.totalSalesValue || 0);

  const getGraphData = () => {
    const months: string[] = [];
    const salesData: number[] = [0, 0, 0, 0, 0, 0];
    
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push(d.toLocaleString('default', { month: 'short' }));
    }
    
    artisanActualOrders.forEach(order => {
      const orderDate = new Date(order.createdAt);
      const diffMonths = (today.getFullYear() - orderDate.getFullYear()) * 12 + (today.getMonth() - orderDate.getMonth());
      if (diffMonths >= 0 && diffMonths < 6) {
        const index = 5 - diffMonths;
        salesData[index] += order.totalAmount;
      }
    });
    
    const maxSale = Math.max(...salesData, 10000); 
    const gridMax = Math.ceil(maxSale / 5000) * 5000;
    
    const points = salesData.map((val, idx) => ({
      x: idx * 80,
      y: 120 - (val / gridMax) * 100
    }));

    const pathD = `M${points.map(p => `${p.x},${p.y}`).join(' L')}`;

    return { months, gridMax, points, pathD };
  };

  const graphData = getGraphData();


  const NavItem = ({ icon, label, active = false, badge = "", badgeColor = "bg-green-600", onClick }: any) => (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${active ? 'bg-green-50 text-green-800' : 'text-slate-600 hover:bg-slate-50'}`}>
      <div className="flex items-center gap-3">
        {React.cloneElement(icon, { className: `w-4 h-4 ${active ? 'text-green-700' : 'text-slate-400'}` })}
        <span>{label}</span>
      </div>
      {badge && (
        <span className={`${badgeColor} text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md`}>{badge}</span>
      )}
    </button>
  );

  return (
    <div className="h-screen w-full bg-[#FCFDFD] flex flex-col font-sans text-slate-800 overflow-hidden">
      {/* Top Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0 z-20">
        <div className="flex items-center w-64 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-green-700 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              K
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-slate-900 text-[15px]">KarigarAI</div>
              <div className="text-[10px] text-slate-500 font-medium">Empowering Artisans Digitally</div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex justify-center max-w-2xl px-4">
          <div className="relative w-full max-w-md hidden md:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="text" placeholder="Search products, orders, buyers..." className="w-full bg-slate-50 border border-slate-200 rounded-full py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-green-600/20 focus:border-green-600/40 transition-all placeholder:text-slate-400" />
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <GoogleTranslate />
          <button className="relative p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors cursor-pointer">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
          </button>
          
          <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-1.5 rounded-xl transition-colors" onClick={() => setIsProfileModalOpen(true)} title="Edit Profile">
            <img src={artisan.profileImage || 'https://via.placeholder.com/150'} alt="Profile" className="w-9 h-9 rounded-full object-cover border border-slate-200" />
            <div className="leading-tight hidden sm:block">
              <div className="text-sm font-bold text-slate-900">{artisan.name}</div>
              <div className="text-[11px] text-slate-500 font-medium">Artisan • {artisan.location}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden bg-[#FCFDFD]">
        
        {/* Left Sidebar */}
        <aside className="w-64 border-r border-slate-200 flex flex-col justify-between shrink-0 overflow-y-auto hidden xl:flex bg-white z-10">
          <div className="p-4 space-y-1">
            <NavItem icon={<Home />} label="Dashboard" active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} />
            <NavItem icon={<Package />} label="Products" active={activeView === 'products'} onClick={() => setActiveView('products')} />
            <NavItem icon={<Sparkles />} label="AI Studio" badge="New" badgeColor="bg-blue-500" onClick={onOpenStudio} />
            <NavItem icon={<List />} label="Cataloger" />
            <NavItem icon={<DollarSign />} label="Pricing Assistant" />
            <NavItem icon={<ShoppingCart />} label="Orders" active={activeView === 'orders'} onClick={() => setActiveView('orders')} />
            <NavItem icon={<Store />} label="Marketplace" active={activeView === 'marketplace'} onClick={() => setActiveView('marketplace')} />
            <NavItem icon={<MessageSquare />} label="Messages" badge={conversations.reduce((acc, c) => acc + c.unreadCount, 0).toString() || ""} active={activeView === 'messages'} onClick={() => setActiveView('messages')} />
            <NavItem icon={<GraduationCap />} label="Learn & Grow" />
            <NavItem icon={<BarChart2 />} label="Reports" active={activeView === 'reports'} onClick={() => setActiveView('reports')} />
          </div>

          <div className="p-4 space-y-4">
            {/* Promo Box */}
            <div className="bg-green-50 border border-green-100 rounded-2xl p-4">
              <h4 className="font-bold text-green-900 text-sm mb-1">Go Digital, Grow Big!</h4>
              <p className="text-xs text-green-800/80 mb-3 leading-relaxed">List your products on Government e-Marketplaces and reach thousands of buyers.</p>
              <button className="w-full bg-green-700 hover:bg-green-800 text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm">
                Explore Marketplaces <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
            
            {/* Help Box */}
            <div className="px-1 mb-2">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-xs">Need Help?</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 mb-1.5 leading-snug">Watch tutorial videos or contact our support team.</p>
                  <a href="#" className="text-xs font-semibold text-green-700 hover:text-green-800 flex items-center gap-1">Visit Help Center <ChevronRight className="w-3 h-3" /></a>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Content Scrollable Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeView === 'products' ? (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-7xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Product Catalog</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">Manage and review all your listed products.</p>
                </div>
                <button onClick={onOpenStudio} className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm shadow-green-700/20 transition-all cursor-pointer flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Add New Product
                </button>
              </div>
              
              {artisanProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {artisanProducts.map(product => (
                    <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow relative flex flex-col h-[280px] group cursor-pointer">
                      <div className="h-40 w-full overflow-hidden bg-slate-100 shrink-0 relative">
                        <img src={product.enhancedImage || product.originalImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                          Active
                        </div>
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <h4 className="font-bold text-slate-900 text-sm mb-1 line-clamp-1">{product.name}</h4>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="font-extrabold text-slate-900">₹{product.price}</span>
                        </div>
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> 25 views</span>
                          <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" /> {product.stock} in stock</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-2xl border-dashed">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <Package className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">No products found</h3>
                  <p className="text-sm text-slate-500 mb-6">You haven't listed any products yet.</p>
                  <button onClick={onOpenStudio} className="bg-green-700 hover:bg-green-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer">
                    Start Listing Now
                  </button>
                </div>
              )}
            </div>
          ) : activeView === 'dashboard' ? (
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
              
              {/* Center Main Column */}
              <div className="flex-1 space-y-8 min-w-0">
                
                {/* Welcome Banner */}
                <div className="bg-[#FFF4ED] rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-orange-100">
                  <div className="relative z-10 w-full lg:w-2/3">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1 flex items-center gap-2 tracking-tight">
                      Namaste, {artisan.name.split(' ')[0]}! <span className="text-2xl sm:text-3xl animate-wave">👋</span>
                    </h2>
                    <p className="text-slate-600 mb-8 text-sm font-medium">Let's grow your business digitally.</p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/60 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                            <Package className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-slate-500">Total Products</span>
                        </div>
                        <div className="text-2xl font-black text-slate-900 mb-0.5">{artisanProducts.length}</div>
                        <div className="text-[10px] font-semibold text-slate-400">Active Listings</div>
                      </div>

                      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/60 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                            <ShoppingCart className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-slate-500">Total Orders</span>
                        </div>
                        <div className="text-2xl font-black text-slate-900 mb-0.5">{artisanOrders.length}</div>
                        <div className="text-[10px] font-semibold text-slate-400">All Time</div>
                      </div>

                      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/60 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                            <span className="text-base font-bold leading-none">₹</span>
                          </div>
                          <span className="text-xs font-semibold text-slate-500">Total Earnings</span>
                        </div>
                        <div className="text-2xl font-black text-slate-900 mb-0.5">₹ {totalEarnings.toLocaleString('en-IN')}</div>
                        <div className="text-[10px] font-semibold text-slate-400">All Time</div>
                      </div>
                    </div>
                  </div>

                  {/* Decorative Background Image overlapping right side */}
                  <div className="absolute right-0 top-0 bottom-0 w-1/3 lg:w-[45%] pointer-events-none hidden md:block">
                    <img
                      src="https://images.unsplash.com/photo-1627918451368-a400f9f38f15?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                      alt="Artisan Banner"
                      className="w-full h-full object-cover object-right-top rounded-r-3xl"
                      style={{ maskImage: 'linear-gradient(to right, transparent, black 40%)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 40%)' }}
                    />
                  </div>
                </div>

                {/* My Products Section */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">My Products</h3>
                    <button onClick={() => setActiveView('products')} className="text-sm font-bold text-green-700 hover:text-green-800 transition-colors cursor-pointer">
                      View All
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {/* Map up to 3 products */}
                    {artisanProducts.slice(0, 3).map(product => (
                      <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group cursor-pointer flex flex-col h-[220px]">
                        <div className="h-32 w-full overflow-hidden bg-slate-100 relative shrink-0">
                          <img src={product.enhancedImage || product.originalImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className="p-3 flex flex-col flex-1">
                          <h4 className="font-semibold text-slate-900 text-[13px] mb-1 line-clamp-1">{product.name}</h4>
                          <div className="flex items-center justify-between mt-auto">
                            <span className="font-extrabold text-slate-900 text-sm">₹{product.price}</span>
                            <span className="bg-green-50 text-green-700 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">Active</span>
                          </div>
                          <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500 font-medium">
                            <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" /> 25</span>
                            <span className="flex items-center gap-0.5"><Package className="w-3 h-3" /> 5</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {/* Add New Product Card */}
                    <div onClick={onOpenStudio} className="bg-white rounded-2xl border-2 border-dashed border-slate-200 hover:border-green-400 hover:bg-green-50/30 transition-all cursor-pointer flex flex-col items-center justify-center h-[220px] text-center p-4">
                      <div className="w-10 h-10 bg-green-700 text-white rounded-full flex items-center justify-center mb-3 shadow-md shadow-green-700/20">
                        <Plus className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-green-800 text-sm">Add New<br/>Product</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Sales Overview & Recent Orders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Sales Overview */}
                  <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-slate-900 tracking-tight">Sales Overview</h3>
                      <select className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 outline-none cursor-pointer">
                        <option>This 6 Months</option>
                        <option>This Year</option>
                      </select>
                    </div>
                    
                    <div className="flex-1 relative min-h-[160px] flex items-end">
                       {/* Mock Chart Area */}
                       <div className="w-full h-full relative">
                         {/* Grid Lines */}
                         <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                           {[...Array(5)].map((_, i) => (
                             <div key={i} className="w-full h-px bg-slate-100 flex items-center">
                               <span className="text-[9px] text-slate-400 -translate-x-6 absolute">
                                 {((graphData.gridMax * (4 - i)) / 4 >= 1000) 
                                   ? (((graphData.gridMax * (4 - i)) / 4) / 1000).toFixed(1).replace('.0', '') + 'K'
                                   : ((graphData.gridMax * (4 - i)) / 4)}
                               </span>
                             </div>
                           ))}
                         </div>
                         {/* SVG Line */}
                         <svg viewBox="0 0 400 120" className="w-full h-full absolute bottom-0 left-0 drop-shadow-md overflow-visible" preserveAspectRatio="none">
                           <path d={graphData.pathD} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                           {graphData.points.map((p, i) => (
                             <circle key={i} cx={p.x} cy={p.y} r="4" fill="#16a34a" />
                           ))}
                         </svg>
                         {/* X-axis labels */}
                         <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-[10px] font-semibold text-slate-400 px-1">
                           {graphData.months.map(m => <span key={m}>{m}</span>)}
                         </div>
                       </div>
                    </div>
                  </div>

                  {/* Sales Metrics Cards */}
                  <div className="flex flex-col gap-4">
                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60">
                      <span className="text-xs font-semibold text-slate-500 mb-1 block">Total Sales</span>
                      <div className="text-2xl font-black text-slate-900 mb-1 flex items-center gap-2">
                        ₹ {totalEarnings.toLocaleString('en-IN')} 
                        <span className="text-[10px] font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded flex items-center">↑ 28%</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">vs last 6 months</span>
                    </div>
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm">
                      <span className="text-xs font-semibold text-slate-500 mb-1 block">Total Orders</span>
                      <div className="text-2xl font-black text-slate-900 mb-1 flex items-center gap-2">
                        {artisanOrders.length}
                        <span className="text-[10px] font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded flex items-center">↑ 18%</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">vs last 6 months</span>
                    </div>
                  </div>
                </div>

                {/* Shipping Rate Calculator */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Truck className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">Shiprocket Quick Calculator</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Pickup PIN</label>
                      <input type="text" value={calcPickupPincode} onChange={e => setCalcPickupPincode(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="110020" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Delivery PIN</label>
                      <input type="text" value={calcDeliveryPincode} onChange={e => setCalcDeliveryPincode(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="400001" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Weight (kg)</label>
                      <input type="number" step="0.1" value={calcWeight} onChange={e => setCalcWeight(Number(e.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>
                    <div>
                      <button 
                        onClick={handleDashboardCalculateShipping}
                        disabled={calcIsCalculating}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 h-[42px] cursor-pointer"
                      >
                        {calcIsCalculating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Get Live Rate'}
                      </button>
                    </div>
                  </div>
                  {calcShippingCost > 0 && (
                    <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-indigo-900">Estimated Shipping Rate</span>
                        <span className="text-xs font-medium text-indigo-700 mt-1">Found lowest rate among available Shiprocket couriers</span>
                      </div>
                      <span className="text-2xl font-black text-indigo-700">₹{calcShippingCost}</span>
                    </div>
                  )}
                  {calcShippingError && <p className="text-sm text-red-500 mt-3 font-medium">{calcShippingError}</p>}
                </div>

                {/* Recent Orders Table */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">Recent Orders</h3>
                    <button className="text-sm font-bold text-green-700 hover:text-green-800 transition-colors cursor-pointer">
                      View All Orders
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-slate-50/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-4">Order ID</th>
                          <th className="px-6 py-4">Product</th>
                          <th className="px-6 py-4">Buyer</th>
                          <th className="px-6 py-4">Amount</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {artisanOrders.length > 0 ? (
                          artisanOrders.slice(0, 5).map(order => (
                            <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-4 font-bold text-slate-900">{order.orderNumber}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  {order.items && order.items.length > 0 ? (
                                    <>
                                      <img src={order.items[0].productImage || "https://images.unsplash.com/photo-1610701596007-11502861dcfa?ixlib=rb-4.0.3"} alt={order.items[0].productName} className="w-8 h-8 rounded-lg object-cover" />
                                      <span className="font-semibold text-slate-800">{order.items[0].productName}</span>
                                    </>
                                  ) : (
                                    <span className="font-semibold text-slate-800">Custom Order</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-slate-600 font-medium">{order.buyerOrg || order.buyerName}</td>
                              <td className="px-6 py-4 font-bold text-slate-900">₹ {order.totalAmount.toLocaleString('en-IN')}</td>
                              <td className="px-6 py-4">
                                <span className="bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-md border border-green-200/50">{order.status}</span>
                              </td>
                              <td className="px-6 py-4 text-slate-500 text-xs font-medium">{new Date(order.createdAt).toLocaleDateString()}</td>
                              <td className="px-6 py-4 text-right">
                                {order.status === 'Quote Request' || order.status === 'Quote Sent' ? (
                                  <button 
                                    onClick={() => setQuotingInquiryId(order.id)}
                                    className="text-green-600 hover:text-green-800 text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Send Quote
                                  </button>
                                ) : (
                                  <button className="text-slate-400 hover:text-slate-600"><MoreVertical className="w-4 h-4" /></button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={7} className="px-6 py-8 text-center text-slate-500 font-medium">No recent orders found.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* Right Sidebar Column */}
              <div className="w-full lg:w-80 shrink-0 space-y-6">
                
                {/* AI Tools Quick Access */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
                  <h3 className="text-base font-bold text-slate-900 tracking-tight mb-4">AI Tools Quick Access</h3>
                  <div className="space-y-3">
                    <div onClick={() => setIsPhotoEnhancerOpen(true)} className="group border border-slate-100 rounded-2xl p-3 flex items-center justify-between hover:border-blue-200 hover:shadow-sm cursor-pointer transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">AI Photo Studio</div>
                          <div className="text-[10px] text-slate-500 font-medium">Enhance product photos</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                    </div>

                    <div onClick={() => speakText("Voice description feature active.")} className="group border border-slate-100 rounded-2xl p-3 flex items-center justify-between hover:border-purple-200 hover:shadow-sm cursor-pointer transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                          <Volume2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">Voice Description</div>
                          <div className="text-[10px] text-slate-500 font-medium">Describe in your language</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-purple-500" />
                    </div>

                    <div className="group border border-slate-100 rounded-2xl p-3 flex items-center justify-between hover:border-orange-200 hover:shadow-sm cursor-pointer transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
                          <DollarSign className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">Pricing Assistant</div>
                          <div className="text-[10px] text-slate-500 font-medium">Get the best price suggestion</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-orange-500" />
                    </div>
                  </div>
                </div>

                {/* Announcements */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">Announcements</h3>
                    <button className="text-xs font-bold text-green-700 hover:text-green-800">View All</button>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 relative pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="mt-1 w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <Award className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-800 mb-1 leading-snug">Shilp Samagam 2025 registration is open!</p>
                        <a href="#" className="text-[10px] font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5">Register Now →</a>
                      </div>
                      <span className="text-[9px] text-slate-400 absolute right-0 top-0">20 May 2025</span>
                    </div>

                    <div className="flex items-start gap-3 relative pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="mt-1 w-6 h-6 rounded-full bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                        <Store className="w-3 h-3" />
                      </div>
                      <div className="pr-12">
                        <p className="text-[11px] font-semibold text-slate-800 mb-1 leading-snug">New buyers from Delhi are looking for handmade products.</p>
                        <a href="#" className="text-[10px] font-bold text-green-600 hover:underline inline-flex items-center gap-0.5">Learn More →</a>
                      </div>
                      <span className="text-[9px] text-slate-400 absolute right-0 top-0">18 May 2025</span>
                    </div>

                    <div className="flex items-start gap-3 relative last:pb-0">
                      <div className="mt-1 w-6 h-6 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
                        <Award className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-800 mb-1 leading-snug">ODOP buyers meet on 25 May</p>
                        <a href="#" className="text-[10px] font-bold text-orange-600 hover:underline inline-flex items-center gap-0.5">Join Now →</a>
                      </div>
                      <span className="text-[9px] text-slate-400 absolute right-0 top-0">15 May 2025</span>
                    </div>
                  </div>
                </div>

                {/* Business Tip */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl font-bold text-green-600">“</span>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">Business Tip</h3>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <p className="text-[11px] text-slate-600 font-medium leading-relaxed mb-2">High quality photos can increase your product sales by up to 40%!</p>
                      <button onClick={onOpenStudio} className="text-[10px] font-bold text-green-700 hover:text-green-800 inline-flex items-center gap-1 cursor-pointer">Learn More <ChevronRight className="w-3 h-3" /></button>
                    </div>
                    <div className="w-16 h-12 bg-slate-100 rounded-lg flex items-center justify-center rotate-3 border border-slate-200 shadow-sm">
                      <Sparkles className="w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                </div>

                {/* List on Top Marketplaces */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">List on Top Marketplaces</h3>
                    <button className="text-xs font-bold text-green-700 hover:text-green-800">View All</button>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-1">
                        <Store className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="text-[9px] font-bold text-slate-800 leading-tight mb-1">GeM<br/><span className="font-medium text-slate-500">Govt eMarket</span></span>
                      <span className="text-[8px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">Connected</span>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-1">
                        <Award className="w-5 h-5 text-orange-500" />
                      </div>
                      <span className="text-[9px] font-bold text-slate-800 leading-tight mb-1">ODOP<br/><span className="font-medium text-slate-500">One District</span></span>
                      <a href="#" className="text-[8px] font-bold text-blue-600 hover:underline">Connect</a>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-1 text-slate-700 font-bold text-lg">
                        a
                      </div>
                      <span className="text-[9px] font-bold text-slate-800 leading-tight mb-1">Amazon Saheli<br/><span className="font-medium text-slate-500">Store</span></span>
                      <a href="#" className="text-[8px] font-bold text-blue-600 hover:underline">Connect</a>
                    </div>
                    
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-1 text-yellow-400 font-bold text-lg">
                        f
                      </div>
                      <span className="text-[9px] font-bold text-slate-800 leading-tight mb-1">Flipkart Samarth<br/><span className="font-medium text-slate-500">Artisans</span></span>
                      <a href="#" className="text-[8px] font-bold text-blue-600 hover:underline">Connect</a>
                    </div>
                  </div>
                </div>

                {/* Learn & Grow Banner */}
                <div className="bg-[#1A5C38] rounded-3xl p-5 text-white relative overflow-hidden flex items-center justify-between cursor-pointer group hover:bg-[#154a2d] transition-colors">
                  <div className="relative z-10 w-2/3">
                    <h3 className="font-bold text-sm mb-1 tracking-tight">Learn & Grow</h3>
                    <p className="text-[10px] text-green-100 font-medium mb-3 leading-snug">Improve your skills and grow your business.</p>
                    <button className="text-[10px] font-bold text-white flex items-center gap-1 group-hover:gap-1.5 transition-all">Explore Courses <ChevronRight className="w-3 h-3" /></button>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm relative z-10">
                    <PlayCircle className="w-6 h-6 text-white" />
                  </div>
                  {/* Decorative circles */}
                  <div className="absolute right-[-20%] top-[-30%] w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
                </div>

              </div>
            </div>
          ) : activeView === 'orders' ? (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-7xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Order Management</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">Manage your inquiries, quotations, and active orders.</p>
                </div>
              </div>


              {/* Confirmed Orders & Fulfillment Workflow */}
              <div className="mt-4">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-4">Confirmed Orders & Fulfillment Workflow</h3>
                
                {artisanActualOrders.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {artisanActualOrders.map(order => {
                      const stages: {id: OrderStatus, label: string}[] = [
                        { id: 'accepted', label: 'Accepted' },
                        { id: 'processing', label: 'In Crafting' },
                        { id: 'ready', label: 'Ready' },
                        { id: 'shipped', label: 'Shipped' },
                        { id: 'completed', label: 'Delivered' }
                      ];
                      
                      const currentStageIndex = stages.findIndex(s => s.id === order.status);

                      return (
                        <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                          <div className="p-6">
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                              <div>
                                <div className="text-sm font-bold text-teal-600 mb-1">{order.orderNumber}</div>
                                <h4 className="text-lg font-extrabold text-slate-900">{order.buyerOrg || order.buyerName}</h4>
                                <div className="text-sm text-slate-500">
                                  Total Amount: <span className="font-bold text-slate-700">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                                </div>
                                {(() => {
                                  const advance = order.advanceAmount || Math.round(order.totalAmount * 0.40);
                                  const remaining = order.remainingAmount || (order.totalAmount - advance);
                                  const isPaid = order.paymentStatus === 'paid';
                                  return (
                                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                      <span className="bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-1 rounded-lg font-medium">
                                        40% Advance: <strong>₹{advance.toLocaleString('en-IN')}</strong> (Escrow ✓)
                                      </span>
                                      <span className={`${isPaid ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'} border px-2.5 py-1 rounded-lg font-medium`}>
                                        60% Balance: <strong>₹{remaining.toLocaleString('en-IN')}</strong> ({isPaid ? 'Settled & Cleared ✓' : 'Due on Delivery'})
                                      </span>
                                    </div>
                                  );
                                })()}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {stages.map((stage, index) => {
                                  const isCompleted = currentStageIndex >= index;
                                  const isActive = order.status === stage.id;
                                  
                                  let btnClass = "px-4 py-1.5 rounded-lg text-sm font-bold transition-colors cursor-pointer border ";
                                  if (isActive) {
                                    btnClass += "bg-teal-600 text-white border-teal-600";
                                  } else if (isCompleted) {
                                    btnClass += "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100";
                                  } else {
                                    btnClass += "bg-white text-slate-400 border-slate-200 hover:border-teal-200 hover:text-teal-600";
                                  }

                                  return (
                                    <button 
                                      key={stage.id} 
                                      className={btnClass}
                                      onClick={() => {
                                        // Auto-generate note based on status
                                        let note = `Order status updated to ${stage.label}`;
                                        if (stage.id === 'processing') note = 'Started crafting the products.';
                                        if (stage.id === 'ready') note = 'Products are ready for dispatch.';
                                        if (stage.id === 'shipped') note = 'Order has been shipped.';
                                        if (stage.id === 'completed') note = 'Order delivered successfully. Final 60% settlement requested from buyer.';
                                        onUpdateOrderStatus(order.id, stage.id, note);
                                      }}
                                    >
                                      {stage.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Order Items */}
                            {order.items && order.items.length > 0 && (
                              <div className="bg-slate-50 rounded-xl p-4 mb-6 flex items-center justify-between border border-slate-100">
                                <div className="flex items-center gap-4">
                                  <img src={order.items[0].productImage || "https://images.unsplash.com/photo-1610701596007-11502861dcfa?ixlib=rb-4.0.3"} alt={order.items[0].productName} className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                                  <div>
                                    <h5 className="font-bold text-slate-900 text-sm">{order.items[0].productName}</h5>
                                    <div className="text-xs text-slate-500 font-medium">{order.items[0].quantity} x ₹{order.items[0].unitPrice.toLocaleString('en-IN')}</div>
                                  </div>
                                </div>
                                <div className="font-extrabold text-slate-900">
                                  ₹{order.items[0].totalPrice.toLocaleString('en-IN')}
                                </div>
                              </div>
                            )}

                            {/* Fulfillment Log */}
                            <div className="bg-teal-50/50 rounded-xl p-4 border border-teal-100">
                              <h5 className="text-xs font-bold text-teal-900 mb-2">Fulfillment Log:</h5>
                              <ul className="space-y-2">
                                {order.timeline && order.timeline.length > 0 ? (
                                  order.timeline.map((log, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-xs">
                                      <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0"></div>
                                      <div>
                                        <span className="font-bold text-teal-800 uppercase">{log.status}:</span>
                                        <span className="text-teal-700/80 ml-1">{log.note}</span>
                                        <span className="text-teal-600/60 ml-2 text-[10px]">({new Date(log.timestamp).toLocaleString()})</span>
                                      </div>
                                    </li>
                                  ))
                                ) : (
                                  <li className="flex items-start gap-2 text-xs">
                                    <div className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0"></div>
                                    <div>
                                      <span className="font-bold text-teal-800 uppercase">ACCEPTED:</span>
                                      <span className="text-teal-700/80 ml-1">Order confirmed {order.paymentStatus === 'advance_received' || order.paymentStatus === 'escrow' ? 'with Advance Escrow Payment' : ''}</span>
                                    </div>
                                  </li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 bg-white border border-slate-200 rounded-2xl border-dashed">
                    <ShoppingCart className="w-8 h-8 text-slate-400 mb-4" />
                    <h3 className="text-lg font-bold text-slate-900">No active orders</h3>
                    <p className="text-sm text-slate-500">You don't have any confirmed orders yet.</p>
                  </div>
                )}
              </div>
            </div>
          ) : activeView === 'messages' ? (
            <div ref={messagingContainerRef} className="flex h-[calc(100vh-8rem)] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
              {/* Sidebar */}
              <div className="w-80 border-r border-slate-200 bg-slate-50 flex flex-col">
                <div className="p-4 border-b border-slate-200 bg-white">
                  <h3 className="font-bold text-slate-900 tracking-tight">Messages</h3>
                  <div className="relative mt-3">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="text" placeholder="Search conversations..." className="w-full bg-slate-100 border-none rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-teal-600/20 outline-none" />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {conversations.map(conv => (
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
                            <span className="text-[10px] text-slate-400 shrink-0">{new Date(conv.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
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
                </div>
              </div>
              
              {/* Chat Area */}
              {activeConversationId ? (() => {
                const activeConv = conversations.find(c => c.id === activeConversationId);
                const convMessages = messages.filter(m => m.conversationId === activeConversationId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                const activeInquiry = activeConversationId.startsWith('inq-') ? rawInquiries.find(i => `inq-${i.id}` === activeConversationId) : null;
                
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
                        const isMe = msg.senderId === artisan.id;
                        const relatedInquiry = msg.inquiryId ? rawInquiries.find(i => i.id === msg.inquiryId) : null;

                        return (
                          <div key={msg.id} className={`flex w-full mb-4 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className="flex flex-col gap-2 max-w-[85%] md:max-w-[70%]">
                              {relatedInquiry && (
                                <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4 shadow-sm w-full">
                                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                    <div>
                                      <h4 className="font-bold text-teal-900 text-sm leading-tight">RFQ: {relatedInquiry.productName}</h4>
                                      <p className="text-xs text-teal-700 mt-1">Quantity: {relatedInquiry.quantity} Units • Target: ₹{relatedInquiry.targetPrice}/unit</p>
                                    </div>
                                    <div className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider self-start shrink-0 ${relatedInquiry.status === 'pending' ? 'bg-teal-100 text-teal-800' : 'bg-slate-200 text-slate-700'}`}>
                                      {relatedInquiry.status === 'pending' ? 'Pending' : 'Quoted'}
                                    </div>
                                  </div>
                                  {relatedInquiry.status === 'pending' && (
                                    <div className="mt-4 flex justify-end">
                                      <button 
                                        onClick={() => setQuotingInquiryId(relatedInquiry.id)}
                                        className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2 px-4 rounded-xl transition-colors cursor-pointer"
                                      >
                                        Submit Quotation
                                      </button>
                                    </div>
                                  )}
                                  {relatedInquiry.status === 'quoted' && relatedInquiry.quotation && (
                                    <div className="mt-3 pt-3 border-t border-teal-200">
                                      <p className="text-xs font-semibold text-teal-900">Your Quote: ₹{relatedInquiry.quotation.unitPrice}/unit <span className="text-teal-700 ml-1 font-medium">(Total: ₹{(relatedInquiry.quantity * relatedInquiry.quotation.unitPrice).toLocaleString('en-IN')})</span></p>
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              <div className={`rounded-2xl px-4 py-2.5 w-fit ${isMe ? 'bg-teal-600 text-white rounded-br-sm shadow-sm self-end' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm self-start'}`}>
                                <p className="text-sm leading-relaxed">{msg.text}</p>
                                <div className={`text-[9px] mt-1 text-right ${isMe ? 'text-teal-100' : 'text-slate-400'}`}>
                                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                    
                    {/* Chat Input */}
                    <div className="p-4 border-t border-slate-200 bg-white shrink-0">
                      <div className="flex items-end gap-3">
                        <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl transition-colors shrink-0"><Plus className="w-5 h-5" /></button>
                        <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-600/20 focus-within:border-teal-400 transition-all">
                          <textarea 
                            value={newMessageText}
                            onChange={(e) => setNewMessageText(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                            placeholder="Type a message..." 
                            className="w-full max-h-32 min-h-[44px] bg-transparent border-none p-3 text-sm focus:outline-none resize-none"
                            rows={1}
                          />
                        </div>
                        <button 
                          onClick={handleSendMessage}
                          disabled={!newMessageText.trim()}
                          className="p-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors shrink-0 shadow-sm"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div className="flex-1 flex flex-col items-center justify-center bg-white text-slate-400">
                  <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
                  <p className="font-medium text-slate-500">Select a conversation to start chatting</p>
                </div>
              )}
            </div>
          ) : activeView === 'marketplace' ? (
            <div className="flex-1 overflow-y-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-[1400px] mx-auto space-y-6 w-full">
              {/* Header & AI Insights */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Marketplace</h2>
                    <p className="text-slate-500 font-medium mt-1">Explore products from other artisans to understand market pricing</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold py-2 px-4 rounded-xl flex items-center gap-2 text-sm transition-colors cursor-pointer">
                      <Filter className="w-4 h-4" /> Filter
                    </button>
                  </div>
                </div>
              </div>

              {/* Competitor Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {(products?.filter(p => p.artisanId !== artisan.id && p.artisanName !== artisan.name) || []).map(product => (
                  <div key={product.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col">
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 shrink-0">
                      <img src={product.imageGallery?.[0] || product.originalImage || 'https://via.placeholder.com/300'} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-900 text-xs font-bold px-2.5 py-1.5 rounded-lg shadow-sm">
                        ₹{product.price.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-1.5">{product.category}</div>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight mb-3 line-clamp-2 group-hover:text-indigo-600 transition-colors flex-1">{product.name}</h3>
                      <div className="flex items-center gap-2 mt-auto pt-4 border-t border-slate-100">
                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(product.artisanName)}&background=random`} alt={product.artisanName} className="w-7 h-7 rounded-full bg-slate-200 object-cover" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">{product.artisanName}</div>
                          <div className="text-[10px] text-slate-500 truncate">{product.artisanLocation}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(products?.filter(p => p.artisanId !== artisan.id && p.artisanName !== artisan.name) || []).length === 0 && (
                   <div className="col-span-full py-12 text-center text-slate-500 font-medium">
                     No products from other artisans found at the moment.
                   </div>
                )}
              </div>
            </div>
          ) : activeView === 'reports' ? (
            <div className="flex-1 overflow-y-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-[1400px] mx-auto space-y-6 w-full">
              {/* Header */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Business Reports</h2>
                    <p className="text-slate-500 font-medium mt-1">Detailed performance metrics and sales analytics</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold py-2 px-4 rounded-xl flex items-center gap-2 text-sm transition-colors cursor-pointer">
                      Download Report
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60">
                    <span className="text-xs font-semibold text-slate-500 mb-1 block">Total Revenue</span>
                    <div className="text-2xl font-black text-slate-900 mb-1 flex items-center gap-2">
                      ₹{totalEarnings.toLocaleString('en-IN')}
                      <span className="text-[10px] font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded flex items-center">↑ 12%</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60">
                    <span className="text-xs font-semibold text-slate-500 mb-1 block">Orders Completed</span>
                    <div className="text-2xl font-black text-slate-900 mb-1 flex items-center gap-2">
                      {artisanOrders.length}
                      <span className="text-[10px] font-bold text-green-700 bg-green-100 px-1.5 py-0.5 rounded flex items-center">↑ 8%</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60">
                    <span className="text-xs font-semibold text-slate-500 mb-1 block">Active Listings</span>
                    <div className="text-2xl font-black text-slate-900 mb-1 flex items-center gap-2">
                      {artisanProducts.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-6">Sales Performance (Last 6 Months)</h3>
                <div className="relative h-64 w-full">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 400 140">
                    <defs>
                      <linearGradient id="reportsGraphGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#047857" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#047857" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`M0,140 L0,${graphData.points[0]?.y || 140} ${graphData.pathD.substring(1)} L400,140 Z`}
                      fill="url(#reportsGraphGrad)"
                    />
                    <path
                      d={graphData.pathD}
                      fill="none"
                      stroke="#047857"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {graphData.points.map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#047857" strokeWidth="2" />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex justify-between items-end pointer-events-none mt-2">
                    {graphData.months.map((m, i) => (
                      <span key={i} className="text-[10px] font-semibold text-slate-400 -ml-2">{m}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Products Table */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">Top Performing Products</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Product Name</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Sold Qty</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[...artisanProducts].sort((a,b) => b.soldQuantity - a.soldQuantity).slice(0, 5).map(product => (
                        <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={product.imageGallery?.[0] || product.originalImage || 'https://via.placeholder.com/150'} alt={product.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
                              <div className="font-bold text-slate-900 max-w-xs truncate">{product.name}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{product.category}</td>
                          <td className="px-6 py-4 font-bold text-slate-900">₹{product.price.toLocaleString('en-IN')}</td>
                          <td className="px-6 py-4 font-semibold text-slate-700">{product.soldQuantity} units</td>
                          <td className="px-6 py-4">
                            <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">Active</span>
                          </td>
                        </tr>
                      ))}
                      {artisanProducts.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No products found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>
      
      <ArtisanProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} artisan={artisan} onUpdateProfile={onUpdateArtisanProfile || (() => {})} />
      {/* AI Photo Enhancer Modal (Lightweight) */}
      <AIPhotoEnhancerModal 
        isOpen={isPhotoEnhancerOpen}
        onClose={() => setIsPhotoEnhancerOpen(false)}
      />
      <SendQuotationModal 
        isOpen={!!quotingInquiryId}
        onClose={() => setQuotingInquiryId(null)}
        inquiry={inquiries?.find(i => i.id === quotingInquiryId) || null}
        onSendQuotation={onSendQuotation}
      />
    </div>
  );
};
