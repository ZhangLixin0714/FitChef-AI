import React, { useState, useRef } from 'react';
import { LoadingState } from '../types';

interface IngredientInputProps {
  value: string;
  onChange: (val: string) => void;
  onImageUpload: (file: File) => void;
  loadingState: LoadingState;
}

const IngredientInput: React.FC<IngredientInputProps> = ({ value, onChange, onImageUpload, loadingState }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const isAnalyzing = loadingState === 'analyzing_image';

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
          Step 1: What's in your fridge?
        </label>
        
        {/* Upload Area */}
        <div 
          className={`relative border-2 border-dashed rounded-xl p-6 transition-all duration-200 text-center
            ${dragActive ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300 bg-white hover:border-emerald-400'}
            ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          
          <div className="flex flex-col items-center gap-3">
             <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
                </svg>
             </div>
             <div>
               <p className="text-gray-700 font-medium">Upload a photo of your fridge</p>
               <p className="text-gray-400 text-xs mt-1">or drag and drop here</p>
             </div>
             <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 px-4 py-2 bg-white border border-gray-200 shadow-sm rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
             >
               Select File
             </button>
          </div>

          {isAnalyzing && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-xl">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                <p className="text-sm text-emerald-800 font-medium mt-2">Analyzing ingredients...</p>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center">
            <span className="bg-[#f3f4f6] px-2 text-sm text-gray-500">OR TYPE MANUALLY</span>
            </div>
        </div>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. Chicken breast, broccoli, eggs, tofu, bell peppers..."
          className="w-full p-4 rounded-xl border-gray-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 transition-all text-gray-800"
          rows={3}
        />
      </div>
    </div>
  );
};

export default IngredientInput;
