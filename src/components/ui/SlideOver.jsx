import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const SlideOver = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  width = "max-w-xl", // "max-w-md", "max-w-xl", "max-w-2xl"
}) => {
  const contentRef = useRef(null);

  // Lock scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      contentRef.current?.scrollTo({ top: 0 });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 h-dvh overflow-hidden">
      <div className="absolute inset-0 h-full overflow-hidden">
        {/* Blur backdrop overlay */}
        <div 
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px] transition-opacity duration-300 animate-fade-in" 
        />

        <div className="fixed inset-y-0 right-0 flex h-dvh max-w-full pl-0 sm:pl-10">
          {/* Main Slide Panel */}
          <div className={cn(
            "flex h-full max-h-dvh w-screen flex-col overflow-hidden bg-white shadow-hover border-l border-border animate-slide-over-in",
            width
          )}>
            
            {/* Header */}
            <div className="px-6 py-5 border-b border-border bg-slate-50/50 flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-base font-heading text-text-primary">{title}</h3>
                {subtitle && (
                  <p className="text-xs text-text-secondary">{subtitle}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-radius-sm text-text-muted hover:text-text-primary hover:bg-slate-100 transition-all focus:outline-none"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content Body - Scrollable */}
            <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 space-y-6">
              {children}
            </div>

          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SlideOver;
