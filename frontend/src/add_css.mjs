import fs from 'fs';
let c = fs.readFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/index.css', 'utf8');

// Add CSS for slip photo frame/box used in DashboardPage and WorkingPage
const newCss = \
/* Slip photo frame/box for print modal (DashboardPage & WorkingPage) */
.slip-photo-frame {
  border: 1.5px solid #000000;
  padding: 6px;
  text-align: center;
  background: #ffffff;
  page-break-inside: avoid;
  break-inside: avoid;
}
.slip-photo-title {
  font-size: 12.5px;
  font-weight: 800;
  color: #000000;
  margin-bottom: 6px;
  text-transform: uppercase;
  border-bottom: 1px solid #cbd5e1;
  padding-bottom: 4px;
}
.slip-photo-box {
  width: 100%;
  aspect-ratio: 4/3;
  overflow: hidden;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.slip-photo-box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #ffffff;
  display: block;
}
@media print {
  #printSlipArea .slip-photo-box {
    aspect-ratio: 4/3;
  }
  #printSlipArea .slip-photo-box img {
    width: 100% !important;
    height: 100% !important;
    object-fit: contain !important;
  }
}
\;

// Add before the closing or at the end
c = c + '\\n' + newCss;
fs.writeFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/index.css', c);
console.log('CSS added successfully');
