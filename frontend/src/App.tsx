import React, { useState, useEffect } from 'react';
import { UserRole, Product, Inquiry, Order, AdminMetrics, ArtisanProfile, BuyerProfile, AppNotification } from './types';
import { Navbar } from './components/Navbar';
import { ArtisanDashboard } from './pages/ArtisanDashboard';
import { BuyerMarketplace } from './pages/BuyerMarketplace';
import { AdminGovernmentDashboard } from './pages/AdminGovernmentDashboard';
import { AIProductStudioModal } from './components/AIProductStudioModal';
import { NotificationsModal } from './components/NotificationsModal';
import { AuthPage } from './pages/AuthPage';
import { LandingPage } from './pages/LandingPage';
import { INITIAL_ARTISANS, INITIAL_BUYERS, INITIAL_PRODUCTS, INITIAL_INQUIRIES, INITIAL_ORDERS, INITIAL_ADMIN_METRICS } from './mockData';
import { speakText } from './utils/speech';
import { ShieldCheck, Award, HeartHandshake, PhoneCall } from 'lucide-react';
import { io } from 'socket.io-client';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';

const socket = io('http://localhost:3000');

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentRole, setCurrentRole] = useState<UserRole>('artisan');
  const [language, setLanguage] = useState<'hi' | 'en'>('hi');

  // Registered Users Directory State
  const [artisans, setArtisans] = useState<ArtisanProfile[]>(INITIAL_ARTISANS);
  const [buyers, setBuyers] = useState<BuyerProfile[]>(INITIAL_BUYERS);

  // Application Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(INITIAL_ADMIN_METRICS);

  // Active Profiles
  const [currentArtisan, setCurrentArtisan] = useState<ArtisanProfile>(INITIAL_ARTISANS[0]);
  const [currentBuyer, setCurrentBuyer] = useState<BuyerProfile>(INITIAL_BUYERS[0]);

  // Auth / Login / Signup View State - Defaults to Landing Page first
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthPageOpen, setIsAuthPageOpen] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register_artisan' | 'register_buyer'>('login');

  // Modals
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'New Bulk RFQ Received',
      titleHi: 'नया थोक RFQ अनुरोध प्राप्त हुआ',
      message: 'FabIndia Craft Sourcing requested quotation for 80 units of Bastar Dhokra items.',
      messageHi: 'फैबइंडिया क्राफ्ट सोर्सिंग ने 80 इकाइयों के लिए कोटेशन का अनुरोध किया है।',
      type: 'inquiry',
      timestamp: '10 mins ago',
      read: false
    },
    {
      id: 'notif-2',
      title: 'Pehchan Card Verification Active',
      titleHi: 'पहचान कार्ड सत्यापन सक्रिय',
      message: 'Your profile is officially verified on the platform.',
      messageHi: 'आपकी प्रोफ़ाइल सत्यापित है।',
      type: 'system',
      timestamp: '2 hours ago',
      read: false
    }
  ]);

  // Fetch initial data from server if reachable
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, inqRes, ordRes, metRes, artRes, buyRes] = await Promise.all([
          fetch('/api/products').catch(() => null),
          fetch('/api/inquiries').catch(() => null),
          fetch('/api/orders').catch(() => null),
          fetch('/api/admin/metrics').catch(() => null),
          fetch('/api/profiles/artisans').catch(() => null),
          fetch('/api/profiles/buyers').catch(() => null)
        ]);

        if (prodRes && prodRes.ok) {
          const pData = await prodRes.json();
          if (pData.success) setProducts(pData.products || []);
        }
        if (inqRes && inqRes.ok) {
          const iData = await inqRes.json();
          if (iData.success) setInquiries(iData.inquiries || []);
        }
        if (ordRes && ordRes.ok) {
          const oData = await ordRes.json();
          if (oData.success) setOrders(oData.orders || []);
        }
        if (metRes && metRes.ok) {
          const mData = await metRes.json();
          if (mData.success && mData.metrics) setMetrics(mData.metrics);
        }
        if (artRes && artRes.ok) {
          const aData = await artRes.json();
          if (aData.success && aData.artisans?.length) {
            setArtisans(aData.artisans);
            setCurrentArtisan(aData.artisans[0]);
          }
        }
        if (buyRes && buyRes.ok) {
          const bData = await buyRes.json();
          if (bData.success && bData.buyers?.length) {
            setBuyers(bData.buyers);
            setCurrentBuyer(bData.buyers[0]);
          }
        }

        // Check if there is an active session
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const meRes = await fetch('/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` }
            });
            const meData = await meRes.json();
            if (meRes.ok && meData.success && meData.user) {
              if (meData.user.role === 'artisan') {
                setCurrentArtisan(meData.user);
                setCurrentRole('artisan');
                setIsAuthenticated(true);
              } else if (meData.user.role === 'buyer') {
                setCurrentBuyer(meData.user);
                setCurrentRole('buyer');
                setIsAuthenticated(true);
              }
            }
          } catch (e) {
            console.warn('Session restore failed:', e);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch initial data:', err);
      }
    };

    fetchData();

    socket.on('connect', () => {
      console.log('Connected to real-time server');
    });

    const handleDataUpdate = () => {
      console.log('Real-time event received, fetching latest data...');
      fetchData();
    };

    socket.on('new_inquiry', handleDataUpdate);
    socket.on('inquiry_updated', handleDataUpdate);
    socket.on('new_order', handleDataUpdate);

    return () => {
      socket.off('connect');
      socket.off('new_inquiry', handleDataUpdate);
      socket.off('inquiry_updated', handleDataUpdate);
      socket.off('new_order', handleDataUpdate);
    };
  }, []);

  // Listen to role changes and join the correct socket room
  useEffect(() => {
    if (currentRole === 'artisan' && currentArtisan) {
      socket.emit('join', currentArtisan.id);
    } else if (currentRole === 'buyer' && currentBuyer) {
      socket.emit('join', currentBuyer.id);
    }
  }, [currentRole, currentArtisan, currentBuyer]);

  // Auth Handlers
  const handleLoginArtisan = (artisan: ArtisanProfile) => {
    setCurrentArtisan(artisan);
    setCurrentRole('artisan');
    setIsAuthenticated(true);
    setIsAuthPageOpen(false);
    navigate('/artisan');

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: `Welcome back, ${artisan.name}`,
        titleHi: `वापसी पर स्वागत है, ${artisan.name}`,
        message: `Logged in to artisan dashboard for ${artisan.organization || artisan.craftType}.`,
        messageHi: `${artisan.organization || artisan.craftType} कारीगर खाते में लॉगिन हुआ।`,
        type: 'system',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleLoginBuyer = (buyer: BuyerProfile) => {
    setCurrentBuyer(buyer);
    setCurrentRole('buyer');
    setIsAuthenticated(true);
    setIsAuthPageOpen(false);
    navigate('/buyer');

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: `Welcome, ${buyer.organization}`,
        titleHi: `स्वागत है, ${buyer.organization}`,
        message: `Logged in as B2B Wholesale Buyer (${buyer.businessType}).`,
        messageHi: `B2B थोक खरीदार खाता सक्रिय हुआ।`,
        type: 'system',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleLoginAdmin = () => {
    setCurrentRole('admin');
    setIsAuthenticated(true);
    setIsAuthPageOpen(false);
    navigate('/admin');

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Admin Clearance Verified',
        titleHi: 'प्रशासनिक सत्यापन सफल',
        message: 'Viewing live cluster analytics, artisan catalogs, and B2B transaction reports.',
        messageHi: 'लाइव क्लस्टर एनालिटिक्स और राष्ट्रीय लेनदेन रिपोर्ट सक्रिय हैं।',
        type: 'system',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleRegisterArtisan = (newArtisan: ArtisanProfile) => {
    setArtisans(prev => [newArtisan, ...prev]);
    setCurrentArtisan(newArtisan);
    setCurrentRole('artisan');
    setIsAuthenticated(true);
    setIsAuthPageOpen(false);
    navigate('/artisan');

    // Also notify
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Artisan Business Registered!',
        titleHi: 'कारीगर व्यवसाय सफलतापूर्वक पंजीकृत!',
        message: `Welcome ${newArtisan.name}. Your craft business "${newArtisan.organization}" is live. Pehchan ID: ${newArtisan.pehnchaanId}`,
        messageHi: `स्वागत है ${newArtisan.name}। आपका शिल्प व्यवसाय "${newArtisan.organization}" सक्रिय है। पहचान ID: ${newArtisan.pehnchaanId}`,
        type: 'system',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleRegisterBuyer = (newBuyer: BuyerProfile) => {
    setBuyers(prev => [newBuyer, ...prev]);
    setCurrentBuyer(newBuyer);
    setCurrentRole('buyer');
    setIsAuthenticated(true);
    setIsAuthPageOpen(false);
    navigate('/buyer');

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'B2B Buyer Profile Registered!',
        titleHi: 'B2B खरीदार प्रोफ़ाइल पंजीकृत!',
        message: `Welcome ${newBuyer.organization}. You can now send bulk RFQs to verified artisans.`,
        messageHi: `स्वागत है ${newBuyer.organization}। अब आप सीधे कारीगरों से थोक कोटेशन मांग सकते हैं।`,
        type: 'system',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleUpdateArtisanProfile = async (profile: ArtisanProfile) => {
    try {
      await fetch(`http://localhost:3000/api/artisans/${profile.email}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      setCurrentArtisan(profile);
      setArtisans(prev => prev.map(a => (a.id === profile.id ? profile : a)));
    } catch (err) {
      console.error('Failed to sync profile to DB:', err);
    }
  };

  const handleUpdateBuyerProfile = async (profile: BuyerProfile) => {
    try {
      await fetch(`http://localhost:3000/api/buyers/${profile.email}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      setCurrentBuyer(profile);
      setBuyers(prev => prev.map(b => (b.id === profile.id ? profile : b)));
    } catch (err) {
      console.error('Failed to sync buyer profile to DB:', err);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsAuthPageOpen(true);
    navigate('/');
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Signed Out',
        titleHi: 'लॉग आउट सफल',
        message: 'You have been safely signed out. Please sign in or register a profile to continue.',
        messageHi: 'आप सुरक्षित रूप से लॉग आउट हो गए हैं। आगे बढ़ने के लिए कृपया लॉगिन या पंजीकरण करें।',
        type: 'system',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  // Product & Inquiry Handlers
  const handleProductCreated = async (newProd: Product) => {
    // The product has already been successfully POSTed to the backend by the AIProductStudioModal.
    // We just need to add it to the local UI state so it shows up instantly without refresh.
    setProducts(prev => [newProd, ...prev]);

    // Add notification
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'New Product Published Live',
        titleHi: 'नया उत्पाद बाज़ार में लाइव प्रकाशित हुआ',
        message: `Your listing "${newProd.name}" is now live for national buyers.`,
        messageHi: `आपका उत्पाद "${newProd.hindiName}" अब राष्ट्रीय खरीदारों के लिए उपलब्ध है।`,
        type: 'product',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => (p.id === updatedProduct.id ? updatedProduct : p)));
    try {
      await fetch(`/api/products/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      });
    } catch (e) {
      console.warn(e);
    }
  };

  const handleSendQuotation = async (
    inquiryId: string,
    quote: { unitPrice: number; estimatedDeliveryDays: number; artisanNotes: string }
  ) => {
    const totalAmount = quote.unitPrice * 50; // estimate
    const quotationObj = {
      unitPrice: quote.unitPrice,
      totalAmount,
      estimatedDeliveryDays: quote.estimatedDeliveryDays,
      artisanNotes: quote.artisanNotes,
      quotedAt: new Date().toISOString()
    };

    setInquiries(prev =>
      prev.map(inq => (inq.id === inquiryId ? { ...inq, status: 'quoted', quotation: quotationObj } : inq))
    );

    try {
      await fetch(`/api/inquiries/${inquiryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'quoted',
          quotation: quotationObj
        })
      });
    } catch (e) {
      console.warn(e);
    }

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Quotation Dispatched to Buyer',
        titleHi: 'कोटेशन खरीदार को भेजा गया',
        message: `Quotation of ₹${quote.unitPrice}/unit submitted successfully.`,
        messageHi: `₹${quote.unitPrice}/यूनिट का कोटेशन सफलतापूर्वक भेजा गया।`,
        type: 'inquiry',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: any, note: string) => {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status,
            timeline: [...ord.timeline, { status, note, timestamp: new Date().toISOString() }]
          };
        }
        return ord;
      })
    );

    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note })
      });
      
      // Refresh products to sync inventory changes
      fetch('/api/products').then(r => r.json()).then(data => {
        if (data.success && data.products) setProducts(data.products);
      }).catch(e => console.warn('Failed to refresh products:', e));

    } catch (e) {
      console.warn(e);
    }
  };

  const handleUpdateInquiryStatus = async (inquiryId: string, status: any) => {
    setInquiries(prev => prev.map(i => (i.id === inquiryId ? { ...i, status } : i)));
    try {
      await fetch(`/api/inquiries/${inquiryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      console.warn(e);
    }
  };

  const handleSubmitInquiry = async (inquiryData: Partial<Inquiry>) => {
    const newInquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      productId: inquiryData.productId || '',
      productName: inquiryData.productName || 'Craft Product',
      productHindiName: inquiryData.productHindiName || 'हस्तशिल्प उत्पाद',
      productImage: inquiryData.productImage || '',
      productCategory: inquiryData.productCategory || 'Handicrafts',
      buyerId: inquiryData.buyerId || currentBuyer.id,
      buyerName: inquiryData.buyerName || currentBuyer.name,
      buyerOrg: inquiryData.buyerOrg || currentBuyer.organization,
      buyerPhone: inquiryData.buyerPhone || currentBuyer.phone,
      buyerEmail: inquiryData.buyerEmail || currentBuyer.email,
      buyerType: inquiryData.buyerType || currentBuyer.businessType,
      artisanId: inquiryData.artisanId || currentArtisan.id,
      artisanName: inquiryData.artisanName || currentArtisan.name,
      artisanLocation: inquiryData.artisanLocation || currentArtisan.location,
      quantity: inquiryData.quantity || 50,
      targetPrice: inquiryData.targetPrice || 1000,
      requiredByDate: inquiryData.requiredByDate || '2026-09-30',
      deliveryLocation: inquiryData.deliveryLocation || 'Delhi Warehouse',
      message: inquiryData.message || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setInquiries(prev => [newInquiry, ...prev]);

    try {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInquiry)
      });
    } catch (e) {
      console.warn(e);
    }

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'New Bulk RFQ Sent to Artisan',
        titleHi: 'नया थोक अनुरोध कारीगर को भेजा गया',
        message: `Inquiry for ${newInquiry.quantity} units of ${newInquiry.productName} submitted.`,
        messageHi: `${newInquiry.productHindiName} की ${newInquiry.quantity} इकाइयों का अनुरोध भेजा गया।`,
        type: 'inquiry',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleAcceptQuotationAndOrder = (inquiry: Inquiry) => {
    if (!inquiry.quotation) return;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      inquiryId: inquiry.id,
      buyerId: inquiry.buyerId,
      buyerName: inquiry.buyerName,
      buyerOrg: inquiry.buyerOrg,
      buyerPhone: inquiry.buyerPhone,
      artisanId: inquiry.artisanId,
      artisanName: inquiry.artisanName,
      artisanLocation: inquiry.artisanLocation,
      items: [
        {
          productId: inquiry.productId,
          productName: inquiry.productName,
          productHindiName: inquiry.productHindiName,
          productImage: inquiry.productImage,
          quantity: inquiry.quantity,
          unitPrice: inquiry.quotation.unitPrice,
          totalPrice: inquiry.quotation.unitPrice * inquiry.quantity
        }
      ],
      totalAmount: inquiry.quotation.unitPrice * inquiry.quantity,
      paymentStatus: 'advance_received',
      shippingAddress: inquiry.deliveryLocation,
      deliveryCity: inquiry.deliveryLocation,
      status: 'processing',
      expectedDeliveryDate: inquiry.requiredByDate,
      timeline: [
        {
          status: 'accepted',
          note: 'Order confirmed with 40% Advance Escrow Payment',
          timestamp: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    setInquiries(prev => prev.map(i => (i.id === inquiry.id ? { ...i, status: 'accepted' } : i)));

    const updateBackend = async () => {
      try {
        await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newOrder)
        });
        
        await fetch(`/api/inquiries/${inquiry.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'accepted' })
        });

        // Refresh products to sync inventory (Reserved quantity increases)
        fetch('/api/products').then(r => r.json()).then(data => {
          if (data.success && data.products) setProducts(data.products);
        }).catch(e => console.warn('Failed to refresh products:', e));
      } catch (e) {
        console.error('Failed to accept quotation', e);
      }
    };
    updateBackend();

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Order Confirmed & Escrow Funded',
        titleHi: 'ऑर्डर पक्का हुआ और एस्क्रो भुगतान सुरक्षित हुआ',
        message: `Order #${newOrder.orderNumber} is now active. Artisan has received notice.`,
        messageHi: `ऑर्डर #${newOrder.orderNumber} सक्रिय हो गया है।`,
        type: 'order',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Active user profile descriptor for Navbar
  const currentUserProfile =
    currentRole === 'artisan'
      ? {
          name: currentArtisan.name,
          role: 'artisan' as UserRole,
          subtitle: currentArtisan.organization || currentArtisan.craftType,
          image: currentArtisan.profileImage
        }
      : currentRole === 'buyer'
      ? {
          name: currentBuyer.organization,
          role: 'buyer' as UserRole,
          subtitle: currentBuyer.name,
          image: currentBuyer.profileImage
        }
      : {
          name: 'Platform Admin',
          role: 'admin' as UserRole,
          subtitle: 'Platform Monitoring',
          image: undefined
        };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800 font-sans selection:bg-teal-600 selection:text-white">
      {/* Navigation Top Bar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={role => {
          if (!isAuthenticated) {
            setCurrentRole(role);
            setIsAuthPageOpen(true);
          } else {
            setCurrentRole(role);
            setIsAuthPageOpen(false);
          }
        }}
        language={language}
        onLanguageChange={setLanguage}
        unreadNotificationsCount={unreadCount}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenStudio={() => setIsStudioOpen(true)}
        onOpenAuth={() => setIsAuthPageOpen(prev => !prev)}
        onLogout={handleLogout}
        isAuthActive={isAuthPageOpen}
        isAuthenticated={isAuthenticated}
        currentUserProfile={currentUserProfile}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        <Routes>
          <Route path="/" element={
            !isAuthenticated ? (
              !isAuthPageOpen ? (
                <LandingPage 
                  language={language}
                  onGetStarted={() => setIsAuthPageOpen(true)}
                />
              ) : (
                <AuthPage
                  language={language}
                  onLanguageToggle={() => setLanguage(l => (l === 'hi' ? 'en' : 'hi'))}
                  onLoginArtisan={handleLoginArtisan}
                  onLoginBuyer={handleLoginBuyer}
                  onLoginAdmin={handleLoginAdmin}
                  onRegisterArtisan={handleRegisterArtisan}
                  onRegisterBuyer={handleRegisterBuyer}
                  availableArtisans={artisans}
                  availableBuyers={buyers}
                  initialMode={authInitialMode}
                  onClose={() => setIsAuthPageOpen(false)}
                />
              )
            ) : (
              <Navigate to={`/${currentRole === 'admin' ? 'admin' : currentRole}`} replace />
            )
          } />
          
          <Route path="/artisan" element={
            isAuthenticated && currentRole === 'artisan' ? (
              <ArtisanDashboard
                artisan={currentArtisan}
                products={products}
                inquiries={inquiries}
                orders={orders}
                language={language}
                onOpenStudio={() => setIsStudioOpen(true)}
                onUpdateProduct={handleUpdateProduct}
                onSendQuotation={handleSendQuotation}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onUpdateInquiryStatus={handleUpdateInquiryStatus}
                onUpdateArtisanProfile={handleUpdateArtisanProfile}
              />
            ) : <Navigate to="/" replace />
          } />

          <Route path="/buyer" element={
            isAuthenticated && currentRole === 'buyer' ? (
              <BuyerMarketplace
                buyer={currentBuyer}
                products={products}
                inquiries={inquiries}
                orders={orders}
                language={language}
                onSubmitInquiry={handleSubmitInquiry}
                onAcceptQuotationAndOrder={handleAcceptQuotationAndOrder}
                onUpdateInquiryStatus={handleUpdateInquiryStatus}
                onUpdateBuyerProfile={handleUpdateBuyerProfile}
              />
            ) : <Navigate to="/" replace />
          } />

          <Route path="/admin" element={
            isAuthenticated && currentRole === 'admin' ? (
              <AdminGovernmentDashboard
                metrics={metrics}
                products={products}
                inquiries={inquiries}
                orders={orders}
                language={language}
              />
            ) : <Navigate to="/" replace />
          } />
        </Routes>
      </main>

      {/* AI Product Magic Studio Modal */}
      <AIProductStudioModal
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        onProductCreated={handleProductCreated}
        artisanId={currentArtisan.id}
        artisanName={currentArtisan.name}
        artisanLocation={currentArtisan.location}
        language={language}
      />

      {/* Notifications Drawer */}
      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        language={language}
      />

      {/* Footer & Institutional Attribution */}
      <footer className="bg-slate-900 text-slate-300 text-xs py-8 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                K
              </div>
              <div>
                <div className="font-bold text-white text-sm">
                  KarigarAI • कारीगर<span className="text-teal-400">AI</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {language === 'hi'
                    ? 'सबका हुनर, सही बाज़ार — वंचित कारीगरों का डिजिटल बाज़ार संपर्क'
                    : 'AI-Powered Market Linkage & Smart Cataloging Platform for Artisans'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                Verified Platform
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <p>© 2026 KarigarAI. All rights reserved.</p>
            <p className="flex items-center gap-1 text-slate-400">
              Made with <HeartHandshake className="w-3.5 h-3.5 text-teal-400 inline" /> for Indian Master Artisans & SHGs
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

