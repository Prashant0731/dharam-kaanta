import { FC, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Edit2,
  Printer,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Entry, Settings } from '../types';
import { entriesApi, settingsApi } from '../services/api';
import { downloadSlipPNG } from '../services/canvasPrint';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';

export const SearchPage: FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [filterVehicleNo, setFilterVehicleNo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [showSlipModal, setShowSlipModal] = useState<Entry | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [entriesData, settingsData] = await Promise.all([
          entriesApi.getAll({ limit: 1000 }),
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
      .filter((entry) => {
        if (filterFrom && entry.date < filterFrom) return false;
        if (filterTo && entry.date > filterTo) return false;
        if (
          filterVehicleNo &&
          !(entry.vehicleNo || '').toLowerCase().includes(filterVehicleNo.toLowerCase())
        )
          return false;
        if (searchTerm.trim()) {
          const term = searchTerm.toLowerCase().trim();
          const matches =
            (entry.vehicleNo || '').toLowerCase().includes(term) ||
            (entry.partyName || '').toLowerCase().includes(term) ||
            (entry.material || '').toLowerCase().includes(term) ||
            (entry.invoiceNo || '').toLowerCase().includes(term) ||
            (entry.remark || '').toLowerCase().includes(term);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date + 'T' + a.time).getTime();
        const dateB = new Date(b.date + 'T' + b.time).getTime();
        return dateB - dateA;
      });
  }, [entries, filterFrom, filterTo, filterVehicleNo, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / rowsPerPage) || 1;
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleFilter = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilterFrom('');
    setFilterTo('');
    setFilterVehicleNo('');
    setSearchTerm('');
    setCurrentPage(1);
  }, []);

  const goToPage = useCallback((p: number) => {
    if (p >= 1 && p <= totalPages) {
      setCurrentPage(p);
    }
  }, [totalPages]);

  const changePerPage = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setCurrentPage(1);
  }, []);

  // Build photos cell with lightbox support
  const buildPhotosCell = (photos: Entry['photos']) => {
    const thumbs: string[] = [];
    if (photos?.vehicle) thumbs.push(photos.vehicle);
    if (photos?.gross) thumbs.push(photos.gross);
    if (photos?.tare) thumbs.push(photos.tare);
    
    if (thumbs.length === 0) {
      return (
        <div className='photos-cell'>
          <span className='thumb-placeholder'>—</span>
        </div>
      );
    }

    // Build all photos array for lightbox
    const allPhotos = [
      { label: 'Vehicle Photo', src: photos.vehicle },
      { label: 'Gross Weight Photo', src: photos.gross },
      { label: 'Tare Weight Photo', src: photos.tare },
    ].filter((p) => p.src);

    return (
      <div className='photos-cell'>
        {thumbs.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={'Photo ' + (i + 1)}
            className='thumb-img'
            onClick={(e) => {
              e.stopPropagation();
              const photoIndex = allPhotos.findIndex((p) => p.src === src);
              (window as any).openLightbox?.(allPhotos, photoIndex);
            }}
          />
        ))}
      </div>
    );
  };

  const handleEdit = (entry: Entry) => {
    // Dispatch custom event to navigate to working page with entry data
    window.dispatchEvent(new CustomEvent('dharam-kaanta-edit-entry', { detail: entry }));
    window.dispatchEvent(new CustomEvent('dharam-kaanta-goto-working'));
  };

  const handleDelete = (id: number) => {
    setShowDeleteConfirm(id);
  };

  const confirmDelete = async (id: number) => {
    try {
      // Find the entry to get the backend UUID (stored in invoiceNo)
      const entry = entries.find((e) => e.id === id);
      if (entry && entry.invoiceNo) {
        await entriesApi.delete(entry.invoiceNo);
      }
      // Refresh entries from API
      const updatedEntries = await entriesApi.getAll({ limit: 1000 });
      setEntries(updatedEntries);
    } catch (err) {
      alert('Error deleting entry: ' + (err as Error).message);
    } finally {
      setShowDeleteConfirm(null);
    }
  };

  const openSlip = (entry: Entry) => {
    if (settings) {
      setShowSlipModal(entry);
      downloadSlipPNG({ ...entry, settings });
    }
  };

  return (
    <div className='view-section active' id='view-search'>
      <div className='panel-card'>
        <div className='panel-header'>
          <div className='panel-title'>Instant Multi-Field Search</div>
        </div>
        <div className='panel-body'>
          {/* Filter Bar - matching Dashboard */}
          <div className='filter-bar'>
            <div className='filter-group'>
              <label htmlFor='searchFromDate'>From Date :</label>
              <input
                id='searchFromDate'
                type='date'
                className='filter-input'
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
              />
            </div>
            <div className='filter-group'>
              <label htmlFor='searchToDate'>To Date :</label>
              <input
                id='searchToDate'
                type='date'
                className='filter-input'
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
              />
            </div>
            <div className='filter-group' style={{ flex: 1, minWidth: '185px' }}>
              <label htmlFor='searchVehicleNo'>Vehicle No :</label>
              <input
                id='searchVehicleNo'
                type='text'
                className='filter-input'
                style={{ flex: 1 }}
                placeholder='Enter Vehicle No.'
                value={filterVehicleNo}
                onChange={(e) => setFilterVehicleNo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFilter();
                }}
              />
            </div>
            <div className='filter-group' style={{ flex: 2, minWidth: '220px' }}>
              <label htmlFor='globalSearchInput'>Search :</label>
              <input
                type='text'
                id='globalSearchInput'
                className='filter-input'
                style={{ flex: 1 }}
                placeholder='Search Vehicle No, Party Name, Material, Invoice No, or Remark...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button className='btn-primary' onClick={handleFilter}>
              <Search className='w-4 h-4' />
              Search
            </Button>
            <Button variant='subtle' onClick={handleResetFilters}>
              All / Reset
            </Button>
          </div>

          {/* Results Table */}
          <div className='table-scroll'>
            <table className='data-table'>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>S.No.</th>
                  <th>Vehicle No.</th>
                  <th>Party Name</th>
                  <th>Material</th>
                  <th>Net (Kg)</th>
                  <th>Invoice</th>
                  <th>Photos</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id='searchTableBody'>
                {isLoading ? (
                  <tr>
                    <td colSpan={9} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                      Loading entries...
                    </td>
                  </tr>
                ) : paginatedEntries.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                      {searchTerm || filterFrom || filterTo || filterVehicleNo ? 'No matching records.' : 'No entries yet. Add some data from the Working Panel.'}
                    </td>
                  </tr>
                ) : (
                  paginatedEntries.map((entry, index) => (
                    <tr key={entry.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {entry.time || ''}
                        <span className='sub-date'>{entry.date || ''}</span>
                      </td>
                      <td>{(currentPage - 1) * rowsPerPage + index + 1}</td>
                      <td><strong>{entry.vehicleNo}</strong></td>
                      <td className='cell-left'>{entry.partyName || '-'}</td>
                      <td><span className='badge'>{entry.material || '-'}</span></td>
                      <td><strong>{entry.net?.toLocaleString() || '-'}</strong></td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <button 
                          type='button' 
                          className='invoice-link'
                          onClick={() => openSlip(entry)}
                        >
                          {entry.invoiceNo || '-'}
                        </button>
                      </td>
                      <td>{buildPhotosCell(entry.photos || {})}</td>
                      <td>
                        <div className='action-btns'>
                          <button 
                            type='button' 
                            className='sq-btn sq-edit' 
                            title='Edit' 
                            onClick={() => handleEdit(entry)}
                          >
                            <Edit2 className='w-4 h-4' />
                          </button>
                          <button 
                            type='button' 
                            className='sq-btn sq-print' 
                            title='Print Report Slip' 
                            onClick={() => openSlip(entry)}
                          >
                            <Printer className='w-4 h-4' />
                          </button>
                          <button 
                            type='button' 
                            className='sq-btn sq-del' 
                            title='Delete' 
                            onClick={() => handleDelete(entry.id)}
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination - matching Dashboard */}
          <div className='pagination-bar'>
            <div className='pagination-left'>
              <span>
                Showing{' '}
                {filteredEntries.length === 0
                  ? 0
                  : (currentPage - 1) * rowsPerPage + 1}{' '}
                to{' '}
                {Math.min(currentPage * rowsPerPage, filteredEntries.length)} of{' '}
                {filteredEntries.length} entries
              </span>
              <select className='per-page-select' value={rowsPerPage} onChange={changePerPage}>
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>
            <div className="pagination-right">
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(1)}
                disabled={currentPage === 1}
                className="page-btn"
              >
                <ChevronLeft className="w-4 h-4" />
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="page-btn"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum = i + 1;
                const startPage = Math.max(1, Math.min(totalPages - 4, currentPage - 2));
                pageNum = startPage + i;
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "primary" : "subtle"}
                    size="sm"
                    className={currentPage === pageNum ? "page-btn active" : "page-btn"}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(totalPages)}
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                <ChevronRight className="w-4 h-4" />
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={showDeleteConfirm !== null}
        onClose={() => setShowDeleteConfirm(null)}
        title='Delete Entry'
        size='sm'
      >
        <p className='text-slate-600'>Are you sure you want to delete this entry? This action cannot be undone.</p>
        <div className='flex justify-end gap-3 mt-6'>
          <Button variant='subtle' onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
          <Button 
            variant='danger' 
            onClick={() => showDeleteConfirm && confirmDelete(showDeleteConfirm)}
          >
            Delete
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
                  <td className='slip-value'>{showSlipModal.date} / {showSlipModal.time}</td>
                </tr>
                <tr>
                  <td className='slip-label'>Vehicle No.</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'><strong>{showSlipModal.vehicleNo}</strong></td>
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
                  <td className='slip-value'>{showSlipModal.gross?.toLocaleString() || '-'} Kg</td>
                </tr>
                <tr>
                  <td className='slip-label'>Tare Weight</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'>{showSlipModal.tare?.toLocaleString() || '-'} Kg</td>
                </tr>
                <tr className='slip-net-row'>
                  <td className='slip-label'>Net Weight</td>
                  <td className='slip-colon'>:</td>
                  <td className='slip-value'><strong>{showSlipModal.net?.toLocaleString() || '-'} Kg</strong></td>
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
