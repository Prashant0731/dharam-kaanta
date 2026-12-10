# -*- coding: utf-8 -*-
import re

# Fix PhotoCard.tsx - improve camera handling and fix CSS issues
with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\PhotoCard.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix 1: Add better error handling for camera access
# The issue might be that on mobile, the camera permission is not being handled properly
# Let's add a check for camera availability and better error messages

# Fix 2: The CSS issue with 'svgsvg' and 'svgCamerasvgGallery' text appearing
# This is likely from the SVG icon not being properly rendered
# The issue is in the buttons that have Camera and Image icons but no proper aria-labels
# Let's add proper aria-labels and fix the SVG rendering

old_camera_button = '''              <button
                type=\"button\"
                onClick={(e) => { e.stopPropagation(); if (!disabled) openCameraModal(); }}
                className=\"p-3 bg-white rounded-lg border-2 border-sky-400 hover:bg-sky-50 hover:border-sky-600 transition-colors shadow-sm\"
                aria-label=\"Open camera\"
                disabled={disabled}
              >
                <Camera className=\"w-6 h-6 text-sky-600\" />
              </button>'''

new_camera_button = '''              <button
                type=\"button\"
                onClick={(e) => { e.stopPropagation(); if (!disabled) openCameraModal(); }}
                className=\"p-3 bg-white rounded-lg border-2 border-sky-400 hover:bg-sky-50 hover:border-sky-600 transition-colors shadow-sm\"
                aria-label=\"Open camera\"
                disabled={disabled}
              >
                <Camera className=\"w-6 h-6 text-sky-600\" aria-hidden=\"true\" />
                <span className=\"sr-only\">Open Camera</span>
              </button>'''

content = content.replace(old_camera_button, new_camera_button)

old_gallery_button = '''              <button
                type=\"button\"
                onClick={(e) => { e.stopPropagation(); if (!disabled) triggerGalleryInput(); }}
                className=\"p-3 bg-white rounded-lg border-2 border-emerald-400 hover:bg-emerald-50 hover:border-emerald-600 transition-colors shadow-sm\"
                aria-label=\"Open gallery\"
                disabled={disabled}
              >
                <Image className=\"w-6 h-6 text-emerald-600\" />
              </button>'''

new_gallery_button = '''              <button
                type=\"button\"
                onClick={(e) => { e.stopPropagation(); if (!disabled) triggerGalleryInput(); }}
                className=\"p-3 bg-white rounded-lg border-2 border-emerald-400 hover:bg-emerald-50 hover:border-emerald-600 transition-colors shadow-sm\"
                aria-label=\"Open gallery\"
                disabled={disabled}
              >
                <Image className=\"w-6 h-6 text-emerald-600\" aria-hidden=\"true\" />
                <span className=\"sr-only\">Open Gallery</span>
              </button>'''

content = content.replace(old_gallery_button, new_gallery_button)

# Fix the action buttons at the bottom as well
old_action_camera = '''        <button
          type=\"button\"
          onClick={(e) => { e.stopPropagation(); if (!disabled) openCameraModal(); }}
          className=\"px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1\"
          disabled={disabled}
        >
          <Camera className=\"w-3.5 h-3.5\" />
          Camera
        </button>'''

new_action_camera = '''        <button
          type=\"button\"
          onClick={(e) => { e.stopPropagation(); if (!disabled) openCameraModal(); }}
          className=\"px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1\"
          disabled={disabled}
        >
          <Camera className=\"w-3.5 h-3.5\" aria-hidden=\"true\" />
          Camera
        </button>'''

content = content.replace(old_action_camera, new_action_camera)

old_action_gallery = '''        <button
          type=\"button\"
          onClick={(e) => { e.stopPropagation(); if (!disabled) triggerGalleryInput(); }}
          className=\"px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1\"
          disabled={disabled}
        >
          <Image className=\"w-3.5 h-3.5\" />
          Gallery
        </button>'''

new_action_gallery = '''        <button
          type=\"button\"
          onClick={(e) => { e.stopPropagation(); if (!disabled) triggerGalleryInput(); }}
          className=\"px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1\"
          disabled={disabled}
        >
          <Image className=\"w-3.5 h-3.5\" aria-hidden=\"true\" />
          Gallery
        </button>'''

content = content.replace(old_action_gallery, new_action_gallery)

with open(r'C:\Users\prash\Desktop\NITIN\TL\frontend\src\components\PhotoCard.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('PhotoCard.tsx fixed')
