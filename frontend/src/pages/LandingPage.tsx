import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, ShieldCheck, ShoppingBag, Palette, Users, Globe, Building2 } from 'lucide-react';

interface LandingPageProps {
  language: 'hi' | 'en';
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ language, onGetStarted }) => {
  const isHi = language === 'hi';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 10 }
    }
  };

  return (
    <div className="relative min-h-[85vh] w-full flex flex-col items-center justify-center overflow-hidden rounded-3xl mt-4 border border-slate-200/60 shadow-2xl shadow-teal-900/5 bg-slate-50">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none rounded-3xl">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-400/20 blur-[100px] mix-blend-multiply" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-amber-400/20 blur-[120px] mix-blend-multiply" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-emerald-300/20 blur-[80px] mix-blend-multiply" />
        
        {/* Subtle dot pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNjYmQ1ZTEiIGZpbGwtb3BhY2l0eT0iMC4yNSIvPjwvc3ZnPg==')] opacity-60 mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-16 sm:py-24 flex flex-col items-center text-center">
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-md border border-white/80 shadow-sm shadow-slate-200/50 mb-8"
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span className="text-xs sm:text-sm font-semibold bg-gradient-to-r from-teal-700 to-emerald-600 bg-clip-text text-transparent">
            {isHi ? 'कारीगरों के लिए पहल' : 'Initiative for Artisans'}
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6"
        >
          {isHi ? (
            <>
              सबका हुनर, <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-500">सही बाज़ार</span>
            </>
          ) : (
            <>
              Empowering Artisans, <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-500">Connecting Markets</span>
            </>
          )}
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="max-w-2xl text-base sm:text-lg text-slate-600 mb-10 font-medium leading-relaxed"
        >
          {isHi 
            ? 'कारीगरAI एक उन्नत डिजिटल प्लेटफॉर्म है जो भारत के पारंपरिक कारीगरों को B2B खरीदारों से सीधे जोड़ता है। AI संचालित कैटलॉगिंग और सुरक्षित भुगतान के साथ।'
            : 'KarigarAI is an advanced digital platform connecting India\'s master artisans directly with B2B buyers. Featuring AI-powered cataloging, smart pricing, and secure escrow payments.'}
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
        >
          <button 
            onClick={onGetStarted}
            className="group relative px-8 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm sm:text-base shadow-lg shadow-teal-600/30 overflow-hidden transition-transform hover:scale-[1.02] active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative flex items-center justify-center gap-2">
              <span>{isHi ? 'शुरुआत करें (Get Started)' : 'Get Started Now'}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
          
          <button 
            onClick={onGetStarted}
            className="group px-8 py-4 bg-white/80 backdrop-blur-sm text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-2xl font-bold text-sm sm:text-base shadow-sm transition-all hover:bg-white"
          >
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-600" />
              <span>{isHi ? 'प्रवेश (Login)' : 'Login Portal'}</span>
            </div>
          </button>
        </motion.div>

        {/* Feature Cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-20 w-full max-w-5xl"
        >
          <motion.div variants={itemVariants} className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/60 shadow-sm shadow-slate-200/50 hover:shadow-md transition-shadow text-left group">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Palette className="w-6 h-6 text-teal-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">{isHi ? 'AI संचालित कैटलॉग' : 'AI Smart Catalogs'}</h3>
            <p className="text-xs text-slate-500">{isHi ? 'कारीगरों के लिए आवाज़ से उत्पाद सूचीबद्ध करने की सुविधा।' : 'Voice-based product listing and automatic enhancements.'}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/60 shadow-sm shadow-slate-200/50 hover:shadow-md transition-shadow text-left group">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Globe className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">{isHi ? 'बहुभाषी पहुंच' : 'Multilingual Access'}</h3>
            <p className="text-xs text-slate-500">{isHi ? 'स्थानीय भाषाओं में संचार और व्यापार की सुविधा।' : 'Seamless communication and trading in local languages.'}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/60 shadow-sm shadow-slate-200/50 hover:shadow-md transition-shadow text-left group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">{isHi ? 'B2B थोक मार्केटप्लेस' : 'B2B Marketplace'}</h3>
            <p className="text-xs text-slate-500">{isHi ? 'सीधे कॉर्पोरेट और खुदरा खरीदारों से थोक ऑर्डर प्राप्त करें।' : 'Direct bulk orders from corporate and retail buyers.'}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-white/60 shadow-sm shadow-slate-200/50 hover:shadow-md transition-shadow text-left group">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">{isHi ? 'सुरक्षित निगरानी' : 'Secure Monitoring'}</h3>
            <p className="text-xs text-slate-500">{isHi ? 'सुरक्षित और पारदर्शी प्लेटफ़ॉर्म निगरानी।' : 'Secure, transparent platform monitoring.'}</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
