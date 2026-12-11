import { FC, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  Edit2,
  Printer,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Entry, Settings, User } from '../types';
import { entriesApi, settingsApi } from '../services/api';
import { downloadSlipPNG } from '../services/canvasPrint';
import { Button } from '../components/Button';
import { KpiCard } from '../components/KpiCard';
import { Modal } from '../components/Modal';

export const DashboardPage: FC = () => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [filterVehicleNo, setFilterVehicleNo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5); // Default 5 per page as per reference
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [showSlipModal, setShowSlipModal] = useState<Entry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Read current user from localStorage
  useEffect(() => {
    try {
      const userStr = localStorage.getItem('dharam_kaanta_user');
      if (userStr) {
        setCurrentUser(JSON.parse(userStr));
      }
    } catch (e) {
      console.warn('Failed to parse user from localStorage:', e);
    }
  }, []);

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
        return true;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date + 'T' + a.time).getTime();
        const dateB = new Date(b.date + 'T' + b.time).getTime();
        return dateB - dateA;
      });
  }, [entries, filterFrom, filterTo, filterVehicleNo]);

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / rowsPerPage) || 1;
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // KPI values - matching reference HTML
  const today = new Date().toISOString().split('T')[0];
  const todayEntries = entries.filter((e) => e.date === today);
  const uniqueTodayVehicles = new Set(
    todayEntries.map((e) => (e.vehicleNo || '').trim().toUpperCase()).filter(Boolean)
  ).size;
  const todayNetWeight = todayEntries.reduce((sum, e) => sum + (e.net || 0), 0);

  const totalUniqueVehicles = new Set(
    entries.map((e) => (e.vehicleNo || '').trim().toUpperCase()).filter(Boolean)
  ).size;

  // Grand totals for footer
  const sumGross = filteredEntries.reduce((sum, e) => sum + (e.gross || 0), 0);
  const sumTare = filteredEntries.reduce((sum, e) => sum + (e.tare || 0), 0);
  const sumNet = filteredEntries.reduce((sum, e) => sum + (e.net || 0), 0);

  const handleFilter = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilterFrom('');
    setFilterTo('');
    setFilterVehicleNo('');
    setCurrentPage(1);
  }, []);

  const filterToday = useCallback(() => {
    setFilterFrom(today);
    setFilterTo(today);
    setFilterVehicleNo('');
    setCurrentPage(1);
  }, [today]);

  const formatNumber = (num: number) => {
    return num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  };

  const formatWeight = (num: number) => {
    return formatNumber(num) + ' Kg';
  };

  const openSlip = useCallback((entry: Entry) => {
    if (settings) {
      setShowSlipModal(entry);
      downloadSlipPNG({
        ...entry,
        settings,
      });
    }
  }, [settings]);

  const handleEdit = useCallback((entry: Entry) => {
    // Store edit data in localStorage for WorkingPage to read on mount
    // (WorkingPage might not be mounted yet when this event is dispatched)
    localStorage.setItem('dharam_kaanta_pending_edit', JSON.stringify(entry));
    // Dispatch edit event for WorkingPage to pick up
    window.dispatchEvent(new CustomEvent('dharam-kaanta-edit-entry', { detail: entry }));
    // Navigate to working page
    window.dispatchEvent(new CustomEvent('dharam-kaanta-navigate', { detail: 'working' }));
  }, []);

  const handleDelete = useCallback((entryId: number) => {
    setShowDeleteConfirm(entryId);
  }, []);

  const confirmDelete = useCallback(async (id: number) => {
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
  }, [entries]);

  // Build photos cell with thumbnails for lightbox
  const buildPhotosCell = useCallback(
    (_id: number, photos: Entry['photos']) => {
      const thumbs: string[] = [];
      if (photos?.vehicle) thumbs.push(photos.vehicle);
      if (photos?.gross) thumbs.push(photos.gross);
      if (photos?.tare) thumbs.push(photos.tare);

      if (thumbs.length === 0) {
        return (
          <div className='photos-cell'>
            <span className='thumb-placeholder'>?</span>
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
              alt='Photo'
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
    },
    []
  );

  // Pagination handlers
  const goToPage = useCallback((p: number) => {
    if (p >= 1 && p <= totalPages) {
      setCurrentPage(p);
    }
  }, [totalPages]);

  const changePerPage = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setCurrentPage(1);
  }, []);

  return (
    <div className='view-section active' id='view-dashboard'>
      {/* KPI Grid - matching reference HTML */}
      <div className='kpi-grid'>
        <KpiCard
          label='Total Vehicles'
          value={totalUniqueVehicles}
          variant='blue'
          icon={
            <svg
              width='44'
              height='44'
              viewBox='0 0 24 24'
              fill='none'
              stroke='#ffffff'
              strokeWidth='2'
            >
              <rect x='1' y='3' width='15' height='13' rx='2' />
              <polygon points='16 8 20 8 23 11 23 16 16 16 16 8' />
              <circle cx='5.5' cy='18.5' r='2.5' />
              <circle cx='18.5' cy='18.5' r='2.5' />
            </svg>
          }
        />
        <KpiCard
          label="Today's Total Vehicle"
          value={uniqueTodayVehicles}
          variant='green'
          icon={
            <svg
              width='44'
              height='44'
              viewBox='0 0 24 24'
              fill='none'
              stroke='#ffffff'
              strokeWidth='2'
            >
              <path d='M5 17H3v-5l2-5h14l2 5v5h-2' />
              <circle cx='7.5' cy='17.5' r='2.5' />
              <circle cx='16.5' cy='17.5' r='2.5' />
              <path d='M5 12h14' />
            </svg>
          }
        />
        <KpiCard
          label='Today Net Weight'
          value={formatWeight(todayNetWeight)}
          variant='purple'
          icon={
            <svg
              width='42'
              height='42'
              viewBox='0 0 24 24'
              fill='none'
              stroke='#ffffff'
              strokeWidth='2'
            >
              <path d='M6 19h12l-1.5-10h-9L6 19z' />
              <path d='M9 9a3 3 0 0 1 6 0' />
            </svg>
          }
        />
        <KpiCard
          label='Today Entries'
          value={todayEntries.length}
          variant='orange'
          icon={
            <svg
              width='42'
              height='42'
              viewBox='0 0 24 24'
              fill='none'
              stroke='#ffffff'
              strokeWidth='2.4'
            >
              <line x1='18' y1='20' x2='18' y2='8' />
              <line x1='12' y1='20' x2='12' y2='4' />
              <line x1='6' y1='20' x2='6' y2='13' />
            </svg>
          }
        />
      </div>

      {/* Filter Bar - matching reference HTML */}
      <div className='filter-bar'>
        <div className='filter-group'>
          <label htmlFor='dashFromDate'>From Date :</label>
          <input
            id='dashFromDate'
            type='date'
            className='filter-input'
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
          />
        </div>
        <div className='filter-group'>
          <label htmlFor='dashToDate'>To Date :</label>
          <input
            id='dashToDate'
            type='date'
            className='filter-input'
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
          />
        </div>
        <div className='filter-group' style={{ flex: 1, minWidth: '185px' }}>
          <label htmlFor='dashVehicleNo'>Vehicle No :</label>
          <input
            id='dashVehicleNo'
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
        <Button className='btn-primary' onClick={handleFilter}>
          <Search className='w-4 h-4' />
          Search
        </Button>
        <Button className='btn-primary' onClick={filterToday}>
          Today
        </Button>
        <Button variant='subtle' onClick={handleResetFilters}>
          All / Reset
        </Button>
      </div>

      {/* Data Table - matching reference HTML exactly */}
      <div className='table-card'>
        <div className='table-scroll'>
          <table className='data-table'>
            <thead>
              <tr>
                <th>Time</th>
                <th>S.No.</th>
                <th>Vehicle No.</th>
                <th>Party Name</th>
                <th>Gross Weight<br />(Kg)</th>
                <th>Tare Weight<br />(Kg)</th>
                <th>Net Weight<br />(Kg)</th>
                <th>Material</th>
                <th>Remark</th>
                <th>Invoice<br />Entry</th>
                <th>Photos</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id='dashboardTableBody'>
              {isLoading ? (
                <tr>
                  <td colSpan={12} style={{ padding: '28px', textAlign: 'center', color: '#64748b' }}>
                    Loading entries...
                  </td>
                </tr>
              ) : paginatedEntries.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ padding: '28px', textAlign: 'center', color: '#64748b' }}>
                    No entries found.
                    <Button
                      variant='primary'
                      style={{ marginLeft: '8px', background: 'var(--green-save)' }}
                      onClick={() => window.dispatchEvent(new CustomEvent('dharam-kaanta-goto-working'))}
                    >
                      + New Entry
                    </Button>
                    <Button variant='primary' style={{ marginLeft: '8px' }} onClick={() => {
                      const event = new CustomEvent('dharam-kaanta-load-demo');
                      window.dispatchEvent(event);
                    }}>
                      Load Demo Data
                    </Button>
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
                    <td>{formatNumber(entry.gross)}</td>
                    <td>{formatNumber(entry.tare)}</td>
                    <td><strong>{formatNumber(entry.net)}</strong></td>
                    <td>{entry.material || '-'}</td>
                    <td>{entry.remark || '-'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button
                        type='button'
                        className='invoice-link'
                        onClick={() => openSlip(entry)}
                      >
                        {entry.invoiceNo || '-'}
                      </button>
                    </td>
                    <td>{buildPhotosCell(entry.id, entry.photos || {})}</td>
                    <td>
                      <div className='action-btns'>
                        <button
                          type='button'
                          className='sq-btn sq-edit'
                          title='Edit Entry'
                          onClick={() => handleEdit(entry)}
                        >
                          <Edit2 className='w-4 h-4' />
                        </button>
                        <button
                          type='button'
                          className='sq-btn sq-print'
                          title='Print Report Slip (with 3 Photos)'
                          onClick={() => openSlip(entry)}
                        >
                          <Printer className='w-4 h-4' />
                        </button>
                        <button
                          type='button'
                          className='sq-btn sq-del'
                          title='Delete Entry'
                          onClick={() => handleDelete(entry.id)}
                          style={{ display: currentUser?.role === 'viewer' ? 'none' : 'inline-flex' }}
                        >
                          <Trash2 className='w-4 h-4' />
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
                  <td colSpan={5} className='cell-left'>
                    TOTAL ({filteredEntries.length} Entries)
                  </td>
                  <td>{formatNumber(sumGross)}</td>
                  <td>{formatNumber(sumTare)}</td>
                  <td>
                    <strong>
                      {formatNumber(sumNet)} Kg ({(sumNet / 1000).toFixed(3)} Ton)
                    </strong>
                  </td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Pagination - matching reference HTML */}
        <div className='pagination-bar'>
          <div className='pagination-left'>
            <span id='dashShowingText'>
              Showing{' '}
              {filteredEntries.length === 0
                ? 0
                : (currentPage - 1) * rowsPerPage + 1}{' '}
              to{' '}
              {Math.min(currentPage * rowsPerPage, filteredEntries.length)} of{' '}
              {filteredEntries.length} entries
            </span>
            <select id='dashPerPage' className='per-page-select' value={rowsPerPage} onChange={changePerPage}>
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
          <div className='pagination-right' id='dashPaginationBtns'>
            <Button
              variant='subtle'
              size='sm'
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              className='page-btn'
            >
              <ChevronLeft className="w-4 h-4" />
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant='subtle'
              size='sm'
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className='page-btn'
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

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={showDeleteConfirm !== null}
        onClose={() => setShowDeleteConfirm(null)}
        size='sm'
       title='Delete Entry'
      >
        <p className='text-slate-600'>Are you sure you want to delete this entry? This action cannot be undone.</p>
        <div className='flex justify-end gap-3 mt-6'>
          <Button variant='subtle' onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
          <Button variant='danger' onClick={() => showDeleteConfirm && confirmDelete(showDeleteConfirm)}>Delete</Button>
        </div>
      </Modal>

      {/* Slip Modal - for viewing/printing */}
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
