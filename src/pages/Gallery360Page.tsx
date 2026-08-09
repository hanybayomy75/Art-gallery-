import React, { useState, useEffect, useRef } from 'react';
import { Globe, ArrowRight, RefreshCw, Maximize2, Share2, Info, Sparkles, ShieldCheck } from 'lucide-react';

interface Gallery360PageProps {
  artworkId?: string;
  onNavigateHome: () => void;
  onNavigateGallery: () => void;
}

export const Gallery360Page: React.FC<Gallery360PageProps> = ({
  artworkId,
  onNavigateHome,
  onNavigateGallery
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Determine target URL for 360 App on Hercules
  const BASE_360_URL = 'https://art-gallery-360-115776.onhercules.app';
  
  let targetUrl = BASE_360_URL;
  if (artworkId) {
    targetUrl = `${BASE_360_URL}/artwork/${artworkId}`;
  }

  useEffect(() => {
    // Update document title for 360 section
    document.title = artworkId 
      ? `عمل فني 360 درجة | معرض الفنون`
      : `🌐 صور 360 التفاعلية | معرض الفنون`;
  }, [artworkId]);

  const handleRefresh = () => {
    setIsLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const toggleFullscreen = () => {
    if (iframeRef.current) {
      if (iframeRef.current.requestFullscreen) {
        iframeRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div className="h-[calc(100vh-65px)] bg-[var(--bg-app)] text-slate-800 dark:text-slate-100 flex flex-col dir-rtl overflow-hidden">
      {/* Header Banner for 360 Section (Compact) */}
      <div className="bg-[var(--bg-card)] border-b border-[var(--border-card)] shadow-xs py-1.5 px-3 sm:px-4 transition-colors duration-200 shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          
          {/* Left / Main info */}
          <div className="flex items-center gap-2">
            <button
              onClick={onNavigateGallery}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all flex items-center gap-1 text-xs font-bold"
              title="الرجوع للمعرض الرئيسي"
            >
              <ArrowRight className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span className="hidden sm:inline">العودة</span>
            </button>

            <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] text-white flex items-center justify-center shadow-xs">
                <Globe className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  🌐 صور 360
                </h1>
                <span className="hidden md:inline-flex px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Hercules Engine
                </span>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleRefresh}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all flex items-center gap-1"
              title="تحديث صفحة 360"
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">تحديث</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all flex items-center gap-1"
              title="عرض ملء الشاشة للـ 360 Viewer"
            >
              <Maximize2 className="w-3 h-3 text-[var(--color-primary)]" />
              <span className="hidden sm:inline">ملء الشاشة</span>
            </button>

            <button
              onClick={handleShare}
              className="px-2.5 py-1 rounded-lg bg-[var(--color-primary)] text-white text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1 shadow-xs"
            >
              <Share2 className="w-3 h-3" />
              <span>{copied ? 'تم النسخ!' : 'مشاركة'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Container for 360 Embedded Application */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-1 sm:px-2 py-1 flex flex-col">
        <div className="relative w-full h-full flex-1 rounded-xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-card)] shadow-md">
          
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 z-20 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center text-white gap-3 animate-in fade-in">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-3 border-slate-700" />
                <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-[var(--color-primary)] animate-spin" />
              </div>
              <div className="text-center space-y-1">
                <p className="font-bold text-sm flex items-center justify-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[var(--color-primary)]" />
                  جاري تحميل Art Gallery 360...
                </p>
                <p className="text-[11px] text-slate-400">
                  سيرفرات 360 المعتمدة على Hercules
                </p>
              </div>
            </div>
          )}

          {/* Iframe */}
          <iframe
            key={iframeKey}
            ref={iframeRef}
            src={targetUrl}
            title="Art Gallery 360 Application"
            className="w-full h-full border-0 rounded-xl transition-opacity duration-300 bg-transparent"
            style={{ opacity: isLoading ? 0.3 : 1 }}
            onLoad={() => setIsLoading(false)}
            allow="camera; microphone; geolocation; accelerometer; gyroscope; magnetometer; VR; fullscreen"
            allowFullScreen
          />

        </div>
      </div>
    </div>
  );
};
