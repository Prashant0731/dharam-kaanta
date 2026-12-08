/**
 * Canvas Image Generation Service
 * Generates demo truck photos and LED meter displays using canvas
 * Matches the reference HTML implementation exactly
 */

// Generate a truck photo with vehicle number overlay
export function generateTruckPhotoPNG(vehicleNo: string): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  const width = 400;
  const height = 300;
  canvas.width = width;
  canvas.height = height;
  
  // Sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.6);
  skyGradient.addColorStop(0, '#1e3a5f');
  skyGradient.addColorStop(0.5, '#2c5f8a');
  skyGradient.addColorStop(1, '#3a7ab5');
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, width, height * 0.65);
  
  // Ground
  const groundGradient = ctx.createLinearGradient(0, height * 0.65, 0, height);
  groundGradient.addColorStop(0, '#2d4a3e');
  groundGradient.addColorStop(1, '#1a2e1f');
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, height * 0.65, width, height * 0.35);
  
  // Road
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, height * 0.72, width, height * 0.15);
  
  // Road lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([40, 30]);
  ctx.beginPath();
  ctx.moveTo(0, height * 0.79);
  ctx.lineTo(width, height * 0.79);
  ctx.stroke();
  ctx.setLineDash([]);
  
  // Truck body
  const truckX = width * 0.15;
  const truckY = height * 0.52;
  const truckW = width * 0.7;
  const truckH = height * 0.28;
  
  // Cab
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(truckX, truckY + truckH * 0.4);
  ctx.lineTo(truckX + truckW * 0.25, truckY + truckH * 0.4);
  ctx.lineTo(truckX + truckW * 0.25, truckY);
  ctx.lineTo(truckX + truckW * 0.15, truckY);
  ctx.lineTo(truckX + truckW * 0.15, truckY + truckH * 0.15);
  ctx.lineTo(truckX, truckY + truckH * 0.15);
  ctx.closePath();
  ctx.fill();
  
  // Cab window
  ctx.fillStyle = '#34495e';
  ctx.fillRect(truckX + truckW * 0.03, truckY + truckH * 0.03, truckW * 0.1, truckH * 0.35);
  
  // Trailer
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(truckX + truckW * 0.25, truckY, truckW * 0.7, truckH);
  
  // Trailer side stripes
  ctx.fillStyle = '#3498db';
  ctx.fillRect(truckX + truckW * 0.25, truckY + truckH * 0.15, truckW * 0.7, truckH * 0.1);
  ctx.fillRect(truckX + truckW * 0.25, truckY + truckH * 0.35, truckW * 0.7, truckH * 0.1);
  
  // Wheels
  const wheelY = truckY + truckH + 5;
  const wheelRadius = 18;
  const wheelPositions = [truckX + truckW * 0.1, truckX + truckW * 0.45, truckX + truckW * 0.65, truckX + truckW * 0.85];
  
  wheelPositions.forEach(wx => {
    // Tire
    ctx.fillStyle = '#0d0d0d';
    ctx.beginPath();
    ctx.arc(wx, wheelY, wheelRadius, 0, Math.PI * 2);
    ctx.fill();
    // Rim
    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath();
    ctx.arc(wx, wheelY, wheelRadius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    // Hub
    ctx.fillStyle = '#85929e';
    ctx.beginPath();
    ctx.arc(wx, wheelY, wheelRadius * 0.25, 0, Math.PI * 2);
    ctx.fill();
  });
  
  // Vehicle number on trailer
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(vehicleNo || 'MH-12-AB-1234', truckX + truckW * 0.6, truckY + truckH * 0.5);
  
  // Headlight
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.arc(truckX, truckY + truckH * 0.65, 6, 0, Math.PI * 2);
  ctx.fill();
  
  // Exhaust
  ctx.fillStyle = '#5d6d7e';
  ctx.fillRect(truckX + truckW * 0.05, truckY - 10, 8, 15);
  
  // Smoke
  ctx.fillStyle = 'rgba(100, 100, 100, 0.3)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(truckX + truckW * 0.05 + 4, truckY - 15 - i * 10, 8 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  
  return canvas.toDataURL('image/png');
}

