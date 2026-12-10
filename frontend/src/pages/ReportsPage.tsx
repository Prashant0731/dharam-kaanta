import { FC, useState, useEffect, useMemo } from 'react';
import { 
  Activity,
  Download, 
  Printer, 
  RefreshCw,
  FileText,
  ChevronLeft, 
  ChevronRight,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Entry, Settings } from '../types';
import { entriesApi, settingsApi } from '../services/api';
import { downloadSlipPNG } from '../services/canvasPrint';
import { Button } from '../components/Button';

export const ReportsPage: FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [activeTab, setActiveTab] = useState<'log' | 'material' | 'overall' | 'vehicle' | 'audit'>('log');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterParty, setFilterParty] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(5); // 5 per page to match reference HTML
  const [showSlipModal, setShowSlipModal] = useState<Entry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAdmin = (() => { try { const u = localStorage.getItem('dharam_kaanta_user'); if (u) { const user = JSON.parse(u); return user.role === 'admin'; } } catch {} return false; })();

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [entriesData, settingsData] = await Promise.all([
          entriesApi.getAll({ limit: 10000 }),
          settingsApi.get(),
        ]);
        setEntries(entriesData);
        setSettings(settingsData);
      } catch (err) {
        console.error('Failed to load data:', err);
        alert('Failed to load data: ' + (err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();

    // Listen for storage changes (for settings updates from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dharam_kaanta_settings' && e.newValue) {
        try {
          const newSettings = JSON.parse(e.newValue);
          setSettings(newSettings);
        } catch {
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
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

  const handleExportCSV = async () => {
    if (filteredEntries.length === 0) {
      alert('No records to export!');
      return;
    }
    try {
      const blob = await entriesApi.export('excel', {
        date_from: filterFrom || undefined,
        date_to: filterTo || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `entries-report-${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export failed: ' + (err as Error).message);
    }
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

  return (
    <div className="view-section active" id="view-reports">
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">Weighbridge Reports</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Button 
              variant="primary" 
              onClick={handleExportCSV}
              style={{ background: 'var(--green-save)' }}
            >
              <Download className="w-4 h-4" />
              Export Excel (CSV)
            </Button>
            <Button 
              variant="primary" 
              onClick={handlePrintTable}
              style={{ background: '#0d9488' }}
            >
              <Printer className="w-4 h-4" />
              Print Report Table
            </Button>
            <Button 
              variant="primary" 
              onClick={handleDownloadPNG}
              style={{ background: 'var(--purple-report)' }}
            >
              <FileText className="w-4 h-4" />
              Download Report Table PNG
            </Button>
          </div>
        </div>

        <div className="panel-body">
          {/* Filter Bar */}
          <div className="filter-bar" style={{ boxShadow: 'none', background: 'var(--bg-tint)' }}>
            <div className="filter-group">
              <label htmlFor="repFrom">From Date :</label>
              <input
                id="repFrom"
                type="date"
                className="filter-input"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="repTo">To Date :</label>
              <input
                id="repTo"
                type="date"
                className="filter-input"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="repMat">Material :</label>
              <input
                id="repMat"
                type="text"
                className="filter-input"
                placeholder="All Materials"
                value={filterMaterial}
                onChange={(e) => setFilterMaterial(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="repParty">Party :</label>
              <input
                id="repParty"
                type="text"
                className="filter-input"
                placeholder="All Parties"
                value={filterParty}
                onChange={(e) => setFilterParty(e.target.value)}
              />
            </div>
            <Button variant="subtle" onClick={handleResetFilters}>
              <RefreshCw className="w-4 h-4" />
              Reset
            </Button>
          </div>

          {/* Sub Tabs */}
          <div className="sub-tabs">
            <Button
              variant={activeTab === 'log' ? 'primary' : 'subtle'}
              size="sm"
              onClick={() => setActiveTab('log')}
              className={clsx('sub-tab-btn', activeTab === 'log' && 'active')}
            >
              1. Time-wise Entry Log
            </Button>
            <Button
              variant={activeTab === 'material' ? 'primary' : 'subtle'}
              size="sm"
              onClick={() => setActiveTab('material')}
              className={clsx('sub-tab-btn', activeTab === 'material' && 'active')}
            >
              2. Material-wise Summary
            </Button>
            <Button
              variant={activeTab === 'overall' ? 'primary' : 'subtle'}
              size="sm"
              onClick={() => setActiveTab('overall')}
              className={clsx('sub-tab-btn', activeTab === 'overall' && 'active')}
            >
              3. Overall Summary
            </Button>
            <Button
              variant={activeTab === 'vehicle' ? 'primary' : 'subtle'}
              size="sm"
              onClick={() => setActiveTab('vehicle')}
              className={clsx('sub-tab-btn', activeTab === 'vehicle' && 'active')}
            >
              4. Vehicle Round Count
            </Button>
            {isAdmin && (
              <Button
                variant={activeTab === 'audit' ? 'primary' : 'subtle'}
                size="sm"
                onClick={() => setActiveTab('audit')}
                className={clsx('sub-tab-btn', activeTab === 'audit' && 'active')}
              >
                <Activity className="w-4 h-4 mr-1" />
                5. Audit Trail
              </Button>
            )}
          </div>

          {/* Tab Content */}
          <div id="reportPrintWrapper">
            {/* Log Tab */}
            <div id="rep-tab-log" className="table-scroll" style={{ display: activeTab === 'log' ? 'block' : 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>S.No.</th><th>Date & Time</th><th>Vehicle No.</th><th>Party Name</th>
                    <th>Material</th><th>Gross (Kg)</th><th>Tare (Kg)</th><th>Net (Kg)</th>
                    <th>Invoice</th><th>Remark</th>
                  </tr>
                </thead>
                <tbody id="repLogBody">
                {isLoading ? (
                  <tr>
                    <td colSpan={10} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                      Loading entries...
                    </td>
                  </tr>
                ) : paginatedEntries.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                      No records found.
                    </td>
                  </tr>
                ) : (
                    paginatedEntries.map((entry, index) => (
                      <tr key={entry.id}>
                        <td>{(currentPage - 1) * rowsPerPage + index + 1}</td>
                        <td>{entry.date} / {entry.time}</td>
                        <td><strong>{entry.vehicleNo}</strong></td>
                        <td>{entry.partyName || '-'}</td>
                        <td><span className="badge">{entry.material || '-'}</span></td>
                        <td>{entry.gross?.toLocaleString() || '-'}</td>
                        <td>{entry.tare?.toLocaleString() || '-'}</td>
                        <td><strong>{entry.net?.toLocaleString() || '-'}</strong></td>
                        <td>
                          <button 
                            type="button" 
                            className="invoice-link"
                            onClick={() => openSlip(entry)}
                          >
                            {entry.invoiceNo || '-'}
                          </button>
                        </td>
                        <td>{entry.remark || '-'}</td>
                      </tr>
                    ))
                  )}  
                </tbody>
                <tfoot id="repLogFoot">
                  {totalPages > 1 && (
                    <tr>
                      <td colSpan={10} style={{ textAlign: 'center', padding: '12px' }}>
                        <div className="flex justify-center items-center gap-2">
                          <Button 
                            size="sm" 
                            variant="subtle" 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <span className="font-medium">
                            Page {currentPage} of {totalPages}
                          </span>
                          <Button 
                            size="sm" 
                            variant="subtle" 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tfoot>
              </table>
            </div>

            {/* Material Tab */}
            <div id="rep-tab-material" className="table-scroll" style={{ display: activeTab === 'material' ? 'block' : 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Material</th><th>Entries</th><th>Total Gross (Kg)</th>
                    <th>Total Tare (Kg)</th><th>Total Net (Kg)</th><th>Total Net (Ton)</th>
                  </tr>
                </thead>
                <tbody id="repMaterialBody">
                  {materialData.map((row, i) => (
                    <tr key={i}>
                      <td><span className="badge">{row.material}</span></td>
                      <td>{row.count}</td>
                      <td>{formatNumber(row.gross)}</td>
                      <td>{formatNumber(row.tare)}</td>
                      <td><strong>{formatNumber(row.net)}</strong></td>
                      <td>{row.netTons}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Overall Tab */}
            <div id="rep-tab-overall" className="table-scroll" style={{ display: activeTab === 'overall' ? 'block' : 'none' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Metric</th><th>Value</th></tr>
                </thead>
                <tbody id="repOverallBody">
                  {overallData.map((row, i) => (
                    <tr key={i}>
                      <td className="slip-label">{row.label}</td>
                      <td className="slip-value">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Vehicle Tab */}
            <div id="rep-tab-vehicle" className="table-scroll" style={{ display: activeTab === 'vehicle' ? 'block' : 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Vehicle No.</th><th>Rounds / Trips</th><th>Materials</th>
                    <th>Total Net (Kg)</th><th>Total Net (Ton)</th>
                  </tr>
                </thead>
                <tbody id="repVehicleBody">
                  {vehicleData.map((row, i) => (
                    <tr key={i}>
                      <td><strong>{row.vehicle}</strong></td>
                      <td>{row.rounds}</td>
                      <td>{row.materials}</td>
                      <td><strong>{formatNumber(row.net)}</strong></td>
                      <td>{row.netTons}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Slip Modal */}
      <div className="modal-overlay" style={{ display: showSlipModal ? 'flex' : 'none' }}>
        <div className="modal modal-xl">
          <div className="modal-header">
            <h3>Report Slip</h3>
            <button type="button" className="modal-close" onClick={() => setShowSlipModal(null)}>&times;</button>
          </div>
          <div className="modal-body">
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
                      <td className="slip-value">
                        {showSlipModal.date} / {showSlipModal.time}
                      </td>
                    </tr>
                    <tr>
                      <td className="slip-label">Vehicle No.</td>
                      <td className="slip-colon">:</td>
                      <td className="slip-value">
                        <strong>{showSlipModal.vehicleNo}</strong>
                      </td>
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
                      <td className="slip-value">
                        {showSlipModal.gross?.toLocaleString() || '-'} Kg
                      </td>
                    </tr>
                    <tr>
                      <td className="slip-label">Tare Weight</td>
                      <td className="slip-colon">:</td>
                      <td className="slip-value">
                        {showSlipModal.tare?.toLocaleString() || '-'} Kg
                      </td>
                    </tr>
                    <tr className="slip-net-row">
                      <td className="slip-label">Net Weight</td>
                      <td className="slip-colon">:</td>
                      <td className="slip-value">
                        <strong>{showSlipModal.net?.toLocaleString() || '-'} Kg</strong>
                      </td>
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
                  {[{
                    label: 'VEHICLE PHOTO',
                    src: showSlipModal.photos?.vehicle
                  }, {
                    label: 'GROSS WEIGHT PHOTO',
                    src: showSlipModal.photos?.gross
                  }, {
                    label: 'TARE WEIGHT PHOTO',
                    src: showSlipModal.photos?.tare
                  }].map((photo, i) => (
                    <div key={i} className="slip-photo-frame">
                      <div className="slip-photo-title">{photo.label}</div>
                      <div className="slip-photo-box">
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
          </div>
        </div>
      </div>
    </div>
  );
};
