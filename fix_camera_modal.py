# -*- coding: utf-8 -*-
import re

# Fix CameraModal.tsx - improve camera handling for mobile
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\CameraModal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Improve the getUserMedia constraints for better mobile compatibility
old_constraints = '''      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });'''

new_constraints = '''      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode, 
          width: { ideal: 1280, min: 640 }, 
          height: { ideal: 720, min: 480 },
          frameRate: { ideal: 30, min: 15 }
        },
        audio: false,
      });'''

content = content.replace(old_constraints, new_constraints)

# Also add better error handling for camera not available
old_catch = '''    } catch (err) {
      console.error('Camera access denied:', err);
      alert('Camera access denied. Please allow camera permission.');
      onClose();
    }'''

new_catch = '''    } catch (err) {
      console.error('Camera access error:', err);
      let errorMessage = 'Camera access denied. Please allow camera permission.';
      if (err instanceof DOMException) {
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          errorMessage = 'No camera found on this device.';
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMessage = 'Camera permission denied. Please allow camera access in browser settings.';
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          errorMessage = 'Camera is in use by another application.';
        } else if (err.name === 'OverconstrainedError') {
          errorMessage = 'Camera does not support the requested resolution.';
        }
      }
      alert(errorMessage);
      onClose();
    }'''

content = content.replace(old_catch, new_catch)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\CameraModal.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('CameraModal.tsx fixed')
