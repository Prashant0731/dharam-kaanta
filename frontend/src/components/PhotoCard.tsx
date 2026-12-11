import { FC, useState, useRef, MouseEvent, ChangeEvent } from 'react';
import { Camera, Image, X, Maximize2 } from 'lucide-react';
import { clsx } from 'clsx';
import { compressImage, validateImageFile } from '../services/image';
import { CameraModal, CameraModalMethods } from './CameraModal';

interface PhotoCardProps {
  value: string;
  onChange: (base64: string) => void;
  label: string;
  disabled?: boolean;
  onOpenLightbox?: (photos: Array<{ label: string; src: string }>, index: number) => void;
  allPhotos?: Array<{ label: string; src: string }>;
  photoIndex?: number;
}

export const PhotoCard: FC<PhotoCardProps> = ({ 
  value, 
  onChange, 
  label,
  disabled = false,
  onOpenLightbox,
  allPhotos,
  photoIndex = 0
}) => {
  const [preview, setPreview] = useState<string | null>(value || null);
  const [compressing, setCompressing] = useState(false);
  const [showRemove, setShowRemove] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const cameraModalRef = useRef<CameraModalMethods>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = async (file: File) => {
    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    setCompressing(true);
    try {
      const compressed = await compressImage(file);
      setPreview(compressed);
      onChange(compressed);
    } catch (error) {
      console.error('Compression failed:', error);
      alert('Failed to compress image');
    } finally {
      setCompressing(false);
    }
  };

  const triggerGalleryInput = () => galleryInputRef.current?.click();

  const openCameraModal = () => {
    setShowCameraModal(true);
    // Call startCamera with user gesture context (for iOS Safari)
    setTimeout(() => {
      cameraModalRef.current?.start();
    }, 0);
  };

  const handleCameraCapture = (base64: string) => {
    setPreview(base64);
    onChange(base64);
    setShowCameraModal(false);
  };

  const clearPhoto = (e: MouseEvent) => {
    e.stopPropagation();
    if (!disabled) {
      setPreview(null);
      onChange('');
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const handlePreviewClick = () => {
    if (!disabled && preview && onOpenLightbox && allPhotos) {
      onOpenLightbox(allPhotos, photoIndex);
    }
  };

  return (
    <div 
      ref={cardRef}
      className={clsx(
        'border border-sky-300 rounded-lg overflow-hidden bg-white flex flex-col',
        'shadow-sm transition-shadow hover:shadow-md',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      )}
      onMouseEnter={() => setShowRemove(true)}
      onMouseLeave={() => setShowRemove(false)}
      onClick={handlePreviewClick}
    >
      {/* Camera input */}
      <input
        ref={cameraInputRef}
        type='file'
        accept='image/*'
        capture='environment'
        hidden
        onChange={(e: ChangeEvent<HTMLInputElement>) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        disabled={disabled}
      />
      {/* Gallery input */}
      <input
        ref={galleryInputRef}
        type='file'
        accept='image/*'
        hidden
        onChange={(e: ChangeEvent<HTMLInputElement>) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        disabled={disabled}
      />
      
      {/* Card Header */}
      <div className='bg-gradient-to-r from-navy-deep to-navy-mid text-white px-3 py-2 flex items-center justify-between'>
        <span className='font-semibold text-sm'>{label}</span>
        <div className='flex items-center gap-1'>
          {preview && showRemove && !disabled && (
            <button
              onClick={clearPhoto}
              className='bg-white/20 border-none text-white w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center hover:bg-white/30 transition-colors'
              aria-label='Remove photo'
            >
              <X className='w-3 h-3' aria-hidden='true' />
            </button>
          )}
          {preview && !disabled && (
            <button
              onClick={(e) => { e.stopPropagation(); handlePreviewClick(); }}
              className='bg-white/20 border-none text-white w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center hover:bg-white/30 transition-colors'
              aria-label='View full size'
              title='View full size'
            >
              <Maximize2 className='w-3 h-3' aria-hidden='true' />
            </button>
          )}
        </div>
      </div>

      {/* Photo Preview - compact height for better visibility of action buttons */}
      <div className='relative h-20 bg-slate-50 flex items-center justify-center overflow-hidden p-1 min-h-[140px]'>
        {preview ? ( 
          <>  
            <img 
              src={preview} 
              alt={label}
              className='w-full h-full object-contain bg-white cursor-zoom-in'
            />
            {compressing && (
              <div className='absolute inset-0 bg-black/50 flex items-center justify-center'>
                <div className='animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent' />
              </div>
            )}
          </>  
        ) : (
          <div className='flex flex-col items-center gap-2 text-slate-500 p-2 text-center'>
            <div className='flex gap-2' onClick={(e) => e.stopPropagation()}>
              <button
                type='button'
                onClick={(e) => { e.stopPropagation(); if (!disabled) openCameraModal(); }}
                className='p-3 bg-white rounded-lg border-2 border-sky-400 hover:bg-sky-50 hover:border-sky-600 transition-colors shadow-sm'
                aria-label='Open camera'
                disabled={disabled}
              >
                <Camera className='w-6 h-6 text-sky-600' aria-hidden='true' />
                <span className='sr-only'>Open Camera</span>
              </button>
              <button
                type='button'
                onClick={(e) => { e.stopPropagation(); if (!disabled) triggerGalleryInput(); }}
                className='p-3 bg-white rounded-lg border-2 border-emerald-400 hover:bg-emerald-50 hover:border-emerald-600 transition-colors shadow-sm'
                aria-label='Open gallery'
                disabled={disabled}
              >
                <Image className='w-6 h-6 text-emerald-600' aria-hidden='true' />
                <span className='sr-only'>Open Gallery</span>
              </button>
            </div>
            <span className='text-sm font-medium'>Tap to capture</span>
          </div>
        )}
      </div>

      {/* Photo Actions */}
      <div className='grid grid-cols-2 gap-2 p-2 bg-slate-50 border-t border-slate-200'>
        <button
          type='button'
          onClick={(e) => { e.stopPropagation(); if (!disabled) openCameraModal(); }}
          className='px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1'
          disabled={disabled}
        >
          <Camera className='w-3.5 h-3.5' aria-hidden='true' />
          Camera
        </button>
        <button
          type='button'
          onClick={(e) => { e.stopPropagation(); if (!disabled) triggerGalleryInput(); }}
          className='px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1'
          disabled={disabled}
        >
          <Image className='w-3.5 h-3.5' aria-hidden='true' />
          Gallery
        </button>
      </div>

      {/* Camera Modal */}
      <CameraModal
        ref={cameraModalRef}
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onCapture={handleCameraCapture}
        title={label}
      />
    </div>
  );
};
