import { FC, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Save,
  RotateCcw,
  FileText,
  Printer,
} from 'lucide-react';
import { Scale } from 'lucide-react';
import { Entry, Settings, EntryExitType } from '../types';
import { settingsApi, entriesApi } from '../services/api';
import { downloadSlipPNG } from '../services/canvasPrint';
import { Button } from '../components/Button';
import { PhotoCard } from '../components/PhotoCard';
import { Modal } from '../components/Modal';

const todayISO = () => new Date().toISOString().split('T')[0];
const currentTimeStr = () =>
  new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

const initialFormData = {
  date: todayISO(),
  time: currentTimeStr(),
  vehicleNo: '',
  partyName: '',
  material: '',
  gross: '',
  tare: '',
  entryExit: 'Entry' as EntryExitType,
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
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load settings from API
  useEffect(() => {
    const loadSettings = async () => {
      const s = await settingsApi.get();
      setSettingsState(s);
      setFormData((prev) => ({ ...prev, operator: s.activeOperator }));
    };
    loadSettings();
  }, []);

  // Calculate net weight
  const netWeight = useMemo(() => {
    const gross = parseFloat(formData.gross) || 0;
    const tare = parseFloat(formData.tare) || 0;
    return gross - tare;
  }, [formData.gross, formData.tare]);

  // Check if form has required data
  const hasRequiredData = formData.vehicleNo && formData.gross && formData.tare;

  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handlePhotoChange = useCallback(
    (type: 'vehicle' | 'gross' | 'tare', base64: string) => {
      setPhotos((prev) => ({ ...prev, [type]: base64 }));
    },
    []
  );

  const generateInvoiceNo = useCallback(() => {
    // Generate locally for speed, API will assign actual UUID
    const timestamp = Date.now();
    return `INV-${timestamp}`;
  }, []);

  // Update invoice badge and placeholder when form changes
  const updateInvoiceBadge = useCallback(() => {
    const nextInv = generateInvoiceNo();
    setNewInvoiceNo(nextInv);
    const inp = document.getElementById('invoiceNo') as HTMLInputElement | null;
    if (inp && !inp.value.trim()) inp.placeholder = `Auto (${nextInv})`;
  }, [generateInvoiceNo]);

  const handleSave = useCallback(async () => {
    if (isSaving) return;
    const vehicleNo = formData.vehicleNo.trim().toUpperCase();
    if (!vehicleNo) {
      alert('Please enter Vehicle Number!');
      return;
    }
    const gross = parseFloat(formData.gross) || 0;
    const tare = parseFloat(formData.tare) || 0;
    if (gross < 0 || tare < 0) return alert('Weights cannot be negative!');

    setIsSaving(true);
    try {
      const partyName = formData.partyName.trim();
      const net = Number((gross - tare).toFixed(2));
      const material = formData.material.trim();
      const remark = formData.remark.trim() || '-';
      const invoiceNo = formData.invoiceNo.trim() || generateInvoiceNo();
      const entryExit = formData.entryExit as EntryExitType;

      if (editingId) {
        // For editing, we use the invoiceNo (which is the backend UUID) as the ID
        const backendId = formData.invoiceNo;
        const entryData: Omit<Entry, 'id'> = {
          date: formData.date,
          time: formData.time,
          vehicleNo,
          partyName,
          gross,
          tare,
          net,
          material,
          remark,
          invoiceNo,
          entryExit,
          photos: { ...photos },
          operator: settings?.activeOperator || 'Operator 1',
        };
        await entriesApi.update(backendId, entryData);
      } else {
        const entryData: Omit<Entry, 'id'> = {
          date: todayISO(),
          time: currentTimeStr(),
          vehicleNo,
          partyName,
          gross,
          tare,
          net,
          material,
          remark,
          invoiceNo,
          entryExit,
          photos: { ...photos },
          operator: settings?.activeOperator || 'Operator 1',
        };
        await entriesApi.create(entryData);
      }

      alert(editingId ? `Updated!` : `Saved!`);
      resetWorkingForm();
      updateInvoiceBadge();
    } catch (err) {
      alert('Error saving entry: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  }, [
    isSaving,
    formData,
    photos,
    editingId,
    settings,
    generateInvoiceNo,
    updateInvoiceBadge,
  ]);

  const handlePrint = useCallback(async () => {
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
      settings,
    });
  }, [hasRequiredData, formData, netWeight, photos, settings, generateInvoiceNo]);

  const handleClear = useCallback(() => {
    setShowClearConfirm(true);
  }, []);

  const confirmClear = useCallback(() => {
    const currentOperator = formData.operator;
    setFormData({
      ...initialFormData,
      date: todayISO(),
      time: currentTimeStr(),
      operator: currentOperator,
    });
    setPhotos({ vehicle: '', gross: '', tare: '' });
    setEditingId(null);
    setShowClearConfirm(false);
    updateInvoiceBadge();
  }, [formData.operator, updateInvoiceBadge]);

  // Build all photos array for lightbox (keep all 3 positions for correct photoIndex)
  const allPhotos = useMemo(
    () => [
      { label: 'Vehicle Photo', src: photos.vehicle },
      { label: 'Gross Weight Photo', src: photos.gross },
      { label: 'Tare Weight Photo', src: photos.tare },
    ],
    [photos]
  );

  const resetWorkingForm = useCallback(() => {
    const currentOperator = formData.operator;
    setFormData({
      ...initialFormData,
      date: todayISO(),
      time: currentTimeStr(),
      operator: currentOperator,
    });
    setPhotos({ vehicle: '', gross: '', tare: '' });
    setEditingId(null);
  }, [formData.operator]);

  // Handle edit entry from dashboard
  useEffect(() => {
    // Check for pending edit data in localStorage (set by DashboardPage before navigation)
    const pendingEdit = localStorage.getItem('dharam_kaanta_pending_edit');
    if (pendingEdit) {
      try {
        const entry = JSON.parse(pendingEdit);
        // Clear the pending edit data
        localStorage.removeItem('dharam_kaanta_pending_edit');
        // Populate form with entry data
        setEditingId(entry.id);
        setFormData({
          date: entry.date,
          time: entry.time,
          vehicleNo: entry.vehicleNo || '',
          partyName: entry.partyName || '',
          gross: String(entry.gross ?? ''),
          tare: String(entry.tare ?? ''),
          material: entry.material || '',
          remark: entry.remark === '-' ? '' : entry.remark || '',
          invoiceNo: entry.invoiceNo || '',
          entryExit: entry.entryExit || 'Entry',
          operator: entry.operator || '',
          photos: entry.photos || { vehicle: '', gross: '', tare: '' },
        });
        setPhotos(entry.photos || { vehicle: '', gross: '', tare: '' });
        updateInvoiceBadge();
      } catch (err) {
        console.error('Failed to parse pending edit data:', err);
      }
    }

    const handleEditEvent = (e: CustomEvent) => {
      const entry = e.detail as Entry;
      if (entry) {
        setEditingId(entry.id);
        setFormData({
          date: entry.date,
          time: entry.time,
          vehicleNo: entry.vehicleNo || '',
          partyName: entry.partyName || '',
          gross: String(entry.gross ?? ''),
          tare: String(entry.tare ?? ''),
          material: entry.material || '',
          remark: entry.remark === '-' ? '' : entry.remark || '',
          invoiceNo: entry.invoiceNo || '',
          entryExit: entry.entryExit || 'Entry',
          operator: entry.operator || '',
          photos: entry.photos || { vehicle: '', gross: '', tare: '' },
        });
        setPhotos(entry.photos || { vehicle: '', gross: '', tare: '' });
        updateInvoiceBadge();
      }
    };
    window.addEventListener('dharam-kaanta-edit-entry', handleEditEvent as EventListener);
    return () =>
      window.removeEventListener('dharam-kaanta-edit-entry', handleEditEvent as EventListener);
  }, [updateInvoiceBadge]);

  // Handle goto working from dashboard
  useEffect(() => {
    const handleGotoWorking = () => {
      // Already on working page, just reset form if needed
      resetWorkingForm();
      updateInvoiceBadge();
    };
    window.addEventListener('dharam-kaanta-goto-working', handleGotoWorking);
    return () => window.removeEventListener('dharam-kaanta-goto-working', handleGotoWorking);
  }, [resetWorkingForm, updateInvoiceBadge]);

  // Handle load demo data
  useEffect(() => {
    const handleLoadDemo = async () => {
      const { generateDemoEntries } = await import('../services/canvasImage');
      const demos = await generateDemoEntries();
      for (const demo of demos) {
        await entriesApi.create(demo);
      }
      alert('5 Demo Entries with all 3 photos loaded!');
    };
    window.addEventListener('dharam-kaanta-load-demo', handleLoadDemo);
    return () => window.removeEventListener('dharam-kaanta-load-demo', handleLoadDemo);
  }, []);

  return (
    <div className='view-section active' id='view-working'>
      <div className='panel-card'>
        {/* Panel Header - matching reference HTML */}
        <div className='panel-header'>
          <div className='panel-title'>
            <Scale className='w-5 h-5' />
            <span id='workingPanelTitle'>
              {editingId ? `Editing ${formData.invoiceNo}` : 'New Entry'}
            </span>
          </div>
          <span className='invoice-badge' id='workingInvoiceBadge'>
            {formData.invoiceNo || 'Auto-generate'}
          </span>
        </div>

        {/* Panel Body */}
        <div className='panel-body'>
          {/* Form Grid - matching reference HTML */}
          <div className='form-grid'>
            {/* Left Column */}
            <div className='form-col'>
              <div className='field-row'>
                <label className='field-pill' htmlFor='vehicleNo'>
                  Vehicle Number :
                </label>
                <input
                  type='text'
                  id='vehicleNo'
                  className='field-input'
                  value={formData.vehicleNo}
                  onChange={(e) => handleInputChange('vehicleNo', e.target.value.toUpperCase())}
                  placeholder='Enter Vehicle Number'
                />
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='partyName'>
                  Party Name :
                </label>
                <input
                  type='text'
                  id='partyName'
                  className='field-input'
                  list='partyDatalist'
                  value={formData.partyName}
                  onChange={(e) => handleInputChange('partyName', e.target.value)}
                  placeholder='Enter Party Name'
                />
                <datalist id='partyDatalist'>
                  {settings?.parties.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='grossWeight'>
                  Gross Weight (Kg) :
                </label>
                <input
                  type='number'
                  id='grossWeight'
                  className='field-input'
                  value={formData.gross}
                  onChange={(e) => handleInputChange('gross', e.target.value)}
                  placeholder='Enter Gross Weight'
                  step='any'
                />
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='tareWeight'>
                  Tare Weight (Kg) :
                </label>
                <input
                  type='number'
                  id='tareWeight'
                  className='field-input'
                  value={formData.tare}
                  onChange={(e) => handleInputChange('tare', e.target.value)}
                  placeholder='Enter Tare Weight'
                  step='any'
                />
              </div>
            </div>

            {/* Right Column */}
            <div className='form-col'>
              <div className='field-row'>
                <div className='field-pill'>Net Weight (Kg) :</div>
                <div
                  id='netWeightBox'
                  className="net-box"
                >
                  {netWeight.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='material'>
                  Material :
                </label>
                <input
                  type='text'
                  id='material'
                  className='field-input'
                  list='materialDatalist'
                  value={formData.material}
                  onChange={(e) => handleInputChange('material', e.target.value)}
                  placeholder='Enter Material'
                />
                <datalist id='materialDatalist'>
                  {settings?.materials.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='remark'>
                  Remark :
                </label>
                <input
                  type='text'
                  id='remark'
                  className='field-input'
                  value={formData.remark}
                  onChange={(e) => handleInputChange('remark', e.target.value)}
                  placeholder='Enter Remark'
                />
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='invoiceNo'>
                  Invoice :
                </label>
                <input
                  type='text'
                  id='invoiceNo'
                  className='field-input'
                  value={formData.invoiceNo}
                  onChange={(e) => handleInputChange('invoiceNo', e.target.value)}
                  placeholder={`Auto (${newInvoiceNo})`}
                />
              </div>
              <div className='field-row'>
                <label className='field-pill' htmlFor='entryExit'>
                  Entry / Exit :
                </label>
                <select
                  id='entryExit'
                  className='field-select'
                  value={formData.entryExit}
                  onChange={(e) =>
                    handleInputChange('entryExit', e.target.value as EntryExitType)
                  }
                >
                  <option value='Entry'>Entry</option>
                  <option value='Exit'>Exit</option>
                  <option value='Gross Only'>Gross Only</option>
                  <option value='Tare Only'>Tare Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3 Photo Cards - matching reference HTML */}
          <div className='photos-grid'>
            <PhotoCard
              value={photos.vehicle}
              onChange={(base64) => handlePhotoChange('vehicle', base64)}
              label='Vehicle Photo'
              onOpenLightbox={(window as any).openLightbox}
              allPhotos={allPhotos}
              photoIndex={0}
            />
            <PhotoCard
              value={photos.gross}
              onChange={(base64) => handlePhotoChange('gross', base64)}
              label='Gross Weight Photo'
              onOpenLightbox={(window as any).openLightbox}
              allPhotos={allPhotos}
              photoIndex={1}
            />
            <PhotoCard
              value={photos.tare}
              onChange={(base64) => handlePhotoChange('tare', base64)}
              label='Tare Weight Photo'
              onOpenLightbox={(window as any).openLightbox}
              allPhotos={allPhotos}
              photoIndex={2}
            />
          </div>

          {/* Bottom Actions - matching reference HTML */}
          <div className='bottom-actions'>
            <Button
              variant='big-save'
              className='btn-big btn-save'
              onClick={handleSave}
              disabled={!hasRequiredData || isSaving}
            >
              <Save className='w-5 h-5' />
              <span id='saveEntryBtnText'>
                {editingId ? 'Update Entry' : 'Save Entry'}
              </span>
            </Button>
            <Button
              variant='big-clear'
              className='btn-big btn-clear'
              onClick={handleClear}
            >
              <RotateCcw className='w-5 h-5' />
              Clear Form
            </Button>
            <Button
              variant='big-print'
              className='btn-big btn-report'
              onClick={handlePrint}
              disabled={!hasRequiredData}
            >
              <FileText className='w-5 h-5' />
              Generate Report
            </Button>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      <Modal
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        title='New Invoice Number'
        size='sm'
      >
        <p className='text-slate-600 mb-4'>Auto-generated invoice number:</p>
        <input
          type='text'
          className='w-full px-3 py-2 border border-slate-300 rounded-lg text-center text-lg font-mono mb-4'
          value={newInvoiceNo}
          readOnly
        />
        <p className='text-sm text-slate-500 mb-4'>Click 'Use This' to apply or modify as needed.</p>
        <div className='flex justify-end gap-3'>
          <Button variant='subtle' onClick={() => setShowInvoiceModal(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              handleInputChange('invoiceNo', newInvoiceNo);
              setShowInvoiceModal(false);
            }}
          >
            Use This
          </Button>
        </div>
      </Modal>

      {/* Clear Confirm Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title='Clear Form'
        size='sm'
      >
        <p className='text-slate-600'>
          Are you sure you want to clear the form? All unsaved data will be lost.
        </p>
        <div className='flex justify-end gap-3 mt-6'>
          <Button variant='subtle' onClick={() => setShowClearConfirm(false)}>
            Cancel
          </Button>
          <Button variant='danger' onClick={confirmClear}>
            Clear
          </Button>
        </div>
      </Modal>

      {/* Slip Modal */}
      <Modal
        isOpen={showSlipModal !== null}
        onClose={() => setShowSlipModal(null)}
        title='Report Slip'
        size='xl'
      >
        {showSlipModal && settings && (
          <div id='printSlipArea'>
            <div className='slip-head'>
              <h2>{settings.title.toUpperCase()}</h2>
              <p>{settings.subtitle}</p>
              <p>{settings.address}</p>
              <p>GSTIN: {settings.gst}</p>
              <span className='slip-subtitle'>VEHICLE WEIGHT REPORT</span>
            </div>

            <table className='slip-table'>
              <tbody>
                <tr>
                  <td className='slip-label'>Invoice No.</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.invoiceNo}</td>
                </tr>
                <tr>
                  <td className='slip-label'>Date / Time</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>
                    {showSlipModal.date} / {showSlipModal.time}
                  </td>
                </tr>
                <tr>
                  <td className='slip-label'>Vehicle No.</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>
                    <strong>{showSlipModal.vehicleNo}</strong>
                  </td>
                </tr>
                <tr>
                  <td className='slip-label'>Party Name</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.partyName || '-'}</td>
                </tr>
                <tr>
                  <td className='slip-label'>Material</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.material || '-'}</td>
                </tr>
                <tr>
                  <td className='slip-label'>Gross Weight</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>
                    {showSlipModal.gross?.toLocaleString() || '-'} Kg
                  </td>
                </tr>
                <tr>
                  <td className='slip-label'>Tare Weight</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>
                    {showSlipModal.tare?.toLocaleString() || '-'} Kg
                  </td>
                </tr>
                <tr className='slip-net-row'>
                  <td className='slip-label'>Net Weight</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>
                    <strong>{showSlipModal.net?.toLocaleString() || '-'} Kg</strong>
                  </td>
                </tr>
                <tr>
                  <td className='slip-label'>Entry/Exit</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.entryExit}</td>
                </tr>
                <tr>
                  <td className='slip-label'>Operator</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.operator}</td>
                </tr>
                <tr>
                  <td className='slip-label'>Remark</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.remark || '-'}</td>
                </tr>
              </tbody>
            </table>

            <div className='slip-photos-title'>VEHICLE &amp; WEIGHT PHOTOS</div>
            <div className='slip-photos-grid'>
              {[
                { label: 'VEHICLE PHOTO', src: showSlipModal.photos?.vehicle },
                { label: 'GROSS WEIGHT PHOTO', src: showSlipModal.photos?.gross },
                { label: 'TARE WEIGHT PHOTO', src: showSlipModal.photos?.tare },
              ].map((photo, i) => (
                <div key={i} className='slip-photo-frame'>
                  <div className='slip-photo-title'>{photo.label}</div>
                  <div className='slip-photo-box'>
                    {photo.src ? (
                      <img src={photo.src} alt={photo.label} />
                    ) : (
                      <div style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>
                        No Photo Attached
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className='slip-signatures'>
              <div>Driver Signature</div>
              <div>Operator: {showSlipModal.operator}</div>
            </div>

            <div className='text-center mt-6'>
              <Button variant='print' onClick={() => window.print()}>
                <Printer className='w-4 h-4' />
                Print
              </Button>
              <Button variant='subtle' className='ml-2' onClick={() => setShowSlipModal(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
