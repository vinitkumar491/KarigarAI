import React, { useState, useRef, useEffect } from 'react';
import {
  Product,
  BackgroundStyle,
  AIExtractedEntities,
  AICatalogGenerateResponse,
  AIPricingResponse
} from '../types';
import { SAMPLE_VOICE_PROMPTS, CRAFT_CATEGORIES } from '../mockData';
import { speakText } from '../utils/speech';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Camera,
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  Sliders,
  DollarSign,
  Package,
  Layers,
  Upload,
  Info,
  Tag,
  Eye,
  X,
  Languages,
  Sparkle
} from 'lucide-react';

interface AIProductStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductCreated: (newProduct: Partial<Product>) => void;
  artisanId: string;
  artisanName: string;
  artisanLocation: string;
  language: 'hi' | 'en';
}

export const AIProductStudioModal: React.FC<AIProductStudioModalProps> = ({
  isOpen,
  onClose,
  onProductCreated,
  artisanId,
  artisanName,
  artisanLocation,
  language
}) => {
  if (!isOpen) return null;

  const isHi = language === 'hi';
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1: Image Studio State
  const [selectedImage, setSelectedImage] = useState<string>(SAMPLE_VOICE_PROMPTS[0].imageUrl);
  const [backgroundStyle, setBackgroundStyle] = useState<BackgroundStyle>('studio_white');
  const [isEnhancingImage, setIsEnhancingImage] = useState(false);
  const [imageEnhanceData, setImageEnhanceData] = useState<any>(null);

  // Step 2: Voice & Description State
  const [isRecording, setIsRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState(SAMPLE_VOICE_PROMPTS[0].transcript);
  const [isExtractingEntities, setIsExtractingEntities] = useState(false);
  const [extractedEntities, setExtractedEntities] = useState<AIExtractedEntities | null>(null);

  // Step 3: Multilingual Catalog State
  const [isGeneratingCatalog, setIsGeneratingCatalog] = useState(false);
  const [catalogData, setCatalogData] = useState<AICatalogGenerateResponse | null>(null);
  const [catalogLanguageTab, setCatalogLanguageTab] = useState<'hi' | 'en'>('hi');

  // Step 4: Dynamic Pricing State
  const [isCalculatingPricing, setIsCalculatingPricing] = useState(false);
  const [pricingData, setPricingData] = useState<AIPricingResponse | null>(null);
  const [customPrice, setCustomPrice] = useState<number>(550);
  const [rawMaterialCost, setRawMaterialCost] = useState<number>(180);
  const [laborHours, setLaborHours] = useState<number>(14);
  const [laborRate, setLaborRate] = useState<number>(55);

  // Step 5: Inventory & Review State
  const [quantity, setQuantity] = useState<number | string>(50);
  const [lowStockThreshold, setLowStockThreshold] = useState<number | string>(10);
  const [minBulkOrderQuantity, setMinBulkOrderQuantity] = useState<number | string>(15);
  const [bulkDiscountPercentage, setBulkDiscountPercentage] = useState<number | string>(12);
  const [isPublishing, setIsPublishing] = useState(false);

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);

  // Initialize Web Speech Recognition if available
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = isHi ? 'hi-IN' : 'en-IN';

      recognition.onresult = (event: any) => {
        let interim = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setVoiceTranscript(prev => (prev ? prev + ' ' + finalTranscript : finalTranscript));
        }
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, [isHi]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      // If Web Speech API not supported on this device, toggle simulation
      setIsRecording(!isRecording);
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Speech start error:', err);
        setIsRecording(true);
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setVoiceTranscript('');
      };
      reader.readAsDataURL(file);
    }
  };

  // Step 1: Trigger Image Enhancement
  const handleEnhanceImage = async () => {
    setIsEnhancingImage(true);
    try {
      const res = await fetch('/api/ai/enhance-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          backgroundStyle,
          productHint: 'Handcrafted artisan item'
        })
      });
      const data = await res.json();
      if (data.success) {
        setImageEnhanceData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEnhancingImage(false);
    }
  };

  // Step 2: Trigger AI NLP Extraction
  const handleExtractEntities = async () => {
    setIsExtractingEntities(true);
    try {
      const res = await fetch('/api/ai/transcribe-and-extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: voiceTranscript,
          language: isHi ? 'hi' : 'en'
        })
      });
      const data = await res.json();
      if (data.success && data.extracted) {
        setExtractedEntities(data.extracted);
        setRawMaterialCost(data.extracted.estimatedRawMaterialCost || 200);
        setLaborHours(data.extracted.estimatedLaborHours || 12);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExtractingEntities(false);
    }
  };

  // Step 3: Trigger Catalog Generation
  const handleGenerateCatalog = async () => {
    setIsGeneratingCatalog(true);
    try {
      const res = await fetch('/api/ai/generate-catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: extractedEntities?.productName || 'Handmade Artisan Item',
          materials: extractedEntities?.materials || ['Natural Bamboo', 'Clay'],
          dimensions: extractedEntities?.dimensions || '12" x 8"',
          craftType: extractedEntities?.category || 'Handicrafts',
          voiceTranscript,
          category: extractedEntities?.category || 'Handicrafts'
        })
      });
      const data = await res.json();
      if (data.success && data.catalog) {
        setCatalogData(data.catalog);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingCatalog(false);
    }
  };

  // Step 4: Trigger Dynamic Pricing Prediction
  const handleCalculatePricing = async () => {
    setIsCalculatingPricing(true);
    try {
      const res = await fetch('/api/ai/suggest-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: extractedEntities?.category || 'Handicrafts',
          materials: extractedEntities?.materials || ['Natural Materials'],
          rawMaterialCost,
          laborHours,
          laborHourlyRate: laborRate,
          productionDays: 2,
          artisanExperienceYears: 15,
          imageBase64: selectedImage
        })
      });
      const data = await res.json();
      if (data.success && data.pricing) {
        setPricingData(data.pricing);
        setCustomPrice(data.pricing.suggestedPrice);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCalculatingPricing(false);
    }
  };

  // Step Progress Click
  const handleGoToStep = async (step: 1 | 2 | 3 | 4 | 5) => {
    if (step === 2 && !extractedEntities && voiceTranscript) {
      handleExtractEntities();
    }
    if (step === 3 && !catalogData) {
      handleGenerateCatalog();
    }
    if (step === 4 && !pricingData) {
      handleCalculatePricing();
    }
    setCurrentStep(step);
  };

  // Final Publish Action
  const handlePublishListing = async () => {
    setIsPublishing(true);
    try {
      let cloudinaryUrl = selectedImage;

      // Upload to backend if it's a base64 image
      if (selectedImage.startsWith('data:image')) {
        try {
          // Fetch signature from backend
          const sigRes = await fetch('http://localhost:3000/api/cloudinary-signature');
          const sigData = await sigRes.json();
          
          if (!sigData.signature) throw new Error('Failed to get upload signature');

          const formData = new FormData();
          formData.append('file', selectedImage); // Cloudinary accepts Data URI directly
          formData.append('api_key', sigData.api_key);
          formData.append('timestamp', sigData.timestamp);
          formData.append('signature', sigData.signature);
          formData.append('folder', 'karigarai');

          // Upload directly to Cloudinary from browser
          const response = await fetch(`https://api.cloudinary.com/v1_1/${sigData.cloud_name}/image/upload`, {
            method: 'POST',
            body: formData,
          });
          const data = await response.json();
          if (data.secure_url) {
            cloudinaryUrl = data.secure_url;
          }
        } catch (uploadErr) {
          console.error("Failed to upload product image", uploadErr);
        }
      }

      const newProductPayload: Partial<Product> = {
        artisanId,
        artisanName,
        artisanPhone: '+91 98261 44520',
        artisanLocation: artisanLocation || 'Kondagaon, Bastar, Chhattisgarh',
        artisanState: 'Chhattisgarh',
        craftCluster: 'Bastar & Kondagaon Craft Cluster',
        name: catalogData?.englishTitle || extractedEntities?.productName || 'Handcrafted Artisan Craft',
        hindiName: catalogData?.hindiTitle || extractedEntities?.productHindiName || 'हस्तनिर्मित शिल्प',
        shortDescription: catalogData?.englishShortDescription || 'Handmade by traditional artisans.',
        hindiShortDescription: catalogData?.hindiShortDescription || 'पारंपरिक भारतीय कारीगरों द्वारा हस्तनिर्मित।',
        description: catalogData?.englishDetailedDescription || 'Authentic artisan product.',
        hindiDescription: catalogData?.hindiDetailedDescription || 'प्रामाणिक कारीगर उत्पाद।',
        category: extractedEntities?.category || catalogData?.category || 'Handicrafts',
        subcategory: extractedEntities?.subcategory || catalogData?.subcategory || 'Artisan Decor',
        materials: extractedEntities?.materials || ['Handcrafted Natural Fibers'],
        dimensions: extractedEntities?.dimensions || '12" x 8"',
        weight: extractedEntities?.weight || '500 grams',
        productionTime: extractedEntities?.productionTime || '2 days',
        handmadeStatus: true,
        originalImage: cloudinaryUrl,
        enhancedImage: cloudinaryUrl,
        selectedBackground: backgroundStyle,
        imageGallery: [cloudinaryUrl],
        price: customPrice,
        suggestedPrice: pricingData?.suggestedPrice || customPrice,
        suggestedPriceRange: pricingData?.recommendedRange
          ? {
              min: pricingData.recommendedRange.min,
              max: pricingData.recommendedRange.max,
              confidence: pricingData.confidence || 'High',
              rationale: pricingData.explanation || 'Market and labor benchmark pricing.',
              costBreakdown: {
                rawMaterialCost,
                laborHours,
                laborHourlyRate: laborRate,
                craftPremium: Math.round(customPrice * 0.2),
                platformBenchmark: customPrice + 100
              }
            }
          : {
              min: Math.round(customPrice * 0.9),
              max: Math.round(customPrice * 1.15),
              confidence: 'High',
              rationale: 'Cost-plus fair artisan labor formulation.',
              costBreakdown: {
                rawMaterialCost,
                laborHours,
                laborHourlyRate: laborRate,
                craftPremium: 150,
                platformBenchmark: customPrice + 50
              }
            },
        quantity,
        reservedQuantity: 0,
        soldQuantity: 0,
        minBulkOrderQuantity,
        bulkDiscountPercentage,
        lowStockThreshold,
        status: 'published',
        tags: catalogData?.tags || ['Handmade', 'VocalForLocal', 'Artisan'],
        seoKeywords: catalogData?.seoKeywords || ['indian handicraft', 'buy artisan bulk']
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductPayload)
      });
      const data = await res.json();

      if (data.success) {
        try {
          // Trigger celebratory confetti
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          console.warn('Confetti error:', e);
        }

        try {
          // Speech announcement
          if (isHi) {
            speakText('बधाई हो! आपका उत्पाद सफलतापूर्वक बाज़ार में प्रकाशित हो गया है।', 'hi');
          } else {
            speakText('Congratulations! Your product catalog is now published live on the marketplace.', 'en');
          }
        } catch (e) {
          console.warn('Speech error:', e);
        }

        onProductCreated(data.product);
        onClose();
      }
    } catch (err) {
      console.error('Publish error:', err);
    } finally {
      setIsPublishing(false);
    }
  };

  const stepLabels = [
    { num: 1, titleEn: 'AI Photo Studio', titleHi: '1. फोटो स्टूडियो' },
    { num: 2, titleEn: 'Voice Description', titleHi: '2. बोलकर बताएं' },
    { num: 3, titleEn: 'Bilingual Catalog', titleHi: '3. द्विभाषी कैटलॉग' },
    { num: 4, titleEn: 'AI Smart Pricing', titleHi: '4. सही मूल्य निर्धारण' },
    { num: 5, titleEn: 'Review & Publish', titleHi: '5. समीक्षा व प्रकाशन' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white/95 backdrop-blur-xl w-full max-w-4xl rounded-3xl shadow-2xl shadow-slate-950/20 border border-slate-200/80 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-slate-900/95 backdrop-blur-md text-white px-6 py-4 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">
                  {isHi ? 'AI जादूई कैटलॉग स्टूडियो' : 'KarigarAI Smart Catalog Studio'}
                </h2>
                <span className="bg-teal-500/20 text-teal-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-teal-500/30">
                  {isHi ? 'आसान 5 चरण' : '5-Step Guided'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {isHi
                  ? 'फोटो लें, आवाज़ से बताएं — AI बाकी काम स्वयं करेगा!'
                  : 'Snap a photo, describe by voice — AI handles descriptions, translations & pricing!'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Navigation Progress Bar */}
        <div className="bg-slate-50/80 backdrop-blur-xs border-b border-slate-200/80 px-4 py-3">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {stepLabels.map(s => {
              const isActive = currentStep === s.num;
              const isDone = currentStep > s.num;
              return (
                <button
                  key={s.num}
                  onClick={() => handleGoToStep(s.num as any)}
                  className={`flex flex-col items-center p-2 rounded-xl text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-teal-600 text-white font-semibold shadow-xs'
                      : isDone
                      ? 'bg-teal-50/90 text-teal-900 font-medium hover:bg-teal-100/90 border border-teal-200/80 shadow-2xs'
                      : 'text-slate-500 hover:bg-slate-200/50'
                  }`}
                >
                  <div className="flex items-center justify-center w-5 h-5 rounded-full text-[11px] mb-1 font-bold">
                    {isDone ? <CheckCircle2 className="w-4 h-4 text-teal-600" /> : s.num}
                  </div>
                  <span className="text-[10px] sm:text-xs truncate w-full">
                    {isHi ? s.titleHi : s.titleEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* ========================================================
              STEP 1: AI IMAGE STUDIO & ENHANCEMENT
             ======================================================== */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-teal-600" />
                    {isHi ? 'चरण 1: उत्पाद की फोटो चुनें या लें' : 'Step 1: Capture or Select Product Photo'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isHi
                      ? 'AI अपने आप रोशनी सुधारेगा, पृष्ठभूमि हटाएगा और स्टूडियो जैसा लुक देगा।'
                      : 'AI enhances lighting, removes background clutter, and creates studio-grade imagery.'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    speakText(
                      isHi
                        ? 'कृपया अपने उत्पाद की फोटो चुनें या नीचे दिए गए नमूनों में से एक चुनें।'
                        : 'Please choose or snap a product photo.',
                      isHi ? 'hi' : 'en'
                    )
                  }
                  className="p-2 rounded-xl text-teal-700 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/80 cursor-pointer shadow-2xs"
                  title="Listen instructions"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-3 mb-6">
                <label className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl hover:bg-teal-700 cursor-pointer shadow-md transition-all active:scale-95 text-sm font-medium border border-teal-500/20">
                  <Upload className="w-4 h-4" />
                  {isHi ? 'फोटो अपलोड करें' : 'Upload Photo'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-900 cursor-pointer shadow-md transition-all active:scale-95 text-sm font-medium border border-slate-700">
                  <Camera className="w-4 h-4 text-teal-400" />
                  {isHi ? 'कैमरा से खींचें' : 'Capture Photo'}
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>

              {/* Sample Craft Presets */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  {isHi ? 'या, त्वरित नमूना क्राफ्ट चुनें (Or, Choose Quick Preset):' : 'Or, Choose Quick Artisan Sample:'}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    {
                      name: 'बाँस टोकरी',
                      en: 'Bamboo Basket',
                      img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80',
                      promptIdx: 0
                    },
                    {
                      name: 'ब्लू पॉटरी',
                      en: 'Blue Pottery',
                      img: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80',
                      promptIdx: 1
                    },
                    {
                      name: 'ढोकरा ब्रास',
                      en: 'Dhokra Brass',
                      img: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
                      promptIdx: 2
                    },
                    {
                      name: 'सिल्क दुपट्टा',
                      en: 'Silk Dupatta',
                      img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
                      promptIdx: 0
                    },
                    {
                      name: 'चन्नापटना खिलौना',
                      en: 'Wooden Toy',
                      img: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&auto=format&fit=crop&q=80',
                      promptIdx: 2
                    },
                    {
                      name: 'टेराकोटा दीया',
                      en: 'Terracotta Diya',
                      img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80',
                      promptIdx: 1
                    }
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedImage(preset.img);
                        if (SAMPLE_VOICE_PROMPTS[preset.promptIdx]) {
                          setVoiceTranscript(SAMPLE_VOICE_PROMPTS[preset.promptIdx].transcript);
                        }
                      }}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all p-0.5 cursor-pointer text-left bg-white/85 backdrop-blur-xs shadow-xs ${
                        selectedImage === preset.img
                          ? 'border-teal-600 ring-2 ring-teal-600/30'
                          : 'border-slate-200/70 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={preset.img}
                        alt={preset.name}
                        className="w-full h-16 sm:h-20 object-cover rounded-lg"
                      />
                      <div className="p-1 text-[10px] font-medium text-slate-800 truncate">
                        {isHi ? preset.name : preset.en}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Photo Preview & AI Background Selector */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/80 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/70 shadow-xs">
                {/* Left: Current Image Preview with Background filter */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      {isHi ? 'AI स्टूडियो दृश्य (Preview):' : 'AI Studio Output View:'}
                    </span>
                    <span className="text-[11px] bg-teal-100/90 text-teal-800 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 border border-teal-200/60 shadow-2xs">
                      <Sparkles className="w-3 h-3 text-teal-600" />
                      {isHi ? 'AI एन्हांस्ड' : 'AI Enhanced'}
                    </span>
                  </div>

                  <div
                    className={`relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border flex items-center justify-center transition-all ${
                      backgroundStyle === 'studio_white'
                        ? 'bg-white shadow-inner border-slate-200'
                        : backgroundStyle === 'warm_ambient'
                        ? 'bg-gradient-to-br from-slate-100 to-teal-50/60 border-teal-100'
                        : backgroundStyle === 'minimal_lifestyle'
                        ? 'bg-gradient-to-tr from-slate-200 via-slate-100 to-teal-50 border-slate-200'
                        : 'bg-slate-200 border-slate-300'
                    }`}
                  >
                    <img
                      src={selectedImage}
                      alt="Artisan Craft"
                      className="max-h-full max-w-full object-contain p-2 drop-shadow-md transition-transform hover:scale-105"
                    />

                    {isEnhancingImage && (
                      <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2">
                        <RefreshCw className="w-8 h-8 text-teal-400 animate-spin" />
                        <span className="text-xs font-medium">
                          {isHi ? 'AI फोटो को स्टूडियो जैसा बना रहा है...' : 'AI enhancing studio lighting & background...'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Studio Background Presets & Upload Controls */}
                <div className="space-y-4 flex flex-col justify-between">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-2">
                      {isHi ? 'बैकग्राउंड शैली चुनें (Background Mode):' : 'Select AI Studio Backdrop:'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          id: 'studio_white',
                          nameHi: 'स्टूडियो व्हाइट (व्हाइट बैकड्रॉप)',
                          nameEn: 'Pure Studio White',
                          descHi: 'ई-कॉमर्स मानक',
                          descEn: 'E-commerce Standard'
                        },
                        {
                          id: 'warm_ambient',
                          nameHi: 'वार्म एम्बिएंट (सॉफ्ट रोशनी)',
                          nameEn: 'Warm Ambient Glow',
                          descHi: 'हस्तशिल्प हेतु उत्तम',
                          descEn: 'Best for Handicrafts'
                        },
                        {
                          id: 'minimal_lifestyle',
                          nameHi: 'लाइफस्टाइल मंचन',
                          nameEn: 'Minimal Lifestyle',
                          descHi: 'घरेलू सज्जा लुक',
                          descEn: 'Home Decor Setting'
                        },
                        {
                          id: 'original',
                          nameHi: 'मूल फोटो (Original)',
                          nameEn: 'Original Unaltered',
                          descHi: 'बिना बदलाव के',
                          descEn: 'Raw Photo'
                        }
                      ].map(bg => (
                        <button
                          key={bg.id}
                          onClick={() => setBackgroundStyle(bg.id as BackgroundStyle)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            backgroundStyle === bg.id
                              ? 'border-teal-600 bg-teal-50/90 backdrop-blur-xs text-teal-900 font-semibold ring-1 ring-teal-600/40 shadow-xs'
                              : 'border-slate-200/80 bg-white/85 backdrop-blur-xs hover:border-slate-300 text-slate-700 shadow-2xs'
                          }`}
                        >
                          <div className="text-xs">{isHi ? bg.nameHi : bg.nameEn}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{isHi ? bg.descHi : bg.descEn}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quality & AI Action */}
                  <div className="bg-teal-50/80 backdrop-blur-xs p-4 rounded-xl border border-teal-200/80 space-y-2 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-teal-900">
                      <Sparkles className="w-4 h-4 text-teal-600" />
                      <span>{isHi ? 'AI ऑटो-क्रॉप और लाइटिंग फिक्स' : 'AI Auto-Centering & Lighting Correction'}</span>
                    </div>
                    <p className="text-[11px] text-teal-800/90 leading-relaxed">
                      {isHi
                        ? 'धुंधली रोशनी को स्वतः साफ़ किया जाता है ताकि उत्पाद ई-कॉमर्स और बड़े निर्यातकों को आकर्षित करे।'
                        : 'Shadows removed, saturation balanced, and centered automatically for B2B export standards.'}
                    </p>

                    <button
                      onClick={handleEnhanceImage}
                      disabled={isEnhancingImage}
                      className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2.5 rounded-xl transition-colors cursor-pointer shadow-xs"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isEnhancingImage ? 'animate-spin' : ''}`} />
                      <span>{isHi ? 'AI फिर से प्रोसेस करें' : 'Re-run AI Vision Enhancement'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              STEP 2: VOICE DESCRIPTION & NLP EXTRACTION
             ======================================================== */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Mic className="w-5 h-5 text-teal-600" />
                    {isHi ? 'चरण 2: अपनी आवाज़ में उत्पाद का विवरण दें' : 'Step 2: Describe Product by Voice'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isHi
                      ? 'माइक दबाएं और हिंदी या अपनी भाषा में बोलें। AI सामग्री, नाप और समय स्वयं निकाल लेगा!'
                      : 'Speak naturally in Hindi or regional language. AI extracts materials, dimensions, and craft technique.'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    speakText(
                      isHi
                        ? 'माइक बटन दबाएं और बताएं कि यह क्या है, किस सामग्री से बना है और इसे बनाने में कितना समय लगता है।'
                        : 'Press the mic button and describe your craft.',
                      isHi ? 'hi' : 'en'
                    )
                  }
                  className="p-2 rounded-xl text-teal-700 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/80 cursor-pointer shadow-2xs"
                  title="Listen instructions"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Voice Recording Interactive Unit */}
              <div className="bg-slate-900/95 backdrop-blur-md text-white p-6 rounded-3xl shadow-xl shadow-slate-950/20 border border-slate-800/80 space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={toggleRecording}
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-all cursor-pointer ${
                        isRecording
                          ? 'bg-rose-500 text-white animate-bounce ring-4 ring-rose-400/40'
                          : 'bg-teal-600 hover:bg-teal-500 text-white ring-4 ring-teal-500/30'
                      }`}
                    >
                      {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                    </button>
                    <div>
                      <div className="text-sm font-bold text-teal-300">
                        {isRecording
                          ? isHi
                            ? 'सुन रहा हूँ... बोलिए (Recording Audio...)'
                            : 'Listening... Speak your craft details'
                          : isHi
                          ? 'बोलने के लिए माइक दबाएं'
                          : 'Press Mic to Record Voice'}
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {isHi ? 'उदाहरण: "यह 12 इंच की बाँस की टोकरी है..."' : 'e.g. "This is a 14 inch handwoven basket..."'}
                      </p>
                    </div>
                  </div>

                  {/* Speech Waveform Simulation */}
                  {isRecording && (
                    <div className="flex items-center gap-1.5 h-8">
                      <span className="w-1.5 bg-teal-400 rounded-full animate-pulse h-6" />
                      <span className="w-1.5 bg-teal-300 rounded-full animate-pulse h-8" />
                      <span className="w-1.5 bg-teal-400 rounded-full animate-pulse h-4" />
                      <span className="w-1.5 bg-teal-200 rounded-full animate-pulse h-7" />
                      <span className="w-1.5 bg-teal-400 rounded-full animate-pulse h-5" />
                    </div>
                  )}
                </div>

                {/* Live Transcript Box */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    {isHi ? 'आवाज़ से प्राप्त टेक्स्ट (Speech Transcript):' : 'Spoken Voice Transcript:'}
                  </label>
                  <textarea
                    value={voiceTranscript}
                    onChange={e => setVoiceTranscript(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-800/90 backdrop-blur-xs border border-slate-700/80 rounded-2xl p-3.5 text-xs sm:text-sm text-slate-100 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-hidden"
                    placeholder="यहाँ आवाज़ से बोला गया विवरण दिखाई देगा..."
                  />
                </div>

                {/* Pre-recorded sample audio notes for quick testing */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800/80">
                  <span className="text-[11px] text-slate-400">{isHi ? 'या नमूना आवाज़ चुनें:' : 'Or choose sample voice note:'}</span>
                  {SAMPLE_VOICE_PROMPTS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setVoiceTranscript(p.transcript);
                        handleExtractEntities();
                      }}
                      className="bg-slate-800/90 backdrop-blur-xs hover:bg-slate-700 text-teal-300 text-[11px] px-3 py-1 rounded-lg border border-slate-700/80 transition-colors cursor-pointer"
                    >
                      🗣️ {p.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Extraction Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleExtractEntities}
                  disabled={isExtractingEntities || !voiceTranscript.trim()}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
                >
                  <Sparkles className={`w-4 h-4 ${isExtractingEntities ? 'animate-spin' : ''}`} />
                  <span>
                    {isExtractingEntities
                      ? isHi
                        ? 'AI जानकारी निकाल रहा है...'
                        : 'AI Extracting Details...'
                      : isHi
                      ? 'AI से उत्पाद जानकारी निकालें (Extract Entities)'
                      : 'Extract Craft Entities via AI'}
                  </span>
                </button>
              </div>

              {/* Extracted Specifications Card */}
              {extractedEntities && (
                <div className="bg-teal-50/80 backdrop-blur-xs p-5 rounded-2xl border border-teal-200/80 space-y-3 shadow-sm shadow-teal-900/5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-600" />
                      {isHi ? 'AI द्वारा निकाली गई विशिष्टताएँ:' : 'AI-Extracted Craft Specifications:'}
                    </span>
                    <span className="text-[11px] bg-teal-200/80 text-teal-900 font-semibold px-2.5 py-0.5 rounded-full border border-teal-300/60 shadow-2xs">
                      {extractedEntities.category}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-white/85 backdrop-blur-xs p-3 rounded-xl border border-teal-100/80 shadow-2xs">
                      <span className="text-slate-500 text-[10px] block">{isHi ? 'उत्पाद नाम' : 'Product Name'}</span>
                      <span className="font-semibold text-slate-900 mt-0.5 block">{extractedEntities.productName}</span>
                    </div>
                    <div className="bg-white/85 backdrop-blur-xs p-3 rounded-xl border border-teal-100/80 shadow-2xs">
                      <span className="text-slate-500 text-[10px] block">{isHi ? 'सामग्री (Materials)' : 'Materials'}</span>
                      <span className="font-semibold text-slate-900 mt-0.5 block">
                        {Array.isArray(extractedEntities.materials)
                          ? extractedEntities.materials.join(', ')
                          : extractedEntities.materials}
                      </span>
                    </div>
                    <div className="bg-white/85 backdrop-blur-xs p-3 rounded-xl border border-teal-100/80 shadow-2xs">
                      <span className="text-slate-500 text-[10px] block">{isHi ? 'आकार / नाप (Dimensions)' : 'Dimensions'}</span>
                      <span className="font-semibold text-slate-900 mt-0.5 block">{extractedEntities.dimensions}</span>
                    </div>
                    <div className="bg-white/85 backdrop-blur-xs p-3 rounded-xl border border-teal-100/80 shadow-2xs">
                      <span className="text-slate-500 text-[10px] block">{isHi ? 'निर्माण समय (Prod. Time)' : 'Production Time'}</span>
                      <span className="font-semibold text-slate-900 mt-0.5 block">{extractedEntities.productionTime}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              STEP 3: MULTILINGUAL AUTO-CATALOGER
             ======================================================== */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Languages className="w-5 h-5 text-teal-600" />
                    {isHi ? 'चरण 3: द्विभाषी कैटलॉग निर्माण (Hindi + English)' : 'Step 3: Multilingual Auto-Catalog'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isHi
                      ? 'AI ने व्यावसायिक हिंदी और अंग्रेजी कैटलॉग, बुलेट पॉइंट्स और SEO टैग्स तैयार किए हैं।'
                      : 'AI generated high-converting Hindi & English titles, bullet points, and SEO metadata.'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    speakText(
                      isHi
                        ? 'यहाँ आपका द्विभाषी कैटलॉग तैयार है। आप इसे सुन भी सकते हैं।'
                        : 'Your professional bilingual catalog is ready.',
                      isHi ? 'hi' : 'en'
                    )
                  }
                  className="p-2 rounded-xl text-teal-700 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/80 cursor-pointer shadow-2xs"
                  title="Listen instructions"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Language Switcher Tab */}
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCatalogLanguageTab('hi')}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      catalogLanguageTab === 'hi'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/80'
                    }`}
                  >
                    🇮🇳 हिन्दी कैटलॉग (Hindi)
                  </button>
                  <button
                    onClick={() => setCatalogLanguageTab('en')}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      catalogLanguageTab === 'en'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/80'
                    }`}
                  >
                    🌐 Global English Catalog
                  </button>
                </div>

                <button
                  onClick={handleGenerateCatalog}
                  disabled={isGeneratingCatalog}
                  className="flex items-center gap-1.5 text-xs text-teal-700 hover:text-teal-900 font-medium cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingCatalog ? 'animate-spin' : ''}`} />
                  <span>{isHi ? 'फिर से जनरेट करें' : 'Regenerate'}</span>
                </button>
              </div>

              {/* Catalog Card Display */}
              <div className="bg-slate-50/80 backdrop-blur-xs p-6 rounded-3xl border border-slate-200/70 space-y-4 shadow-sm shadow-slate-200/50">
                {catalogLanguageTab === 'hi' ? (
                  /* Hindi Catalog Content */
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-teal-800 tracking-wider">
                          हिन्दी शीर्षक (Hindi Title)
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-0.5">
                          {catalogData?.hindiTitle || extractedEntities?.productHindiName || 'हस्तनिर्मित पारंपरिक भारतीय शिल्प'}
                        </h4>
                      </div>
                      <button
                        onClick={() =>
                          speakText(
                            catalogData?.hindiShortDescription || catalogData?.hindiTitle || 'हस्तनिर्मित उत्पाद',
                            'hi'
                          )
                        }
                        className="flex items-center gap-1 bg-teal-100/90 hover:bg-teal-200/90 text-teal-900 text-xs px-3 py-1 rounded-xl transition-colors cursor-pointer shadow-2xs border border-teal-200/60"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-teal-700" />
                        <span>सुनें</span>
                      </button>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500">संक्षिप्त विवरण (Short Pitch)</span>
                      <p className="text-xs text-slate-700 mt-1 leading-relaxed bg-white/85 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-200/70 shadow-2xs">
                        {catalogData?.hindiShortDescription ||
                          'कुशल ग्रामीण कारीगरों द्वारा पारंपरिक तकनीकों से तैयार किया गया प्रामाणिक हस्तशिल्प।'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500">मुख्य विशेषताएँ (Key Features)</span>
                      <ul className="mt-1 space-y-1.5">
                        {(catalogData?.bulletFeaturesHi || [
                          '100% प्रमाणित भारतीय कारीगरों द्वारा हस्तनिर्मित',
                          'पर्यावरण-अनुकूल प्राकृतिक कच्चा माल',
                          'विशिष्ट पारंपरिक शिल्प कौशल और उच्च गुणवत्ता',
                          'कारीगर समूह से सीधे उपलब्ध'
                        ]).map((f, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs text-slate-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  /* English Catalog Content */
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-teal-800 tracking-wider">
                          English Marketplace Title
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-0.5">
                          {catalogData?.englishTitle || extractedEntities?.productName || 'Handcrafted Traditional Indian Artisan Craft'}
                        </h4>
                      </div>
                      <button
                        onClick={() =>
                          speakText(
                            catalogData?.englishShortDescription || catalogData?.englishTitle || 'Handcrafted item',
                            'en'
                          )
                        }
                        className="flex items-center gap-1 bg-teal-100/90 hover:bg-teal-200/90 text-teal-900 text-xs px-3 py-1 rounded-xl transition-colors cursor-pointer shadow-2xs border border-teal-200/60"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-teal-700" />
                        <span>Listen</span>
                      </button>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500">Commercial Description</span>
                      <p className="text-xs text-slate-700 mt-1 leading-relaxed bg-white/85 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-200/70 shadow-2xs">
                        {catalogData?.englishShortDescription ||
                          'Authentic handcrafted piece crafted by master artisans using time-tested heritage techniques.'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500">Export Highlights</span>
                      <ul className="mt-1 space-y-1.5">
                        {(catalogData?.bulletFeaturesEn || [
                          '100% Handcrafted by certified Indian artisans',
                          'Sustainably sourced natural materials',
                          'Unique heirloom quality with GI-grade craftsmanship',
                          'Direct from artisan cluster — fair trade certified'
                        ]).map((f, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs text-slate-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Auto SEO Tags */}
                <div className="pt-3 border-t border-slate-200/70">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1.5">
                    {isHi ? 'खोज और बाज़ार टैग्स (SEO & Market Tags)' : 'SEO & Marketplace Discovery Tags'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(catalogData?.tags || ['Handmade In India', 'Vocal For Local', 'GI Certified', 'Artisan Cluster']).map(
                      (tag, i) => (
                        <span
                          key={i}
                          className="bg-teal-50/90 text-teal-900 text-[11px] px-3 py-0.5 rounded-lg font-medium border border-teal-200/80 shadow-2xs"
                        >
                          #{tag}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              STEP 4: DYNAMIC AI PRICING ASSISTANT
             ======================================================== */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-teal-600" />
                    {isHi ? 'चरण 4: AI मूल्य निर्धारण सहायक' : 'Step 4: AI Dynamic Pricing Assistant'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isHi
                      ? 'सामग्री, मेहनत के घंटे और बाज़ार दरों के आधार पर निष्पक्ष और लाभदायक मूल्य सुझाव।'
                      : 'Data-driven price recommendations factoring materials, artisan labor hours, and B2B benchmarks.'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    speakText(
                      isHi
                        ? 'AI ने आपके कच्चे माल और मेहनत के घंटों के आधार पर उचित मूल्य सुझाया है।'
                        : 'AI has calculated a fair market selling price.',
                      isHi ? 'hi' : 'en'
                    )
                  }
                  className="p-2 rounded-xl text-teal-700 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/80 cursor-pointer shadow-2xs"
                  title="Listen instructions"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Price Suggestion Hero Banner */}
              <div className="bg-slate-900/95 backdrop-blur-md text-white p-6 rounded-3xl shadow-xl shadow-slate-950/20 border border-slate-800/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-teal-300 font-semibold">
                      {isHi ? 'AI अनुशंसित विक्रय मूल्य (Suggested Price)' : 'AI Recommended Selling Price'}
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-white">
                        ₹{pricingData?.suggestedPrice || customPrice}
                      </span>
                      <span className="text-xs text-slate-300">
                        {isHi ? 'प्रति इकाई (per unit)' : 'per unit'}
                      </span>
                    </div>
                    <div className="text-xs text-teal-200 mt-1 flex items-center gap-2">
                      <span>{isHi ? 'अनुशंसित सीमा:' : 'Recommended Range:'}</span>
                      <span className="font-bold">
                        ₹{pricingData?.recommendedRange.min || Math.round(customPrice * 0.9)} – ₹
                        {pricingData?.recommendedRange.max || Math.round(customPrice * 1.18)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-800/80 backdrop-blur-xs p-4 rounded-2xl border border-slate-700/80 sm:max-w-xs shadow-xs">
                    <span className="text-[10px] uppercase font-bold text-teal-300 block mb-1">
                      {isHi ? 'AI मूल्य निर्धारण का आधार' : 'AI Price Rationale'}
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {isHi
                        ? pricingData?.explanationHindi ||
                          'कच्चे माल की लागत, उचित मजदूरी और शिल्प कला के आधार पर तय किया गया।'
                        : pricingData?.explanation ||
                          'Derived from material cost, fair artisan hourly rate, and market comparison benchmarks.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cost Inputs & Sliders */}
              <div className="bg-slate-50/80 backdrop-blur-xs p-5 rounded-3xl border border-slate-200/70 space-y-4 shadow-sm shadow-slate-200/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    {isHi ? 'लागत घटक समायोजित करें (Adjust Cost Factors):' : 'Adjust Cost & Labor Breakdown:'}
                  </span>
                  <button
                    onClick={handleCalculatePricing}
                    disabled={isCalculatingPricing}
                    className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-900 font-semibold cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCalculatingPricing ? 'animate-spin' : ''}`} />
                    <span>{isHi ? 'कीमत अपडेट करें' : 'Recalculate'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Raw Material Cost */}
                  <div className="bg-white/85 backdrop-blur-xs p-4 rounded-2xl border border-slate-200/70 space-y-1 shadow-2xs">
                    <label className="text-[11px] font-semibold text-slate-600 block">
                      {isHi ? 'कच्चा माल लागत (₹ Material)' : 'Raw Material Cost (₹)'}
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">₹</span>
                      <input
                        type="number"
                        value={rawMaterialCost}
                        onChange={e => setRawMaterialCost(Number(e.target.value))}
                        className="w-full bg-slate-50/90 border border-slate-300/80 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Labor Hours */}
                  <div className="bg-white/85 backdrop-blur-xs p-4 rounded-2xl border border-slate-200/70 space-y-1 shadow-2xs">
                    <label className="text-[11px] font-semibold text-slate-600 block">
                      {isHi ? 'कारीगर मेहनत (घंटे / Hours)' : 'Artisan Labor (Hours)'}
                    </label>
                    <input
                      type="number"
                      value={laborHours}
                      onChange={e => setLaborHours(Number(e.target.value))}
                      className="w-full bg-slate-50/90 border border-slate-300/80 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                    />
                  </div>

                  {/* Custom Selling Price */}
                  <div className="bg-white/85 backdrop-blur-xs p-4 rounded-2xl border border-teal-300 ring-2 ring-teal-600/30 space-y-1 shadow-2xs">
                    <label className="text-[11px] font-bold text-teal-900 block">
                      {isHi ? 'आपका अंतिम मूल्य (Your Price ₹)' : 'Final Listing Price (₹)'}
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-teal-700 font-bold">₹</span>
                      <input
                        type="number"
                        value={customPrice}
                        onChange={e => setCustomPrice(Number(e.target.value))}
                        className="w-full bg-teal-50/90 border border-teal-300 rounded-xl px-3 py-1.5 text-xs font-bold text-teal-950"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              STEP 5: INVENTORY & FINAL PUBLISH
             ======================================================== */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Package className="w-5 h-5 text-teal-600" />
                    {isHi ? 'चरण 5: स्टॉक प्रबंधन व बाज़ार में प्रकाशन' : 'Step 5: Inventory & Live Publishing'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isHi
                      ? 'उपलब्ध संख्या और थोक छूट सेट करें, फिर सीधे राष्ट्रीय बाज़ार में प्रकाशित करें।'
                      : 'Set available inventory quantities, bulk order minimums, and launch your listing.'}
                  </p>
                </div>
                <button
                  onClick={() =>
                    speakText(
                      isHi
                        ? 'अपनी उपलब्ध मात्रा दर्ज करें और प्रकाशित करें बटन दबाएं।'
                        : 'Review inventory and click publish.',
                      isHi ? 'hi' : 'en'
                    )
                  }
                  className="p-2 rounded-xl text-teal-700 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/80 cursor-pointer shadow-2xs"
                  title="Listen instructions"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Final Summary Card Preview */}
              <div className="bg-slate-50/80 backdrop-blur-xs p-5 rounded-3xl border border-slate-200/70 flex flex-col sm:flex-row items-center gap-4 shadow-sm shadow-slate-200/50">
                <img
                  src={selectedImage}
                  alt="Product"
                  className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-2xl border border-slate-200/80 shadow-xs"
                />
                <div className="flex-1 space-y-1">
                  <span className="text-[10px] bg-teal-100/90 text-teal-800 px-2.5 py-0.5 rounded-full font-semibold border border-teal-200/60 shadow-2xs">
                    {extractedEntities?.category || 'Handicrafts'}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">
                    {isHi
                      ? catalogData?.hindiTitle || extractedEntities?.productHindiName
                      : catalogData?.englishTitle || extractedEntities?.productName}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {isHi ? catalogData?.hindiShortDescription : catalogData?.englishShortDescription}
                  </p>
                  <div className="text-sm font-extrabold text-teal-700 pt-1">
                    ₹{customPrice} <span className="text-[11px] font-normal text-slate-500">/ unit</span>
                  </div>
                </div>
              </div>

              {/* Inventory Settings Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/85 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/70 space-y-1.5 shadow-sm shadow-slate-200/40">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isHi ? 'उपलब्ध स्टॉक मात्रा (Available Quantity):' : 'Available Inventory Stock:'}
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={e => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50/90 border border-slate-300/80 rounded-xl p-2.5 text-xs font-bold text-slate-800"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {isHi ? 'वर्तमान में बिक्री हेतु तैयार इकाइयां' : 'Units currently ready for dispatch'}
                  </span>
                </div>

                <div className="bg-white/85 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/70 space-y-1.5 shadow-sm shadow-slate-200/40">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isHi ? 'कम स्टॉक चेतावनी सीमा (Low Stock Alert):' : 'Low Stock Alert Threshold:'}
                  </label>
                  <input
                    type="number"
                    value={lowStockThreshold}
                    onChange={e => setLowStockThreshold(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50/90 border border-slate-300/80 rounded-xl p-2.5 text-xs font-bold text-slate-800"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {isHi ? 'इस स्तर पर SMS/अलर्ट भेजा जाएगा' : 'Threshold to trigger reorder notification'}
                  </span>
                </div>

                <div className="bg-white/85 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/70 space-y-1.5 shadow-sm shadow-slate-200/40">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isHi ? 'न्यूनतम थोक ऑर्डर संख्या (Min. B2B Bulk Units):' : 'Min Bulk Order Quantity (B2B):'}
                  </label>
                  <input
                    type="number"
                    value={minBulkOrderQuantity}
                    onChange={e => setMinBulkOrderQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50/90 border border-slate-300/80 rounded-xl p-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div className="bg-white/85 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/70 space-y-1.5 shadow-sm shadow-slate-200/40">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {isHi ? 'थोक छूट प्रतिशत (Bulk Discount %):' : 'Wholesale Bulk Discount (%):'}
                  </label>
                  <input
                    type="number"
                    value={bulkDiscountPercentage}
                    onChange={e => setBulkDiscountPercentage(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-slate-50/90 border border-slate-300/80 rounded-xl p-2.5 text-xs font-bold text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="bg-slate-50/80 backdrop-blur-xs border-t border-slate-200/80 px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => {
              if (currentStep > 1) {
                handleGoToStep((currentStep - 1) as any);
              } else {
                onClose();
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{currentStep === 1 ? (isHi ? 'रद्द करें' : 'Cancel') : isHi ? 'पिछला' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-2">
            {currentStep < 5 ? (
              <button
                onClick={() => handleGoToStep((currentStep + 1) as any)}
                className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
              >
                <span>{isHi ? 'आगे बढ़ें' : 'Next Step'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handlePublishListing}
                disabled={isPublishing}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-teal-200" />
                <span>
                  {isPublishing
                    ? isHi
                      ? 'बाज़ार में प्रकाशित हो रहा है...'
                      : 'Publishing to Marketplace...'
                    : isHi
                    ? '✨ बाज़ार में लाइव प्रकाशित करें'
                    : '✨ Publish Live to B2B Marketplace'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
