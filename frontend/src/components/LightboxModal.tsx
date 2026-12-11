import { FC, useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  photos: Array<{ label: string; src: string }>;
  initialIndex?: number;
}

// Make openLightbox globally accessible
declare global {
  interface Window {
    openLightbox: (photos: Array<{ label: string; src: string }>, index?: number) => void;
  }
}

export const LightboxModal: FC<LightboxModalProps> = ({ 
  isOpen, 
  onClose, 
  photos, 
  initialIndex: _initialIndex = 0 
}) => {
  if (!isOpen || photos.length === 0) return null;

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Make openLightbox globally available for PhotoCard and other components
  useEffect(() => {
    window.openLightbox = (_newPhotos: Array<{ label: string; src: string }>, _newIndex?: number) => {
      // This will be handled by the parent component's state
      // The parent should manage the lightbox state
    };
  }, []);

  return (
    <div className="lightbox-overlay active" onClick={onClose}>
      <div className="lightbox-content lightbox-cards" onClick={e => e.stopPropagation()}>
        <div className="lightbox-header">
          <h3>Photos ({photos.length})</h3>
          <button
            onClick={onClose}
            className="lightbox-close"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="lightbox-grid">
          {photos.filter(p => p.src).map((photo, index) => (
            <div key={index} className="lightbox-card">
              <div className="lightbox-card-label">{photo.label}</div>
              <img
                src={photo.src}
                alt={photo.label}
                className="lightbox-card-image"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
