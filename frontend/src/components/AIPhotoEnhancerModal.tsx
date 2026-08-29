import React, { useState } from 'react';
import { Camera, Upload, X, RefreshCw, Download, Sparkles } from 'lucide-react';
import { API_BASE_URL } from '../config';

interface AIPhotoEnhancerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIPhotoEnhancerModal: React.FC<AIPhotoEnhancerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setEnhancedImage(null); // Reset enhanced image on new upload
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEnhance = async () => {
    if (!selectedImage) return;
    
    setIsEnhancing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/enhance-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          backgroundStyle: 'studio_white',
          productHint: 'Handcrafted artisan item'
        })
      });
      const data = await res.json();
      if (data.success && data.enhancedImage) {
        setEnhancedImage(data.enhancedImage);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownload = () => {
    if (!enhancedImage) return;
    const a = document.createElement('a');
    a.href = enhancedImage;
    a.download = 'professional_product_photo.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Photo Enhancer</h2>
              <p className="text-xs text-slate-500">Transform your raw photo into a professional studio shot</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {!selectedImage ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl p-12 bg-slate-50 text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <Camera className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-700 mb-1">Upload a photo to enhance</h3>
              <p className="text-xs text-slate-500 mb-6">Our AI will remove the background and apply professional studio lighting.</p>
              
              <label className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 cursor-pointer shadow-md transition-all active:scale-95 text-sm font-bold">
                <Upload className="w-4 h-4" />
                Select Photo
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Original Image */}
              <div className="space-y-2">
                <div className="text-sm font-bold text-slate-700 text-center">Original</div>
                <div className="aspect-square bg-slate-100 rounded-2xl overflow-hidden border border-slate-200">
                  <img src={selectedImage} alt="Original" className="w-full h-full object-cover" />
                </div>
                {!enhancedImage && !isEnhancing && (
                   <button onClick={() => setSelectedImage(null)} className="text-xs text-slate-500 hover:text-slate-700 w-full text-center mt-2 cursor-pointer">
                     Choose a different photo
                   </button>
                )}
              </div>

              {/* Enhanced Image */}
              <div className="space-y-2">
                <div className="text-sm font-bold text-slate-700 flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4 text-amber-500" /> AI Enhanced
                </div>
                <div className="aspect-square bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden relative flex items-center justify-center">
                  {enhancedImage ? (
                    <img src={enhancedImage} alt="Enhanced" className="w-full h-full object-contain" />
                  ) : isEnhancing ? (
                    <div className="flex flex-col items-center justify-center text-blue-600 gap-3">
                      <RefreshCw className="w-8 h-8 animate-spin" />
                      <span className="text-xs font-medium text-slate-600">Generating professional photo...</span>
                    </div>
                  ) : (
                    <div className="text-slate-400 text-xs">Awaiting enhancement</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {selectedImage && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
            <button 
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            {!enhancedImage ? (
              <button 
                onClick={handleEnhance}
                disabled={isEnhancing}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md cursor-pointer transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isEnhancing ? (
                  <><RefreshCw className="w-4 h-4 animate-spin" /> Enhancing...</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Enhance Photo</>
                )}
              </button>
            ) : (
              <button 
                onClick={handleDownload}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-bold rounded-xl shadow-md cursor-pointer transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Photo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
