import React, { useState } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { API_BASE_URL } from '../config';

interface ImageUploadProps {
  currentImageUrl?: string;
  onImageUploaded: (url: string) => void;
  label?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ currentImageUrl, onImageUploaded, label = 'Upload Image' }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError(null);

    try {
      // Fetch signature from backend
      const sigRes = await fetch(`${API_BASE_URL}/api/cloudinary-signature`);
      const sigData = await sigRes.json();
      
      if (!sigData.signature) throw new Error('Failed to get upload signature');

      const formData = new FormData();
      formData.append('file', file);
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
        onImageUploaded(data.secure_url);
      } else {
        setError(data.error || 'Failed to upload image');
      }
    } catch (err: any) {
      setError('An error occurred during upload: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex items-center gap-4">
        {currentImageUrl ? (
          <div className="relative">
            <img src={currentImageUrl} alt="Uploaded preview" className="w-16 h-16 rounded-xl object-cover border-2 border-slate-200" />
            <button
              onClick={() => onImageUploaded('')}
              className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-xs cursor-pointer hover:bg-rose-600"
              title="Remove image"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-300">
            <ImageIcon className="w-6 h-6 text-slate-400" />
          </div>
        )}
        
        <div className="flex-1">
          <label className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            isUploading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 cursor-pointer'
          }`}>
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {isUploading ? 'Uploading...' : 'Choose File'}
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange}
              disabled={isUploading}
            />
          </label>
          {error && <p className="text-[10px] text-rose-500 mt-1 max-w-[200px] leading-tight">{error}</p>}
        </div>
      </div>
    </div>
  );
};
