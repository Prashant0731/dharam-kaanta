import { FC, useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  photos: Array<{ label: string; src: string }>;
  initialIndex?: number;
}

export const LightboxModal: FC<LightboxModalProps> = ({ 
  isOpen, 
  onClose, 
  photos, 
  initialIndex = 0 
}) => {
  if (!isOpen || photos.length === 0) return null;

  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const goToPrev = () => {
    setCurrentIndex(prev => (prev - 1 + photos.length) % photos.length);
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev + 1) % photos.length);
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goToPrev();
      else if (e.key === 'ArrowRight') goToNext();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, photos.length]);

  const currentPhoto = photos[currentIndex];

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-4xl h-[90vh] bg-black rounded-xl overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-navy-deep text-white px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{currentPhoto.label}</h2>
          <div className="flex items-center gap-4">
            <span className="text-slate-300 text-sm">{currentIndex + 1} / {photos.length}</span>
            <button
              onClick={onClose}
              className="bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Viewer */}
        <div className="flex-1 flex items-center justify-center relative overflow-hidden p-4">
          {/* Previous button */}
          {photos.length > 1 && (
            <button
              onClick={goToPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white w-12 h-12 rounded-full flex items-center justify-center transition-colors z-10"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <img
            src={currentPhoto.src}
            alt={currentPhoto.label}
            className="max-w-full max-h-[70vh] object-contain"
            style={{ imageRendering: 'crisp-edges' }}
          />

          {/* Next button */}
          {photos.length > 1 && (
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white w-12 h-12 rounded-full flex items-center justify-center transition-colors z-10"
              aria-label="Next photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Thumbnail Strip */}
        {photos.length > 1 && (
          <div className="bg-slate-900 px-4 py-3 border-t border-slate-800">
            <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Photo thumbnails">
              {photos.map((photo, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={'flex-shrink-0 w-20 h-15 rounded-lg overflow-hidden border-2 transition-all ' + 
                    (index === currentIndex 
                      ? 'border-blue-500 scale-105' 
                      : 'border-slate-700 hover:border-slate-500'
                    )
                  }
                  role="tab"
                  aria-selected={index === currentIndex}
                  aria-label={'View ' + photo.label}
                >
                  <img
                    src={photo.src}
                    alt={photo.label}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
