
import React, { useState, useRef } from 'react';
import { Camera, Download, RefreshCw, Smartphone, Heart, MessageCircle, Send, Bookmark } from 'lucide-react';
import { transformToStartupPersona } from './geminiService';
import { ProcessingState, TransformationResult } from './types';

const App: React.FC = () => {
  const [images, setImages] = useState<TransformationResult>({
    originalUrl: '',
    generatedUrl: null,
  });
  const [status, setStatus] = useState<ProcessingState>({
    isProcessing: false,
    error: null,
    progressMessage: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImages({ originalUrl: result, generatedUrl: null });
        processImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string) => {
    setStatus({ isProcessing: true, error: null, progressMessage: 'Analyzing face and designing your persona...' });
    try {
      const transformed = await transformToStartupPersona(base64);
      setImages(prev => ({ ...prev, generatedUrl: transformed }));
      setStatus({ isProcessing: false, error: null, progressMessage: 'Transformation complete!' });
    } catch (err: any) {
      setStatus({ isProcessing: false, error: err.message || 'Something went wrong', progressMessage: '' });
    }
  };

  const handleDownload = () => {
    if (images.generatedUrl) {
      const link = document.createElement('a');
      link.href = images.generatedUrl;
      link.download = 'startup-persona.png';
      link.click();
    }
  };

  const reset = () => {
    setImages({ originalUrl: '', generatedUrl: null });
    setStatus({ isProcessing: false, error: null, progressMessage: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center">
      {/* Navbar */}
      <nav className="w-full max-w-md bg-white border-b border-gray-200 sticky top-0 z-50 px-4 h-14 flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight italic">StartupPersona</h1>
        <div className="flex gap-4">
          <Heart size={24} className="text-gray-700" />
          <Send size={24} className="text-gray-700" />
        </div>
      </nav>

      <main className="w-full max-w-md p-4 space-y-6 pb-24">
        {!images.originalUrl ? (
          <div className="flex flex-col items-center justify-center space-y-6 mt-12">
            <div className="w-24 h-24 rounded-full instagram-gradient flex items-center justify-center shadow-lg transform transition-transform hover:scale-105 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <Camera size={40} color="white" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">Elevate Your Profile</h2>
              <p className="text-gray-500 mt-2">Upload a photo to transform into a high-end IT startup founder style.</p>
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-8 rounded-lg shadow-md transition-all active:scale-95"
            >
              Select from Gallery
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Feed Style Container */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-sm overflow-hidden">
              {/* Header */}
              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full instagram-gradient p-[2px]">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                       <span className="text-[10px] font-bold">ME</span>
                    </div>
                  </div>
                  <span className="font-semibold text-sm">your_persona</span>
                </div>
                <button onClick={reset} className="text-blue-500 text-xs font-semibold">New Post</button>
              </div>

              {/* Main Image Area */}
              <div className="relative aspect-square bg-black flex items-center justify-center">
                {status.isProcessing ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-10 text-white p-6 text-center">
                    <RefreshCw className="animate-spin mb-4" size={48} />
                    <p className="font-medium animate-pulse">{status.progressMessage}</p>
                  </div>
                ) : null}

                {images.generatedUrl ? (
                  <img 
                    src={images.generatedUrl} 
                    alt="Generated Persona" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img 
                    src={images.originalUrl} 
                    alt="Original Photo" 
                    className={`w-full h-full object-cover ${status.isProcessing ? 'opacity-50' : ''}`}
                  />
                )}
              </div>

              {/* Actions */}
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-4">
                    <Heart size={24} className="hover:text-red-500 cursor-pointer" />
                    <MessageCircle size={24} className="hover:text-gray-400 cursor-pointer" />
                    <Send size={24} className="hover:text-gray-400 cursor-pointer" />
                  </div>
                  <Bookmark size={24} className="hover:text-yellow-500 cursor-pointer" />
                </div>
                
                <div className="text-sm">
                  <span className="font-bold mr-2">your_persona</span>
                  <span className="text-gray-800">
                    {status.isProcessing ? 'Optimizing for the unicorn startup life...' : 
                     images.generatedUrl ? 'Fresh off the tech campus! 🚀 #ITStartup #BusinessCasual #CEO' : 
                     'Awaiting the transformation...'}
                  </span>
                </div>

                {status.error && (
                  <div className="text-red-500 text-xs p-2 bg-red-50 rounded">
                    {status.error}
                  </div>
                )}
              </div>
            </div>

            {/* Download Button */}
            {images.generatedUrl && (
              <button 
                onClick={handleDownload}
                className="w-full bg-black text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
              >
                <Download size={20} />
                Download Persona
              </button>
            )}
          </div>
        )}
      </main>

      {/* Footer Navigation */}
      <footer className="w-full max-w-md bg-white border-t border-gray-200 fixed bottom-0 px-8 py-3 flex justify-between items-center h-16">
        <Smartphone size={28} className="text-gray-900" />
        <div className="w-7 h-7 bg-gray-200 rounded-sm"></div>
        <div className="w-8 h-8 rounded-full border border-gray-300 overflow-hidden">
           <img src="https://picsum.photos/100" alt="avatar" />
        </div>
      </footer>
    </div>
  );
};

export default App;
