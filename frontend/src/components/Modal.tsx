import { FC, ReactNode, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  footer?: ReactNode;
}

export const Modal: FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'md',
  showCloseButton = true,
  footer 
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = 'hidden';
      // Focus trap
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
        if (e.key === 'Tab' && modalRef.current) {
          const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];
          
          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
        previousActiveElement.current?.focus();
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'max-w-full mx-4',
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        className={clsx(
          'bg-white rounded-2xl shadow-2xl w-full max-h-[90vh] overflow-hidden animate-slide-up',
          sizeClasses[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-navy-deep to-navy-mid text-white px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 id="modal-title" className="text-lg font-bold">{title}</h2>
          {showCloseButton && (
            <button
              onClick={onClose}
              className="bg-white/20 text-white w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="p-5 overflow-y-auto max-h-[calc(90vh-60px)]">
          {children}
        </div>
        {footer && (
          <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// Confirmation Modal
interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttons: Array<{
    label: string;
    variant?: 'primary' | 'subtle' | 'danger';
    onClick: () => void;
    className?: string;
  }>;
}

export const ConfirmModal: FC<ConfirmModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  message, 
  buttons 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-navy-deep to-navy-mid text-white px-5 py-4 rounded-t-2xl">
          <h2 className="text-lg font-bold">{title}</h2>
        </div>
        <div className="p-5">
          <p className="text-slate-700 text-base">{message}</p>
        </div>
        <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl flex justify-end gap-3">
          {buttons.map((btn, i) => (
            <Button
              key={i}
              variant={btn.variant || 'primary'}
              className={btn.className}
              onClick={() => { btn.onClick(); onClose(); }}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

// PIN Lock Modal
interface PinModalProps {
  isOpen: boolean;
  onUnlock: (pin: string) => void;
  error?: string;
}

export const PinModal: FC<PinModalProps> = ({ isOpen, onUnlock, error }) => {
  const [pin, setPin] = useState('');
  const [dots, setDots] = useState<string[]>(['', '', '', '']);

  const handleKeyPress = (value: string) => {
    if (value === 'backspace') {
      if (pin.length > 0) {
        const newPin = pin.slice(0, -1);
        setPin(newPin);
        setDots(newPin.split('').map(() => '\u2022').concat(Array(4 - newPin.length).fill('')));
      }
    } else if (pin.length < 4 && /^\d$/.test(value)) {
      const newPin = pin + value;
      setPin(newPin);
      setDots(newPin.split('').map(() => '\u2022').concat(Array(4 - newPin.length).fill('')));
      
      if (newPin.length === 4) {
        onUnlock(newPin);
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setDots(['', '', '', '']);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-slide-up">
        <div className="bg-gradient-to-r from-navy-deep to-navy-mid text-white px-5 py-4 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-lg font-bold">System Locked</h2>
        </div>
        <div className="p-6 text-center">
          <p className="text-slate-600 mb-6">Enter 4-digit PIN to unlock</p>
          
          <div className="flex justify-center gap-3 mb-4" role="img" aria-label={pin.length === 4 ? 'PIN entered' : pin.length + ' of 4 digits entered'}>
            {dots.map((dot, i) => (
              <div
                key={i}
                className={clsx(
                  'w-10 h-10 rounded-full border-2 flex items-center justify-center text-2xl font-bold transition-all',
                  dot ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-300'
                )}
              >
                {dot}
              </div>
            ))}
          </div>

          {error && (
            <p className="text-red-600 text-sm font-medium mb-4 min-h-[20px]">{error}</p>
          )}

          <div className="grid grid-cols-3 gap-2 mb-4" role="grid" aria-label="PIN keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                onClick={() => handleKeyPress(num)}
                className="aspect-square bg-white border border-slate-200 rounded-xl text-xl font-bold text-slate-800 hover:bg-slate-50 active:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                role="gridcell"
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => handleKeyPress('0')}
              className="col-span-3 aspect-square bg-white border border-slate-200 rounded-xl text-xl font-bold text-slate-800 hover:bg-slate-50 active:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              role="gridcell"
            >
              0
            </button>
            <button
              onClick={() => handleKeyPress('backspace')}
              className="col-span-3 aspect-square bg-white border border-slate-200 rounded-xl text-xl font-bold text-slate-800 hover:bg-slate-50 active:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-center"
              role="gridcell"
              aria-label="Backspace"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
