import { FC, useState, useEffect, useMemo } from 'react';
import { 
  Save, 
  Printer, 
  RotateCcw,
  Plus
} from 'lucide-react';
import { Entry, Settings } from '../types';
import { getSettings, getEntries, addEntry } from '../services/storage';
import { downloadSlipPNG } from '../services/canvasPrint';
import { Button } from '../components/Button';
import { PhotoCard } from '../components/PhotoCard';
import { Modal } from '../components/Modal';

const todayISO = () => new Date().toISOString().split('T')[0];
const currentTimeStr = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

const initialFormData = {
  date: todayISO(),
  time: currentTimeStr(),
  vehicleNo: '',
  partyName: '',
  material: '',
  gross: '',
  tare: '',
  entryExit: 'Entry' as 'Entry' | 'Exit',
  remark: '',
  operator: '',
  invoiceNo: '',
  photos: { vehicle: '', gross: '', tare: '' },
};

export const WorkingPage: FC = () => {
  const [formData, setFormData] = useState(initialFormData);
  const [settings, setSettingsState] = useState<Settings | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [newInvoiceNo, setNewInvoiceNo] = useState('');
  const [showSlipModal, setShowSlipModal] = useState<Entry | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [photos, setPhotos] = useState({ vehicle: '', gross: '', tare: '' });

  // Load settings and operators
  useEffect(() => {
    const s = getSettings();
    setSettingsState(s);
    setFormData(prev => ({ ...prev, operator: s.activeOperator }));
  }, []);

  // Calculate net weight
  const netWeight = useMemo(() => {
    const gross = parseFloat(formData.gross) || 0;
    const tare = parseFloat(formData.tare) || 0;
    return gross - tare;
  }, [formData.gross, formData.tare]);

  // Check if form has required data
  const hasRequiredData = formData.vehicleNo && formData.gross && formData.tare;

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhotoChange = (type: 'vehicle' | 'gross' | 'tare', base64: string) => {
    setPhotos(prev => ({ ...prev, [type]: base64 }));
  };

  const generateInvoiceNo = () => {
    const entries = getEntries();
    const today = todayISO();
    const todayEntries = entries.filter(e => e.date === today);
    const nextNum = todayEntries.length + 1;
    const prefix = 'INV';
    return prefix + '-' + String(nextNum).padStart(3, '0');
  };

  const handleSave = async () => {
    if (!hasRequiredData) {
      alert('Please fill Vehicle No., Gross Weight, and Tare Weight');
      return;
    }

    const invoiceNo = formData.invoiceNo || generateInvoiceNo();
    const newEntry: Omit<Entry, 'id'> = {
      ...formData,
      invoiceNo,
      gross: parseFloat(formData.gross),
      tare: parseFloat(formData.tare),
      net: netWeight,
      photos,
      operator: formData.operator || settings?.activeOperator || 'Operator 1',
    };

    addEntry(newEntry);
    
    // Reset form but keep operator, date, time
    const currentOperator = formData.operator;
    setFormData({
      ...initialFormData,
      date: todayISO(),
      time: currentTimeStr(),
      operator: currentOperator,
    });
    setPhotos({ vehicle: '', gross: '', tare: '' });
    
    alert('Entry saved successfully!');
  };

  const handlePrint = async () => {
    if (!hasRequiredData) {
      alert('Please fill Vehicle No., Gross Weight, and Tare Weight');
      return;
    }

    if (!settings) return;

    const invoiceNo = formData.invoiceNo || generateInvoiceNo();
    const entryToPrint: Entry = {
      id: Date.now(),
      ...formData,
      invoiceNo,
      gross: parseFloat(formData.gross),
      tare: parseFloat(formData.tare),
      net: netWeight,
      photos,
      operator: formData.operator || settings.activeOperator,
    } as Entry;

    setShowSlipModal(entryToPrint);
    await downloadSlipPNG({
      ...entryToPrint,
      settings
    });
  };

  const handleClear = () => {
    setShowClearConfirm(true);
  };

  const confirmClear = () => {
    const currentOperator = formData.operator;
    setFormData({
      ...initialFormData,
      date: todayISO(),
      time: currentTimeStr(),
      operator: currentOperator,
    });
    setPhotos({ vehicle: '', gross: '', tare: '' });
    setShowClearConfirm(false);
  };

  // Build all photos array for lightbox
  const allPhotos = useMemo(() => [
    { label: 'Vehicle Photo', src: photos.vehicle },
    { label: 'Gross Weight Photo', src: photos.gross },
    { label: 'Tare Weight Photo', src: photos.tare },
  ].filter(p => p.src), [photos]);

  return (
    <div className="view-section active" id="view-working">
      <div className="panel-card">
        {/* Panel Header */}
        <div className="panel-header">
          <div className="panel-title">
            <span>??</span>
            <span>Working Panel</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="invoice-badge">
              Invoice: {formData.invoiceNo || 'Auto-generate'}
            </span>
            <Button variant="subtle" size="sm" onClick={() => { setNewInvoiceNo(generateInvoiceNo()); setShowInvoiceModal(true); }}>
              <Plus className="w-4 h-4" />
              New Invoice
            </Button>
          </div>
        </div>

        {/* Panel Body */}
        <div className="panel-body">
          {/* Form Grid */}
          <div className="form-grid">
            <div className="form-col">
              <div className="field-row">
                <span className="field-pill">Date</span>
                <input
                  type="date"
                  className="field-input"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                />
              </div>
              <div className="field-row">
                <span className="field-pill">Time</span>
                <input
                  type="time"
                  className="field-input"
                  value={formData.time}
                  onChange={(e) => handleInputChange('time', e.target.value)}
                />
              </div>
              <div className="field-row">
                <span className="field-pill">Vehicle No.</span>
                <input
                  type="text"
                  className="field-input"
                  value={formData.vehicleNo}
                  onChange={(e) => handleInputChange('vehicleNo', e.target.value.toUpperCase())}
                  placeholder="e.g., MH-12-AB-1234"
                />
              </div>
              <div className="field-row">
                <span className="field-pill">Party Name</span>
                <select
                  className="field-select"
                  value={formData.partyName}
                  onChange={(e) => handleInputChange('partyName', e.target.value)}
                >
                  <option value="">Select Party</option>
                  {settings?.parties.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="field-row">
                <span className="field-pill">Material</span>
                <select
                  className="field-select"
                  value={formData.material}
                  onChange={(e) => handleInputChange('material', e.target.value)}
                >
                  <option value="">Select Material</option>
                  {settings?.materials.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="field-row">
                <span className="field-pill">Entry/Exit</span>
                <select
                  className="field-select"
                  value={formData.entryExit}
                  onChange={(e) => handleInputChange('entryExit', e.target.value as 'Entry' | 'Exit')}
                >
                  <option value="Entry">Entry</option>
                  <option value="Exit">Exit</option>
                </select>
              </div>
            </div>

            <div className="form-col">
              <div className="field-row">
                <span className="field-pill">Gross Weight (Kg)</span>
                <input
                  type="number"
                  step="0.1"
                  className="field-input"
                  value={formData.gross}
                  onChange={(e) => handleInputChange('gross', e.target.value)}
                  placeholder="Enter gross weight"
                />
              </div>
              <div className="field-row">
                <span className="field-pill">Tare Weight (Kg)</span>
                <input
                  type="number"
                  step="0.1"
                  className="field-input"
                  value={formData.tare}
                  onChange={(e) => handleInputChange('tare', e.target.value)}
                  placeholder="Enter tare weight"
                />
              </div>
              <div className="field-row">
                <span className="field-pill">Net Weight (Kg)</span>
                <div className={'net-box' + (netWeight < 0 ? ' warning' : '')}>
                  {netWeight.toFixed(1)}
                </div>
              </div>
              <div className="field-row">
                <span className="field-pill">Operator</span>
                <select
                  className="field-select"
                  value={formData.operator}
                  onChange={(e) => handleInputChange('operator', e.target.value)}
                >
                  {settings?.operators.map(op => <option key={op} value={op}>{op}</option>)}
                </select>
              </div>
              <div className="field-row">
                <span className="field-pill">Remark</span>
                <input
                  type="text"
                  className="field-input"
                  value={formData.remark}
                  onChange={(e) => handleInputChange('remark', e.target.value)}
                  placeholder="Optional remark"
                />
              </div>
            </div>
          </div>

          {/* 3 Photo Cards */}
          <div className="photos-grid">
            <PhotoCard
              value={photos.vehicle}
              onChange={(base64) => handlePhotoChange('vehicle', base64)}
              label="Vehicle Photo"
              onOpenLightbox={(window as any).openLightbox}
              allPhotos={allPhotos}
              photoIndex={0}
            />
            <PhotoCard
              value={photos.gross}
              onChange={(base64) => handlePhotoChange('gross', base64)}
              label="Gross Weight Photo"
              onOpenLightbox={(window as any).openLightbox}
              allPhotos={allPhotos}
              photoIndex={1}
            />
            <PhotoCard
              value={photos.tare}
              onChange={(base64) => handlePhotoChange('tare', base64)}
              label="Tare Weight Photo"
              onOpenLightbox={(window as any).openLightbox}
              allPhotos={allPhotos}
              photoIndex={2}
            />
          </div>

          {/* Bottom Actions */}
          <div className="bottom-actions">
            <Button 
              variant="big-save" 
              className="btn-big btn-save"
              onClick={handleSave}
              disabled={!hasRequiredData}
            >
              <Save className="w-5 h-5" />
              Save Entry
            </Button>
            <Button 
              variant="big-print" 
              className="btn-big btn-print"
              onClick={handlePrint}
              disabled={!hasRequiredData}
            >
              <Printer className="w-5 h-5" />
              Print Slip
            </Button>
            <Button 
              variant="big-clear" 
              className="btn-big btn-clear"
              onClick={handleClear}
            >
              <RotateCcw className="w-5 h-5" />
              Clear Form
            </Button>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      <Modal
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        title="New Invoice Number"
        size="sm"
      >
        <p className="text-slate-600 mb-4">Auto-generated invoice number:</p>
        <input
          type="text"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-center text-lg font-mono mb-4"
          value={newInvoiceNo}
          readOnly
        />
        <p className="text-sm text-slate-500 mb-4">Click "Use This" to apply or modify as needed.</p>
        <div className="flex justify-end gap-3">
          <Button variant="subtle" onClick={() => setShowInvoiceModal(false)}>Cancel</Button>
          <Button onClick={() => { handleInputChange('invoiceNo', newInvoiceNo); setShowInvoiceModal(false); }}>
            Use This
          </Button>
        </div>
      </Modal>

      {/* Clear Confirm Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear Form"
        size="sm"
      >
        <p className="text-slate-600">Are you sure you want to clear the form? All unsaved data will be lost.</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowClearConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={confirmClear}>Clear</Button>
        </div>
      </Modal>

      {/* Slip Modal */}
      <Modal
        isOpen={showSlipModal !== null}
        onClose={() => setShowSlipModal(null)}
        title="Report Slip"
        size="xl"
      >
        {showSlipModal && settings && (
          <div id="printSlipArea">
            <div className="slip-head">
              <h2>{settings.title.toUpperCase()}</h2>
              <p>{settings.subtitle}</p>
              <p>{settings.address}</p>
              <p>GSTIN: {settings.gst}</p>
              <span className="slip-subtitle">VEHICLE WEIGHT REPORT</span>
            </div>
            
            <table className="slip-table">
              <tbody>
                <tr>
                  <td className="slip-label">Invoice No.</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.invoiceNo}</td>
                </tr>
                <tr>
                  <td className="slip-label">Date / Time</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.date} / {showSlipModal.time}</td>
                </tr>
                <tr>
                  <td className="slip-label">Vehicle No.</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value"><strong>{showSlipModal.vehicleNo}</strong></td>
                </tr>
                <tr>
                  <td className="slip-label">Party Name</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.partyName || '-'}</td>
                </tr>
                <tr>
                  <td className="slip-label">Material</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.material || '-'}</td>
                </tr>
                <tr>
                  <td className="slip-label">Gross Weight</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.gross?.toLocaleString() || '-'} Kg</td>
                </tr>
                <tr>
                  <td className="slip-label">Tare Weight</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.tare?.toLocaleString() || '-'} Kg</td>
                </tr>
                <tr className="slip-net-row">
                  <td className="slip-label">Net Weight</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value"><strong>{showSlipModal.net?.toLocaleString() || '-'} Kg</strong></td>
                </tr>
                <tr>
                  <td className="slip-label">Entry/Exit</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.entryExit}</td>
                </tr>
                <tr>
                  <td className="slip-label">Operator</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.operator}</td>
                </tr>
                <tr>
                  <td className="slip-label">Remark</td>
                  <td className="slip-colon">:</td>
                  <td className="slip-value">{showSlipModal.remark || '-'}</td>
                </tr>
              </tbody>
            </table>

            <div className="slip-photos-title">VEHICLE &amp; WEIGHT PHOTOS</div>
            <div className="slip-photos-grid">
              {[
                { label: 'VEHICLE PHOTO', src: showSlipModal.photos?.vehicle },
                { label: 'GROSS WEIGHT PHOTO', src: showSlipModal.photos?.gross },
                { label: 'TARE WEIGHT PHOTO', src: showSlipModal.photos?.tare },
              ].map((photo, i) => (
                <div key={i} className="slip-photo-frame">
                  <div className="slip-photo-title">{photo.label}</div>
                  <div className="slip-photo-box">
                    {photo.src ? (
                      <img src={photo.src} alt={photo.label} />
                    ) : (
                      <div style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>No Photo Attached</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="slip-signatures">
              <div>Driver Signature</div>
              <div>Operator: {showSlipModal.operator}</div>
            </div>
            
            <div className="text-center mt-6">
              <Button variant="print" onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                Print
              </Button>
              <Button variant="subtle" className="ml-2" onClick={() => setShowSlipModal(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
