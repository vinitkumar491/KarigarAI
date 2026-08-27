import React from 'react';
import { UserRole } from '../types';
import {
  Sparkles,
  Volume2,
  Bell,
  CheckCircle2,
  ShieldCheck,
  Building2,
  ShoppingBag,
  UserCheck,
  Globe,
  LogIn,
  LogOut,
  User,
  KeyRound
} from 'lucide-react';
import { speakText } from '../utils/speech';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange?: (role: UserRole) => void;
  language: 'hi' | 'en';
  onLanguageChange: (lang: 'hi' | 'en') => void;
  unreadNotificationsCount: number;
  onOpenNotifications: () => void;
  onOpenStudio?: () => void;
  onOpenAuth?: () => void;
  onLogout?: () => void;
  isAuthActive?: boolean;
  isAuthenticated?: boolean;
  currentUserProfile?: {
    name: string;
    role: UserRole;
    subtitle?: string;
    image?: string;
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  language,
  onLanguageChange,
  unreadNotificationsCount,
  onOpenNotifications,
  onOpenStudio,
  onOpenAuth,
  onLogout,
  isAuthActive = false,
  isAuthenticated = false,
  currentUserProfile
}) => {
  const isHi = language === 'hi';

  const handleVoiceHelp = () => {
    if (!isAuthenticated) {
      if (isHi) {
        speakText('कारीगरAI प्रमाणीकरण पोर्टल में आपका स्वागत है। कृपया अपने कारीगर, खरीदार या प्रशासनिक खाते से लॉगिन या पंजीकरण करें।', 'hi');
      } else {
        speakText('Welcome to KarigarAI authentication portal. Please sign in or register your artisan or buyer profile to access your dashboard.', 'en');
      }
    } else if (currentRole === 'artisan') {
      if (isHi) {
        speakText('कारीगर डैशबोर्ड में आपका स्वागत है। यहां आप अपने उत्पाद, B2B कोटेशन और एस्क्रो भुगतान प्रबंधित कर सकते हैं।', 'hi');
      } else {
        speakText('Welcome to your Artisan Dashboard. Manage your handcrafted catalog, bulk RFQ inquiries, and secure escrow payouts.', 'en');
      }
    } else if (currentRole === 'buyer') {
      if (isHi) {
        speakText('B2B थोक बाज़ार में आपका स्वागत है। सीधे प्रमाणित कारीगरों से संपर्क करें और थोक ऑर्डर दें।', 'hi');
      } else {
        speakText('Welcome to B2B Wholesale Marketplace. Browse authentic crafts and submit RFQs directly to verified master artisans.', 'en');
      }
    } else {
      if (isHi) {
        speakText('प्रशासनिक डैशबोर्ड। क्लस्टर और लेनदेन निगरानी सक्रिय है।', 'hi');
      } else {
        speakText('Administrative Dashboard. Cluster metrics and escrow transactions are live.', 'en');
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-xs shadow-slate-200/50">
      {/* Voice Guide Banner */}
      <div className="bg-slate-900/95 backdrop-blur-sm text-slate-300 text-xs py-1.5 px-4 sm:px-8 flex flex-wrap items-center justify-end border-b border-slate-800/80">
        <button
          onClick={handleVoiceHelp}
          className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors cursor-pointer bg-slate-800/80 backdrop-blur-xs px-2.5 py-0.5 rounded-md hover:bg-slate-700 border border-slate-700/80"
          title="Listen to Audio Guide / आवाज़ में सुनें"
        >
          <Volume2 className="w-3.5 h-3.5 text-teal-400" />
          <span className="hidden sm:inline">{isHi ? 'आवाज़ गाइड' : 'Voice Guide'}</span>
        </button>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-2 sm:gap-4">
          {/* Logo & Platform Name */}
          <div
            onClick={() => {
              if (isAuthenticated && isAuthActive && onOpenAuth) {
                onOpenAuth();
              }
            }}
            className="flex items-center gap-3 select-none cursor-pointer"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-teal-600 flex items-center justify-center shadow-md shadow-teal-700/20 text-white font-bold text-xl">
              <span>K</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-teal-950">
                  Karigar<span className="text-teal-600">AI</span>
                </span>
                <span className="bg-teal-50/80 text-teal-700 border border-teal-100/80 text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  कारीगर
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {isHi ? 'आर्टिसन डिजिटल कैटलॉग एवं बाज़ार' : 'Smart Cataloging & B2B Market Linkage'}
              </p>
            </div>
          </div>

          {/* Center: Authorized Portal Badge (Displays active portal without unauthorized switching tabs) */}
          <div className="hidden md:flex items-center">
            {isAuthActive || !isAuthenticated ? (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200/90 text-xs text-slate-700 font-medium shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{isHi ? 'राष्ट्रीय प्रमाणीकरण एवं ऑनबोर्डिंग पोर्टल' : 'National Verification & Onboarding Gateway'}</span>
              </div>
            ) : currentRole === 'artisan' ? (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/90 text-xs text-teal-950 font-medium shadow-2xs">
                <div className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
                <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
                <span className="font-bold text-teal-900">{isHi ? 'कारीगर कार्यस्थल' : 'Artisan Studio Dashboard'}</span>
                <span className="text-[10px] bg-teal-600 text-white font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {isHi ? 'कारीगर खाता' : 'Artisan Portal'}
                </span>
              </div>
            ) : currentRole === 'buyer' ? (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200/90 text-xs text-amber-950 font-medium shadow-2xs">
                <div className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
                <ShoppingBag className="w-4 h-4 text-amber-700 shrink-0" />
                <span className="font-bold text-amber-900">{isHi ? 'B2B थोक प्रोक्योरमेंट बाज़ार' : 'B2B Wholesale Procurement'}</span>
                <span className="text-[10px] bg-amber-600 text-white font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {isHi ? 'थोक खरीदार' : 'Buyer Portal'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-300 text-xs text-slate-900 font-medium shadow-2xs">
                <div className="w-2 h-2 rounded-full bg-slate-700 animate-pulse" />
                <Building2 className="w-4 h-4 text-slate-800 shrink-0" />
                <span className="font-bold text-slate-900">{isHi ? 'राष्ट्रीय प्रशासनिक डैशबोर्ड' : 'Platform Administration'}</span>
                <span className="text-[10px] bg-slate-800 text-white font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {isHi ? 'सरकारी एडमिन' : 'Admin Portal'}
                </span>
              </div>
            )}
          </div>

          {/* Right: User Profile Badge, Auth Button, Language Toggle, Notifications */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Add Product Button for Artisan */}
            {!isAuthActive && isAuthenticated && currentRole === 'artisan' && onOpenStudio && (
              <button
                onClick={onOpenStudio}
                className="hidden lg:flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 active:scale-98 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-200" />
                <span>{isHi ? '+ उत्पाद जोड़ें' : '+ Add Product'}</span>
              </button>
            )}

            {/* Current Logged-in Profile Badge & Auth Switcher Button */}
            {onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  isAuthActive
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : isAuthenticated
                    ? 'bg-slate-50/90 hover:bg-teal-50/90 text-slate-700 hover:text-teal-900 border-slate-200/80 hover:border-teal-300'
                    : 'bg-teal-600 hover:bg-teal-700 text-white border-teal-600 shadow-xs'
                }`}
                title={isAuthenticated ? 'Switch Account / View Auth Portal' : 'Sign In / Register'}
              >
                {isAuthenticated && currentUserProfile?.image ? (
                  <img
                    src={currentUserProfile.image}
                    alt={currentUserProfile.name}
                    className="w-5 h-5 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <KeyRound className={`w-3.5 h-3.5 shrink-0 ${!isAuthenticated ? 'text-teal-200' : 'text-teal-600'}`} />
                )}
                <div className="text-left hidden sm:block">
                  <div className="text-[11px] font-bold leading-tight truncate max-w-[110px]">
                    {isAuthenticated && currentUserProfile ? currentUserProfile.name : (isHi ? 'प्रवेश / लॉगिन' : 'Sign In / Register')}
                  </div>
                  <div className={`text-[9px] leading-none capitalize ${!isAuthenticated ? 'text-teal-100' : 'text-slate-500'}`}>
                    {isAuthActive
                      ? (isHi ? 'प्रमाणीकरण' : 'Auth Portal')
                      : isAuthenticated
                      ? (isHi ? 'खाता बदलें' : 'Switch / Register')
                      : (isHi ? 'खाता बनाएं' : 'Get Started')}
                  </div>
                </div>
                <span className="sm:hidden text-[11px] font-bold">
                  {isAuthenticated ? (isHi ? 'प्रोफ़ाइल' : 'Account') : (isHi ? 'लॉगिन' : 'Login')}
                </span>
              </button>
            )}

            {/* Direct Logout Button if authenticated */}
            {isAuthenticated && onLogout && (
              <button
                onClick={onLogout}
                className="hidden sm:flex items-center gap-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50/80 px-2.5 py-1.5 rounded-xl border border-slate-200/70 hover:border-rose-200 transition-colors text-xs font-semibold cursor-pointer"
                title={isHi ? 'लॉग आउट करें' : 'Log Out'}
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span>{isHi ? 'लॉग आउट' : 'Log Out'}</span>
              </button>
            )}

            {/* Language Selector */}
            <div className="flex items-center bg-slate-100/80 backdrop-blur-xs rounded-lg p-1 border border-slate-200/70 text-xs">
              <button
                onClick={() => onLanguageChange('hi')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer font-medium ${
                  language === 'hi' ? 'bg-white text-slate-800 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer font-medium ${
                  language === 'en' ? 'bg-white text-slate-800 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
            </div>

            {/* Notifications Icon Button */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-slate-200/70"
              title="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse shadow-xs">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

