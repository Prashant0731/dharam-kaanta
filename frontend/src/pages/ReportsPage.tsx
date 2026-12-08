import { FC, useState, useEffect, useMemo } from 'react';
import { 
  Download, 
  Printer, 
  RefreshCw,
  FileText,
  ChevronLeft, 
  ChevronRight,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Entry, Settings } from '../types';
import { getSettings, getEntries } from '../services/storage';
import { downloadSlipPNG } from '../services/canvasPrint';
import { exportEntriesCSV } from '../services/backup';
import { Button } from '../components/Button';

export const ReportsPage: FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [activeTab, setActiveTab] = useState<'log' | 'material' | 'overall' | 'vehicle'>('log');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterParty, setFilterParty] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(5); // Changed from 25 to 5 to match reference HTML
  const [showSlipModal, setShowSlipModal] = useState<Entry | null>(null);

  // Load data
  useEffect(() => {
    const loadData = () => {
      setEntries(getEntries());
      setSettings(getSettings());
    };
    loadData();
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
        return true;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date + 'T' + a.time).getTime();
        const dateB = new Date(b.date + 'T' + b.time).getTime();
        return dateB - dateA;
      });
  }, [entries, filterFrom, filterTo, filterMaterial, filterParty]);

  // Pagination for log tab
  const totalPages = Math.ceil(filteredEntries.length / rowsPerPage) || 1;
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Aggregated data for material-wise tab
  const materialData = useMemo(() => {
    const map: Record<string, { count: number; gross: number; tare: number; net: number }> = {};
    filteredEntries.forEach(e => {
      const key = (e.material || 'Unspecified').trim();
      if (!map[key]) map[key] = { count: 0, gross: 0, tare: 0, net: 0 };
      map[key].count++;
      map[key].gross += e.gross || 0;
      map[key].tare += e.tare || 0;
      map[key].net += e.net || 0;
    });
    return Object.entries(map).map(([material, data]) => ({
      material,
      ...data,
      netTons: (data.net / 1000).toFixed(3),
    }));
  }, [filteredEntries]);

  // Overall summary
  const overallData = useMemo(() => {
    const sumGross = filteredEntries.reduce((sum, e) => sum + (e.gross || 0), 0);
    const sumTare = filteredEntries.reduce((sum, e) => sum + (e.tare || 0), 0);
    const sumNet = filteredEntries.reduce((sum, e) => sum + (e.net || 0), 0);
    const uniqVeh = new Set(filteredEntries.map(e => (e.vehicleNo || '').toUpperCase()).filter(Boolean)).size;
    const uniqParty = new Set(filteredEntries.map(e => (e.partyName || '').trim()).filter(Boolean)).size;
    
    return [
      { label: 'Total Weighment Entries', value: filteredEntries.length },
      { label: 'Unique Vehicles', value: uniqVeh },
      { label: 'Unique Parties', value: uniqParty },
      { label: 'Total Gross Weight', value: sumGross.toLocaleString() + ' Kg' },
      { label: 'Total Tare Weight', value: sumTare.toLocaleString() + ' Kg' },
      { label: 'Total Net Weight', value: sumNet.toLocaleString() + ' Kg (' + (sumNet / 1000).toFixed(3) + ' Ton)' },
    ];
  }, [filteredEntries]);

  // Vehicle round count
  const vehicleData = useMemo(() => {
    const map: Record<string, { rounds: number; mats: Set<string>; net: number }> = {};
    filteredEntries.forEach(e => {
      const key = (e.vehicleNo || 'UNKNOWN').trim();
      if (!map[key]) map[key] = { rounds: 0, mats: new Set(), net: 0 };
      map[key].rounds++;
      if (e.material) map[key].mats.add(e.material);
      map[key].net += e.net || 0;
    });
    return Object.entries(map)
      .map(([vehicle, data]) => ({
        vehicle,
        rounds: data.rounds,
        materials: Array.from(data.mats).join(', ') || '-',
        net: data.net,
        netTons: (data.net / 1000).toFixed(3),
      }))
      .sort((a, b) => b.rounds - a.rounds);
  }, [filteredEntries]);

  const handleResetFilters = () => {
    setFilterFrom('');
    setFilterTo('');
    setFilterMaterial('');
    setFilterParty('');
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    if (filteredEntries.length === 0) {
      alert('No records to export!');
      return;
    }
    exportEntriesCSV();
  };

  const handlePrintTable = () => {
    if (filteredEntries.length === 0) {
      alert('No records to print!');
      return;
    }
    window.print();
  };

  const handleDownloadPNG = () => {
    if (filteredEntries.length === 0) {
      alert('No records to export!');
      return;
    }
    // Generate table PNG - simplified version
    alert('PNG download functionality would be implemented here');
  };

  const openSlip = (entry: Entry) => {
    if (settings) {
      setShowSlipModal(entry);
      downloadSlipPNG({ ...entry, settings });
    }
  };

  const formatNumber = (num: number) => num.toLocaleString();

  // Build photos cell with lightbox support
  const buildPhotosCell = (photos: Entry['photos']) => {
    const thumbs: string[] = [];
    if (photos?.vehicle) thumbs.push(photos.vehicle);
    if (photos?.gross) thumbs.push(photos.gross);
    if (photos?.tare) thumbs.push(photos.tare);
    
    if (thumbs.length === 0) {
      return <span className="thumb-placeholder">—</span>;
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
    <div className="view-section active" id="view-reports">
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">
            <span>??</span>
            <span>Reports</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" onClick={handleExportCSV}>
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button variant="subtle" onClick={handlePrintTable}>
              <Printer className="w-4 h-4" />
              Print Table
            </Button>
            <Button variant="subtle" onClick={handleDownloadPNG}>
              <FileText className="w-4 h-4" />
              Download PNG
            </Button>
          </div>
        </div>

        <div className="panel-body">
          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group">
              <label htmlFor="repFrom">From</label>
              <input
                id="repFrom"
                type="date"
                className="filter-input"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="repTo">To</label>
              <input
                id="repTo"
                type="date"
                className="filter-input"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="repMat">Material</label>
              <input
                id="repMat"
                type="text"
                className="filter-input"
                placeholder="Material..."
                value={filterMaterial}
                onChange={(e) => setFilterMaterial(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="repParty">Party</label>
              <input
                id="repParty"
                type="text"
                className="filter-input"
                placeholder="Party..."
                value={filterParty}
                onChange={(e) => setFilterParty(e.target.value)}
              />
            </div>
            <Button variant="subtle" onClick={handleResetFilters}>
              <RefreshCw className="w-4 h-4" />
              Reset Filters
            </Button>
          </div>

          {/* Sub Tabs */}
          <div className="flex gap-2 mb-4 border-b border-border-soft">
            {[
              { id: 'log', label: '?? Log' },
              { id: 'material', label: '?? Material' },
              { id: 'overall', label: '?? Overall' },
              { id: 'vehicle', label: '?? Vehicle' },
            ].map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'subtle'}
                size="sm"
                onClick={() => setActiveTab(tab.id as any)}
                className={clsx('sub-tab-btn', activeTab === tab.id && 'active')}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Tab Content */}
          <div id="rep-tab-log" style={{ display: activeTab === 'log' ? 'block' : 'none' }}>
            <div className="table-card">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '50px' }}>S.No.</th>
                      <th style={{ width: '150px' }}>Date / Time</th>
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
                                className="sq-btn sq-print" 
                                title="Print Report Slip" 
                                onClick={() => openSlip(entry)}
                              >
                                <Printer className="w-4 h-4" />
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
                        <td>{filteredEntries.reduce((sum, e) => sum + (e.gross || 0), 0).toLocaleString()}</td>
                        <td>{filteredEntries.reduce((sum, e) => sum + (e.tare || 0), 0).toLocaleString()}</td>
                        <td><strong>{filteredEntries.reduce((sum, e) => sum + (e.net || 0), 0).toLocaleString()} Kg ({(filteredEntries.reduce((sum, e) => sum + (e.net || 0), 0) / 1000).toFixed(3)} Ton)</strong></td>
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
          </div>

          <div id="rep-tab-material" style={{ display: activeTab === 'material' ? 'block' : 'none' }}>
            <div className="table-card">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th style={{ width: '80px' }}>Count</th>
                      <th style={{ width: '120px' }}>Gross (Kg)</th>
                      <th style={{ width: '120px' }}>Tare (Kg)</th>
                      <th style={{ width: '130px' }}>Net (Kg)</th>
                      <th style={{ width: '100px' }}>Net (Ton)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materialData.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                          No data.
                        </td>
                      </tr>
                    ) : (
                      materialData.map((row, i) => (
                        <tr key={i}>
                          <td><strong>{row.material}</strong></td>
                          <td>{row.count}</td>
                          <td>{formatNumber(row.gross)}</td>
                          <td>{formatNumber(row.tare)}</td>
                          <td><strong>{formatNumber(row.net)}</strong></td>
                          <td><strong>{row.netTons}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div id="rep-tab-overall" style={{ display: activeTab === 'overall' ? 'block' : 'none' }}>
            <div className="table-card">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60%' }}>Parameter</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overallData.map((row, i) => (
                      <tr key={i}>
                        <td className="cell-left">{row.label}</td>
                        <td><strong>{row.value}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div id="rep-tab-vehicle" style={{ display: activeTab === 'vehicle' ? 'block' : 'none' }}>
            <div className="table-card">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Vehicle No.</th>
                      <th style={{ width: '80px' }}>Rounds</th>
                      <th style={{ width: '200px' }}>Materials</th>
                      <th style={{ width: '130px' }}>Net (Kg)</th>
                      <th style={{ width: '100px' }}>Net (Ton)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicleData.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                          No data.
                        </td>
                      </tr>
                    ) : (
                      vehicleData.map((row, i) => (
                        <tr key={i}>
                          <td><strong>{row.vehicle}</strong></td>
                          <td>{row.rounds}</td>
                          <td className="cell-left">{row.materials}</td>
                          <td><strong>{formatNumber(row.net)}</strong></td>
                          <td><strong>{row.netTons}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slip Modal */}
      <div 
        className={clsx('modal-overlay', showSlipModal && 'open')}
        onClick={() => setShowSlipModal(null)}
      >
        {showSlipModal && settings && (
          <div className="slip-modal" onClick={(e) => e.stopPropagation()}>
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
          </div>
        )}
      </div>
    </div>
  );
};
