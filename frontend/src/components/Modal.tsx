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
    sm: 'modal-sm',
    md: '',
    lg: '',
    xl: '',
    full: '',
  };

  return (
    <div 
      className="modal-backdrop open"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        className={clsx(
          'modal-box animate-slide-up',
          sizeClasses[size]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="modal-title" className="modal-title">{title}</h2>
          {showCloseButton && (
            <button
              onClick={onClose}
              className="modal-close-btn"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="modal-body">
          {children}
        </div>
        {footer && (
          <div className="modal-footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// Confirmation Modal - matches reference design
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
    <div className="modal-backdrop open" onClick={onClose}>
      <div className="modal-box modal-sm confirm-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>
        <div className="confirm-buttons">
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
    <div className="modal-backdrop open" style={{"background": "rgba(4, 31, 84, 0.96)"}}>
      <div className="modal-box modal-sm pin-modal" style={{"textAlign": "center"}}>
        <h3 className="pin-modal-title">Weighbridge Locked</h3>
        <p className="pin-modal-hint">Enter 4-digit PIN to unlock (Default PIN: 1234)</p>
        
        <div className="pin-dots" role="img" aria-label={pin.length === 4 ? 'PIN entered' : pin.length + ' of 4 digits entered'}>
          {dots.map((dot, i) => (
            <div
              key={i}
              className={clsx(
                'pin-dot',
                dot ? 'filled' : ''
              )}
            >
              {dot}
            </div>
          ))}
        </div>

        {error && (
          <p className="pin-error">{error}</p>
        )}

        <div className="pin-keypad" role="grid" aria-label="PIN keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="pin-key"
              role="gridcell"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => handleKeyPress('0')}
            className="pin-key pin-key-zero"
            role="gridcell"
          >
            0
          </button>
          <button
            onClick={() => handleKeyPress('backspace')}
            className="pin-key pin-key-backspace"
            role="gridcell"
            aria-label="Backspace"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <button
          onClick={() => onUnlock(pin)}
          disabled={pin.length !== 4}
          className="pin-unlock-btn"
        >
          Unlock System
        </button>
      </div>
    </div>
  );
};
