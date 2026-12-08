import { FC, useState, useEffect, useMemo } from 'react';
import { 
  FileText, 
  Truck, 
  Weight, 
  DollarSign,
  Search, 
  RefreshCw,
  Plus,
  ChevronLeft, 
  ChevronRight,
  Edit2,
  Printer,
  Trash2
} from 'lucide-react';
import { Entry, Settings } from '../types';
import { getEntries, getSettings } from '../services/storage';
import { downloadSlipPNG } from '../services/canvasPrint';
import { Button } from '../components/Button';
import { KpiCard } from '../components/KpiCard';
import { Modal } from '../components/Modal';

export const DashboardPage: FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterParty, setFilterParty] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(5); // Changed from 25 to 5 to match reference HTML
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [showSlipModal, setShowSlipModal] = useState<Entry | null>(null);

  // Load data
  useEffect(() => {
    const loadData = () => {
      setEntries(getEntries());
      setSettings(getSettings());
    };
    loadData();
    // Listen for storage changes
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  // Filter entries
  const filteredEntries = useMemo(() => {
    return entries
      .filter(entry => {
        if (filterFrom && entry.date < filterFrom) return false;
        if (filterTo && entry.date > filterTo) return false;
        if (filterMaterial && !(entry.material || '').toLowerCase().includes(filterMaterial.toLowerCase())) return false;
        if (filterParty && !(entry.partyName || '').toLowerCase().includes(filterParty.toLowerCase())) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const match = 
            (entry.vehicleNo || '').toLowerCase().includes(term) ||
            (entry.partyName || '').toLowerCase().includes(term) ||
            (entry.material || '').toLowerCase().includes(term) ||
            (entry.invoiceNo || '').toLowerCase().includes(term) ||
            (entry.remark || '').toLowerCase().includes(term);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date + 'T' + a.time).getTime();
        const dateB = new Date(b.date + 'T' + b.time).getTime();
        return dateB - dateA;
      });
  }, [entries, filterFrom, filterTo, filterMaterial, filterParty, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / rowsPerPage) || 1;
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // KPI values
  const totalEntries = filteredEntries.length;
  const uniqueVehicles = new Set(filteredEntries.map(e => e.vehicleNo).filter(Boolean)).size;
  const totalNetWeight = filteredEntries.reduce((sum, e) => sum + (e.net || 0), 0);
  const totalAmount = filteredEntries.reduce((sum, e) => sum + (e.net || 0) * 10, 0); // Example rate

  // Grand totals for footer
  const sumGross = filteredEntries.reduce((sum, e) => sum + (e.gross || 0), 0);
  const sumTare = filteredEntries.reduce((sum, e) => sum + (e.tare || 0), 0);
  const sumNet = filteredEntries.reduce((sum, e) => sum + (e.net || 0), 0);

  const handleFilter = () => {
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilterFrom('');
    setFilterTo('');
    setFilterMaterial('');
    setFilterParty('');
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handleAddTestData = () => {
    // This would add test data - for now just show toast
    alert('Add test data functionality');
  };

  const formatNumber = (num: number) => {
    if (num >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (num >= 1000) return (num / 1000).toFixed(2) + ' K';
    return num.toLocaleString();
  };

  const openSlip = (entry: Entry) => {
    if (settings) {
      setShowSlipModal(entry);
      // Generate and download PNG
      downloadSlipPNG({
        ...entry,
        settings
      });
    }
  };

  const handleEdit = (entry: Entry) => {
    // Navigate to working page with entry data
    console.log('Edit entry:', entry);
  };

  const handleDelete = (id: number) => {
    setShowDeleteConfirm(id);
  };

  const confirmDelete = (id: number) => {
    const entries = getEntries();
    const filtered = entries.filter(e => e.id !== id);
    localStorage.setItem('dharam_kaanta_entries', JSON.stringify(filtered));
    setEntries(filtered);
    setShowDeleteConfirm(null);
  };

  const buildPhotosCell = (photos: Entry['photos']) => {
    const thumbs: string[] = [];
    if (photos?.vehicle) thumbs.push(photos.vehicle);
    if (photos?.gross) thumbs.push(photos.gross);
    if (photos?.tare) thumbs.push(photos.tare);
    
    if (thumbs.length === 0) {
      return (
        <div className="photos-cell">
          <span className="thumb-placeholder">—</span>
        </div>
      );
    }

    // Build all photos array for lightbox
    const allPhotos = [
      { label: 'Vehicle Photo', src: photos.vehicle },
      { label: 'Gross Weight Photo', src: photos.gross },
      { label: 'Tare Weight Photo', src: photos.tare },
    ].filter(p => p.src);

    return (
      <div className="photos-cell">
        {thumbs.map((src, i) => (
          <img
            key={i}
            src={src}
            alt="Photo"
            className="thumb-img"
            onClick={(e) => {
              e.stopPropagation();
              const photoIndex = allPhotos.findIndex(p => p.src === src);
              (window as any).openLightbox?.(allPhotos, photoIndex);
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="view-section active" id="view-dashboard">
      {/* KPI Grid */}
      <div className="kpi-grid">
        <KpiCard 
          label="Total Entries" 
          value={totalEntries} 
          variant="blue" 
          icon={<FileText className="w-10 h-10 text-white" />} 
        />
        <KpiCard 
          label="Unique Vehicles" 
          value={uniqueVehicles} 
          variant="green" 
          icon={<Truck className="w-10 h-10 text-white" />} 
        />
        <KpiCard 
          label="Total Net Weight" 
          value={formatNumber(totalNetWeight) + ' kg'} 
          variant="purple" 
          icon={<Weight className="w-10 h-10 text-white" />} 
        />
        <KpiCard 
          label="Est. Amount" 
          value={'?' + formatNumber(totalAmount)} 
          variant="orange" 
          icon={<DollarSign className="w-10 h-10 text-white" />} 
        />
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-group">
          <label htmlFor="dashFrom">From</label>
          <input
            id="dashFrom"
            type="date"
            className="filter-input"
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="dashTo">To</label>
          <input
            id="dashTo"
            type="date"
            className="filter-input"
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="dashMat">Material</label>
          <input
            id="dashMat"
            type="text"
            className="filter-input"
            placeholder="Material..."
            value={filterMaterial}
            onChange={(e) => setFilterMaterial(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="dashParty">Party</label>
          <input
            id="dashParty"
            type="text"
            className="filter-input"
            placeholder="Party..."
            value={filterParty}
            onChange={(e) => setFilterParty(e.target.value)}
          />
        </div>
        <Button className="btn-primary" onClick={handleFilter}>
          <Search className="w-4 h-4" />
          Search
        </Button>
        <Button variant="subtle" onClick={handleResetFilters}>
          <RefreshCw className="w-4 h-4" />
          Reset
        </Button>
        <Button variant="subtle" onClick={handleAddTestData}>
          <Plus className="w-4 h-4" />
          Add Test Data
        </Button>
      </div>

      {/* Data Table */}
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>S.No.</th>
                <th style={{ width: '130px' }}>Date / Time</th>
                <th style={{ width: '130px' }}>Vehicle No.</th>
                <th style={{ width: '180px' }}>Party Name</th>
                <th style={{ width: '120px' }}>Material</th>
                <th style={{ width: '100px' }}>Gross (Kg)</th>
                <th style={{ width: '100px' }}>Tare (Kg)</th>
                <th style={{ width: '110px' }}>Net (Kg)</th>
                <th style={{ width: '100px' }}>Invoice</th>
                <th style={{ width: '150px' }}>Remark</th>
                <th style={{ width: '140px' }}>Photos</th>
                <th style={{ width: '100px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedEntries.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                    No records found.
                  </td>
                </tr>
              ) : (
                paginatedEntries.map((entry, index) => (
                  <tr key={entry.id}>
                    <td>{(currentPage - 1) * rowsPerPage + index + 1}</td>
                    <td className="cell-left">
                      {entry.date} / {entry.time}
                    </td>
                    <td className="cell-left vehicle-no"><strong>{entry.vehicleNo}</strong></td>
                    <td className="cell-left">{entry.partyName || '-'}</td>
                    <td className="cell-left">{entry.material || '-'}</td>
                    <td>{entry.gross?.toLocaleString() || '-'}</td>
                    <td>{entry.tare?.toLocaleString() || '-'}</td>
                    <td><strong>{entry.net?.toLocaleString() || '-'}</strong></td>
                    <td className="cell-left">{entry.invoiceNo}</td>
                    <td className="cell-left">{entry.remark || '-'}</td>
                    <td>{buildPhotosCell(entry.photos || {})}</td>
                    <td>
                      <div className="action-btns">
                        <button 
                          type="button" 
                          className="sq-btn sq-edit" 
                          title="Edit" 
                          onClick={() => handleEdit(entry)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          type="button" 
                          className="sq-btn sq-print" 
                          title="Print Report Slip" 
                          onClick={() => openSlip(entry)}
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          type="button" 
                          className="sq-btn sq-del" 
                          title="Delete" 
                          onClick={() => handleDelete(entry.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredEntries.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5} className="cell-left">TOTAL ({filteredEntries.length} Entries)</td>
                  <td>{sumGross.toLocaleString()}</td>
                  <td>{sumTare.toLocaleString()}</td>
                  <td><strong>{sumNet.toLocaleString()} Kg ({(sumNet / 1000).toFixed(3)} Ton)</strong></td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination-bar">
          <div className="pagination-left">
            <span>Showing {filteredEntries.length} entries</span>
            <select 
              className="per-page-select"
              value={rowsPerPage}
              onChange={() => {
                // rowsPerPage is fixed for now
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
          <div className="pagination-right">
            <Button 
              variant="subtle" 
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum = i + 1;
              if (totalPages > 5) {
                if (currentPage > 3 && currentPage < totalPages - 2) {
                  pageNum = currentPage - 2 + i;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                }
              }
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? 'primary' : 'subtle'}
                  size="sm"
                  className={currentPage === pageNum ? 'page-btn active' : 'page-btn'}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button 
              variant="subtle" 
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={showDeleteConfirm !== null}
        onClose={() => setShowDeleteConfirm(null)}
        title="Delete Entry"
        size="sm"
      >
        <p className="text-slate-600">Are you sure you want to delete this entry? This action cannot be undone.</p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="subtle" onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
          <Button 
            variant="danger" 
            onClick={() => showDeleteConfirm && confirmDelete(showDeleteConfirm)}
          >
            Delete
          </Button>
        </div>
      </Modal>

      {/* Slip Modal - for viewing/printing */}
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
