import { SlipData } from '../types';

// Load image from base64 data URL
function loadImageAsync(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Generate print slip as PNG using canvas
export async function generateSlipPNG(data: SlipData): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }
  
  // High DPI for quality
  const dpr = window.devicePixelRatio || 2;
  const width = 1200;
  const height = 1600;
  
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(dpr, dpr);
  
  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  
  let y = 20;
  
  // Header
  ctx.fillStyle = '#041f54';
  ctx.fillRect(0, 0, width, 80);
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(data.settings.title.toUpperCase(), width / 2, 42);
  
  ctx.font = 'bold 14px Arial';
  ctx.fillText(data.settings.subtitle, width / 2, 64);
  
  y = 100;
  
  // Subtitle
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 18px Arial';
  ctx.fillText('VEHICLE WEIGHT REPORT', width / 2, y);
  y += 30;
  
  // Details table
  const rows = [
    { label: 'Invoice No.', value: data.invoiceNo },
    { label: 'Date', value: data.date },
    { label: 'Time', value: data.time },
    { label: 'Vehicle No.', value: data.vehicleNo },
    { label: 'Party Name', value: data.partyName || '-' },
    { label: 'Material', value: data.material || '-' },
    { label: 'Gross Weight', value: data.gross.toLocaleString() + ' KG' },
    { label: 'Tare Weight', value: data.tare.toLocaleString() + ' KG' },
    { label: 'Net Weight', value: data.net.toLocaleString() + ' KG' },
    { label: 'Operator', value: data.operator },
  ];
  
  ctx.font = '14px Arial';
  const labelX = 80;
  const valueX = 350;
  const rowHeight = 30;
  
  rows.forEach((row, i) => {
    if (i === 8) { // Net weight row - highlight
      ctx.fillStyle = '#e8f5e9';
      ctx.fillRect(60, y - 5, width - 120, rowHeight);
      ctx.fillStyle = '#2e7d32';
      ctx.font = 'bold 16px Arial';
    } else {
      ctx.fillStyle = i % 2 === 0 ? '#f5f5f5' : '#ffffff';
      ctx.fillRect(60, y - 5, width - 120, rowHeight);
      ctx.fillStyle = '#000000';
      ctx.font = '14px Arial';
    }
    
    ctx.textAlign = 'left';
    ctx.fillText(row.label, labelX, y + 10);
    ctx.fillText(':', labelX + 200, y + 10);
    ctx.font = 'bold 14px Arial';
    ctx.fillText(row.value, valueX, y + 10);
    ctx.font = '14px Arial';
    y += rowHeight;
  });
  
  y += 20;
  
  // Photos section title
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('VEHICLE & WEIGHT PHOTOS', width / 2, y);
  y += 30;
  
  // Load all 3 photos
  const [imgVeh, imgGross, imgTare] = await Promise.all([
    loadImageAsync(data.photos.vehicle),
    loadImageAsync(data.photos.gross),
    loadImageAsync(data.photos.tare),
  ]);
  
  const photos: (HTMLImageElement | null)[] = [imgVeh, imgGross, imgTare];
  const photoLabels = ['VEHICLE PHOTO', 'GROSS WEIGHT PHOTO', 'TARE WEIGHT PHOTO'];
  const boxW = 340;
  const boxH = 280;
  const startX = 60;
  const gap = 30;
  
  for (let i = 0; i < 3; i++) {
    const boxX = startX + i * (boxW + gap);
    const boxY = y;
    
    // Box border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    
    // Label
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(photoLabels[i], boxX + boxW / 2, boxY + 24);
    
    // Photo area
    const photoX = boxX + 10;
    const photoY = boxY + 35;
    const photoW = boxW - 20;
    const photoH = boxH - 45;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    
    const img = photos[i];
    if (img) {
      // Draw image with aspect ratio preservation (contain)
      const scale = Math.min(photoW / img.width, photoH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const drawX = photoX + (photoW - drawW) / 2;
      const drawY = photoY + (photoH - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else {
      // No photo placeholder
      ctx.fillStyle = '#999999';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('No Photo Attached', photoX + photoW / 2, photoY + photoH / 2);
    }
  }
  
  y += boxH + 40;
  
  // Signatures
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Driver Signature', 80, y);
  
  ctx.textAlign = 'right';
  ctx.fillText('Operator: ' + data.operator, width - 80, y);
  
  y += 40;
  ctx.textAlign = 'left';
  ctx.fillText('____________________', 80, y);
  ctx.textAlign = 'right';
  ctx.fillText('____________________', width - 80, y);
  
  // Return as data URL
  return canvas.toDataURL('image/png');
}

// Download the slip PNG
export async function downloadSlipPNG(data: SlipData): Promise<void> {
  const dataUrl = await generateSlipPNG(data);
  const link = document.createElement('a');
  link.download = 'Slip_' + (data.invoiceNo || 'Report') + '_' + (data.vehicleNo || 'Vehicle') + '.png';
  link.href = dataUrl;
  link.click();
}