// Generate LED meter display with weight
export function generateLedMeterPNG(weight: number, label: string = 'GROSS'): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  const width = 480;
  const height = 180;
  canvas.width = width;
  canvas.height = height;
  
  // Background - dark industrial
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  bgGradient.addColorStop(0, '#0a0f1a');
  bgGradient.addColorStop(1, '#051020');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  
  // Outer frame
  ctx.strokeStyle = '#1a3a5c';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, width - 8, height - 8);
  
  // Inner frame
  ctx.strokeStyle = '#0d2a4a';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, width - 20, height - 20);
  
  // LED display background
  const displayX = 20;
  const displayY = 20;
  const displayW = width - 40;
  const displayH = height - 40;
  
  const displayGradient = ctx.createLinearGradient(displayX, displayY, displayX, displayY + displayH);
  displayGradient.addColorStop(0, '#001a00');
  displayGradient.addColorStop(0.5, '#003300');
  displayGradient.addColorStop(1, '#001a00');
  ctx.fillStyle = displayGradient;
  ctx.fillRect(displayX, displayY, displayW, displayH);
  
  // LED grid pattern (subtle)
  ctx.fillStyle = 'rgba(0, 255, 64, 0.02)';
  for (let x = displayX; x < displayX + displayW; x += 8) {
    for (let y = displayY; y < displayY + displayH; y += 8) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
  
  // Label
  ctx.fillStyle = '#00ff40';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, displayX + 20, displayY + 15);
  
  // Weight value - large LED style
  const weightStr = weight.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Glow effect
  ctx.shadowColor = '#00ff40';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#00ff40';
  ctx.fillText(weightStr, width / 2, height / 2 + 5);
  ctx.shadowBlur = 0;
  
  // Unit
  ctx.font = 'bold 18px "Courier New", monospace';
  ctx.fillStyle = '#00cc33';
  ctx.textAlign = 'left';
  ctx.fillText('KG', width / 2 + 120, height / 2 + 20);
  
  // Status indicators
  ctx.fillStyle = '#00ff40';
  ctx.font = '14px "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('STABLE', width - 25, displayY + 25);
  ctx.fillText('NET', width - 25, displayY + 50);
  
  // Bottom info bar
  ctx.fillStyle = '#003300';
  ctx.fillRect(displayX, displayY + displayH - 30, displayW, 30);
  ctx.fillStyle = '#00ff40';
  ctx.font = '12px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DHARAM KAANTA WEIGHBRIDGE  |  ' + new Date().toLocaleTimeString('en-IN', { hour12: false }), width / 2, displayY + displayH - 10);
  
  return canvas.toDataURL('image/png');
}

// Generate demo entries with canvas images
export async function generateDemoEntries(): Promise<Array<{
  invoiceNo: string;
  date: string;
  time: string;
  vehicleNo: string;
  partyName: string;
  material: string;
  gross: number;
  tare: number;
  net: number;
  entryExit: 'Entry' | 'Exit';
  remark: string;
  operator: string;
  photos: { vehicle: string; gross: string; tare: string };
}>> {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  
  const demoData = [
    {
      invoiceNo: 'INV-001',
      date: today,
      time: now,
      vehicleNo: 'MH-12-AB-1234',
      partyName: 'Shree Ram Traders',
      material: 'Sand',
      gross: 25400,
      tare: 12100,
      net: 13300,
      entryExit: 'Entry' as const,
      remark: 'River sand - first load',
      operator: 'Operator 1',
    },
    {
      invoiceNo: 'INV-002',
      date: today,
      time: now,
      vehicleNo: 'MH-12-CD-5678',
      partyName: 'Mahadev Construction',
      material: 'Gravel (20mm)',
      gross: 31200,
      tare: 14800,
      net: 16400,
      entryExit: 'Entry' as const,
      remark: 'Crushed stone aggregate',
      operator: 'Operator 1',
    },
    {
      invoiceNo: 'INV-003',
      date: today,
      time: now,
      vehicleNo: 'MH-14-EF-9012',
      partyName: 'Jai Bhole Cement',
      material: 'Cement (OPC 53)',
      gross: 28500,
      tare: 13200,
      net: 15300,
      entryExit: 'Entry' as const,
      remark: 'UltraTech cement bags',
      operator: 'Operator 2',
    },
    {
      invoiceNo: 'INV-004',
      date: today,
      time: now,
      vehicleNo: 'MH-12-GH-3456',
      partyName: 'Sai Stone Crusher',
      material: 'Stone Dust',
      gross: 22800,
      tare: 11500,
      net: 11300,
      entryExit: 'Entry' as const,
      remark: 'Fine stone dust',
      operator: 'Operator 2',
    },
    {
      invoiceNo: 'INV-005',
      date: today,
      time: now,
      vehicleNo: 'MH-12-IJ-7890',
      partyName: 'Om Sai Traders',
      material: 'M-Sand',
      gross: 26900,
      tare: 12800,
      net: 14100,
      entryExit: 'Entry' as const,
      remark: 'Manufactured sand',
      operator: 'Operator 1',
    },
  ];
  
  // Generate images for each entry
  const entriesWithImages = demoData.map(entry => ({
    ...entry,
    photos: {
      vehicle: generateTruckPhotoPNG(entry.vehicleNo),
      gross: generateLedMeterPNG(entry.gross, 'GROSS'),
      tare: generateLedMeterPNG(entry.tare, 'TARE'),
    },
  }));
  
  return entriesWithImages;
}
