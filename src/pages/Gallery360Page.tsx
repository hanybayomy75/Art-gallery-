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
    <div className="min-h-screen bg-[var(--bg-app)] text-slate-800 dark:text-slate-100 pb-12 flex flex-col dir-rtl">
      {/* Header Banner for 360 Section */}
      <div className="bg-[var(--bg-card)] border-b border-[var(--border-card)] shadow-xs py-4 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          {/* Left / Main info */}
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateGallery}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs"
              title="الرجوع للمعرض الرئيسي"
            >
              <ArrowRight className="w-4 h-4 text-[var(--color-primary)]" />
              <span className="hidden sm:inline">العودة للمعرض</span>
            </button>

            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-accent)] text-white flex items-center justify-center shadow-md animate-pulse">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold font-serif text-slate-900 dark:text-white">
                    🌐 قسم صور 360 التفاعلية
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Hercules Engine
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تصفح الأعمال بأسلوب البانوراما ورؤية 360 درجة التفاعلية
                </p>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
            <button
              onClick={handleRefresh}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
              title="تحديث صفحة 360"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>تحديث</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
              title="عرض ملء الشاشة للـ 360 Viewer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>ملء الشاشة</span>
            </button>

            <button
              onClick={handleShare}
              className="px-3 py-1.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? 'تم نسخ الرابط!' : 'مشاركة'}</span>
            </button>
          </div>

        </div>

        {/* Guest guidance note */}
        <div className="max-w-7xl mx-auto mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            يمكنك تصفح المعرض والـ 360 Viewer والتكبير والتدوير بحرية كزائر بدون تسجيل دخول. عند الرغبة في التقييم أو إضافة تعليق أو رفع عمل 360 درجة جديد، يرجى استخدام حساب 360 الخاص المتاح داخل القسم.
          </span>
        </div>
      </div>

      {/* Main Container for 360 Embedded Application */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 mt-4 flex-1 w-full flex flex-col">
        <div className="relative w-full flex-1 rounded-2xl overflow-hidden border border-[var(--border-card)] bg-slate-900 shadow-2xl min-h-[680px] h-[calc(100vh-180px)]">
          
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center text-white gap-4 animate-in fade-in">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-slate-700" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[var(--color-primary)] animate-spin" />
                <div className="absolute inset-2 rounded-full border-4 border-transparent border-b-[var(--color-accent)] animate-spin direction-reverse" />
              </div>
              <div className="text-center space-y-1">
                <p className="font-bold text-base flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--color-primary)]" />
                  جاري تحميل منصة Art Gallery 360...
                </p>
                <p className="text-xs text-slate-400">
                  يتم الاتصال بقاعدة وسيرفرات 360 المعتمدة على Hercules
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
            className="w-full h-full border-0 rounded-2xl transition-opacity duration-300"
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
