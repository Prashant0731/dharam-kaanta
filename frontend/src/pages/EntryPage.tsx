
 import { FC, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Save, RotateCcw, FileSpreadsheet, FileText, FileType, Printer, Plus, Sun, Moon, Monitor, Search, Shield, User } from 'lucide-react';
 import { Button } from '../components/Button';
 import { Input } from '../components/Input';
 import { PhotoCapture } from '../components/PhotoCapture';
 import { Toast } from '../components/Toast';
 import { WeighbridgeEntry, UserRole } from '../types';
 import { exportAll } from '../services/export';
 import { localStorageApi } from '../services/api';
 import { api } from '../services/api';

 // Default tyre types
 const DEFAULT_TYRE_TYPES = ['Radial', 'Bias', 'Tube', 'Tubeless', 'Other'];

 const createEmptyEntry = (sno: number): WeighbridgeEntry => ({
   id: crypto.randomUUID(),
   sno,
   tyreType: DEFAULT_TYRE_TYPES[0],
   vehicle: '',
   tare: '',
   gross: '',
   vehiclePhoto: '',
   grossPhoto: '',
   tarePhoto: '',
   net: 0,
   money: 0,
   saved: false,
   createdAt: new Date().toISOString(),
   updatedAt: new Date().toISOString(),
 });

 export const EntryPage: FC = () => {
   const [entries, setEntries] = useState<WeighbridgeEntry[]>([]);
   const [isLoading, setIsLoading] = useState(true);
   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
   const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
     const saved = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
     return saved || 'system';
   });
   const [searchTerm, setSearchTerm] = useState('');
   const [userRole, setUserRole] = useState<UserRole>(() => {
     const saved = localStorage.getItem('userRole') as UserRole | null;
     return saved || 'operator';
   });
   const [dateFrom, setDateFrom] = useState('');
   const [dateTo, setDateTo] = useState('');
   const [showDateFilter, setShowDateFilter] = useState(false);
   const [showPrintModal, setShowPrintModal] = useState(false);
   const [printEntry, setPrintEntry] = useState<WeighbridgeEntry | null>(null);
   const tableRef = useRef<HTMLTableElement>(null);

   // Apply theme
   useEffect(() => {
     const root = document.documentElement;
     if (theme === 'system') {
       const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
       root.classList.toggle('dark', prefersDark);
     } else {
       root.classList.toggle('dark', theme === 'dark');
     }
     localStorage.setItem('theme', theme);
   }, [theme]);

   // Load entries from API on initial load
   useEffect(() => {
     const loadEntries = async () => {
       try {
         setIsLoading(true);
         const saved = localStorageApi.getEntries();
         if (saved.length > 0) {
           setEntries(saved);
         } else {
           try {
             const apiEntries = await api.getEntries();
             setEntries(apiEntries);
             localStorageApi.saveEntries(apiEntries);
           } catch (error) {
             console.error('Failed to load entries from API:', error);
             const saved = localStorageApi.getEntries();
             if (saved.length > 0) {
               setEntries(saved);
             } else {
               setEntries(Array.from({ length: 50 }, (_, i) => createEmptyEntry(i + 1)));
             }
           }
         }
       } finally {
         setIsLoading(false);
       }
     };
     loadEntries();
   }, []);

   // Sync entries to localStorage whenever entries change
   useEffect(() => {
     if (!isLoading) {
       localStorageApi.saveEntries(entries);
     }
   }, [entries]);

   // Filter entries based on search term and date range
   const filteredEntries = useMemo(() => {
     let result = entries;
     if (searchTerm.trim()) {
       result = result.filter(entry => 
         entry.vehicle.toLowerCase().includes(searchTerm.toLowerCase())
       );
     }
     if (dateFrom) {
       result = result.filter(entry => entry.createdAt && entry.createdAt >= dateFrom);
     }
     if (dateTo) {
       result = result.filter(entry => entry.createdAt && entry.createdAt <= dateTo);
     }
     return result;
   }, [entries, searchTerm, dateFrom, dateTo]);

   // Sort: latest first, then by sno
   const sortedEntries = useMemo(() => {
     return [...filteredEntries].sort((a, b) => {
       const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
       const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
       if (dateB !== dateA) return dateB - dateA;
       return a.sno - b.sno;
     });
   }, [filteredEntries]);

   const calcNet = (tare: string, gross: string): number => {
     const t = Number(tare) || 0;
     const g = Number(gross) || 0;
     if (!t && !g) return 0;
     return g - t;  // Gross - Tare = Net
   };

   const calcMoney = (net: number): number => {
     return Number((Math.abs(net) / 5).toFixed(2));
   };

   const updateEntry = useCallback((index: number, field: keyof WeighbridgeEntry, value: string | number) => {
     setEntries(prev => {
       const newEntries = [...prev];
       const entry = { ...newEntries[index] };
       (entry as any)[field] = value;
       entry.updatedAt = new Date().toISOString();
       
       if (field === 'tare' || field === 'gross') {
         const tare = field === 'tare' ? Number(value) : Number(entry.tare);
         const gross = field === 'gross' ? Number(value) : Number(entry.gross);
         const net = calcNet(String(tare), String(gross));
         entry.net = net;
         entry.money = calcMoney(net);
       }
       
       newEntries[index] = entry;
       return newEntries;
     });
   }, []);

   const persistEntries = useCallback((newEntries: WeighbridgeEntry[]) => {
     localStorageApi.saveEntries(newEntries);
     api.bulkCreate(newEntries.filter(e => e.vehicle || e.tare || e.gross)).catch(console.error);
   }, []);

   const saveEntry = useCallback(async (index: number) => {
     if (userRole !== 'admin') {
       showToast('Permission denied: Only admins can save entries', 'error');
       return;
     }
     const actualIndex = entries.findIndex(e => e.id === sortedEntries[index]?.id);
     if (actualIndex === -1) return;

     setEntries(prev => {
       const entry = prev[actualIndex];
       if (!entry.vehicle && !entry.tare && !entry.gross && !entry.vehiclePhoto && !entry.grossPhoto && !entry.tarePhoto) {
         showToast('Entry is empty!', 'error');
         return prev;
       }

       const newEntries = [...prev];
       newEntries[actualIndex] = {
         ...entry,
         saved: true,
         updatedAt: new Date().toISOString(),
         createdAt: entry.createdAt || new Date().toISOString(),
       };
       
       persistEntries(newEntries);
       showToast('Entry saved!', 'success');
       return newEntries;
     });
   }, [entries, sortedEntries]);

   const clearEntry = useCallback((index: number) => {
     if (userRole !== 'admin') {
       showToast('Permission denied: Only admins can clear entries', 'error');
       return;
     }
     const actualIndex = entries.findIndex(e => e.id === sortedEntries[index]?.id);
     if (actualIndex === -1) return;

     setEntries(prev => {
       const newEntries = [...prev];
       const oldEntry = prev[actualIndex];
       // Preserve: Tyre Type, Vehicle Number, Tare Weight
       newEntries[actualIndex] = createEmptyEntry(actualIndex + 1);
       newEntries[actualIndex].tyreType = oldEntry.tyreType;
       newEntries[actualIndex].vehicle = oldEntry.vehicle;
       newEntries[actualIndex].tare = oldEntry.tare;
       newEntries[actualIndex].role = userRole;
       
       persistEntries(newEntries);
       showToast('Entry cleared!', 'info');
       return newEntries;
     });
   }, [sortedEntries, userRole, persistEntries]);

   const handlePrintReport = (index: number) => {
     const actualIndex = entries.findIndex(e => e.id === sortedEntries[index]?.id);
     if (actualIndex !== -1) {
       setPrintEntry(entries[actualIndex]);
       setShowPrintModal(true);
     }
   };

   const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
     setToast({ message, type });
     setTimeout(() => setToast(null), 3000);
   };

   const handleExport = (format: 'excel' | 'pdf' | 'word') => {
     const savedEntries = entries.filter(e => e.saved || e.vehicle || e.tare || e.gross);
     if (savedEntries.length === 0) {
       showToast('No data to export', 'error');
       return;
     }
     exportAll(savedEntries, format);
     showToast(`Exported to ${format.toUpperCase()}`, 'success');
   };

   const handlePrint = () => {
     window.print();
   };

   const handleAddRow = () => {
     if (userRole !== 'admin') {
       showToast('Permission denied: Only admins can add rows', 'error');
       return;
     }
     setEntries(prev => {
       const hasEmpty = prev.some(e => e.vehicle === '' && e.tare === '' && e.gross === '');
       if (hasEmpty || prev.length >= 50) return prev;
       return [...prev, createEmptyEntry(prev.length + 1)];
     });
   };

   const cycleTheme = () => {
     setTheme(prev => {
       if (prev === 'light') return 'dark';
       if (prev === 'dark') return 'system';
       return 'light';
     });
   };

   const getThemeIcon = () => {
     if (theme === 'light') return <Sun className="w-4 h-4" />;
     if (theme === 'dark') return <Moon className="w-4 h-4" />;
     return <Monitor className="w-4 h-4" />;
   };

   const cycleRole = () => {
     setUserRole(prev => {
       if (prev === 'operator') {
         localStorage.setItem('userRole', 'admin');
         return 'admin';
       }
       localStorage.setItem('userRole', 'operator');
       return 'operator';
     });
   };

   const getRoleIcon = () => {
     const role = localStorage.getItem('userRole') as UserRole | null || 'operator';
     return role === 'admin' ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />;
   };

   const getRoleLabel = () => {
     const role = localStorage.getItem('userRole') as UserRole | null || 'operator';
     return role === 'admin' ? 'Admin' : 'Operator';
   };

   // Party name - can be extended later
   const partyName = 'ABC COMPANY';

   if (isLoading) {
     return (
       <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
         <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
       </div>
     );
   }

   return (
     <div className="min-h-screen" style={{ background: 'var(--bg-page)' }}>
       {/* Header */}
       <header className="sticky top-0 z-30" style={{
         background: 'linear-gradient(90deg, #041e4d 0%, #0a3c8f 55%, #0066cc 100%)',
         color: 'var(--white)',
         boxShadow: '0 3px 12px rgba(0, 0, 0, 0.25)',
       }}>
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="flex items-center justify-between h-16">
             <div className="flex items-center gap-4">
               <div className="flex-shrink-0" style={{
                 width: '50px',
                 height: '50px',
                 background: 'rgba(255, 255, 255, 0.14)',
                 border: '1.5px solid rgba(255, 255, 255, 0.3)',
                 borderRadius: '10px',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
               }}>
                 <span style={{ fontSize: '24px' }}>⚖️</span>
               </div>
               <div>
                 <h1 style={{ fontSize: '21px', fontWeight: '800', letterSpacing: '0.2px', lineHeight: '1.15' }}>Dharam Kaanta</h1>
                 <p style={{ fontSize: '12px', color: '#dbeafe', marginTop: '2px' }}>Weighbridge Management System</p>
               </div>
             </div>
             <div className="flex items-center gap-2">
               <Button variant="ghost" size="sm" onClick={cycleTheme} aria-label="Cycle theme" style={{ background: 'rgba(255, 255, 255, 0.12)', padding: '6px 12px', borderRadius: '20px', color: '#e0f2fe', fontSize: '12.5px', fontWeight: '600' }}>
                 {getThemeIcon()}
               </Button>
               <Button variant="ghost" size="sm" onClick={cycleRole} aria-label="Toggle role" style={{
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px',
                 background: 'rgba(255, 255, 255, 0.15)',
                 padding: '7px 14px',
                 borderRadius: '24px',
                 fontWeight: '700',
                 fontSize: '14px',
                 color: 'var(--white)',
               }}>
                 {getRoleIcon()}
                 <span className="hidden sm:inline">{getRoleLabel()}</span>
               </Button>
               <Button variant="ghost" size="sm" onClick={handlePrint} aria-label="Print" style={{
                 background: 'rgba(255, 255, 255, 0.16)',
                 border: '1px solid rgba(255, 255, 255, 0.3)',
                 color: 'var(--white)',
                 width: '38px',
                 height: '38px',
                 borderRadius: '8px',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 fontSize: '17px',
               }}>
                 <Printer className="w-5 h-5" />
               </Button>
             </div>
           </div>
         </div>
         {/* Search and Filter Bar */}
         <div className="px-4 sm:px-6 lg:px-8 py-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
           <div className="flex flex-col sm:flex-row gap-3 max-w-7xl mx-auto">
             <div className="relative flex-1">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.7)' }} />
               <Input
                 type="text"
                 placeholder="Search by vehicle number..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="pl-10"
                 style={{
                   background: 'rgba(255, 255, 255, 0.1)',
                   border: '1px solid rgba(255, 255, 255, 0.3)',
                   color: 'var(--white)',
                   borderRadius: '7px',
                 }}
               />
             </div>
             <Button variant="secondary" size="sm" onClick={() => setShowDateFilter(!showDateFilter)} style={{
               background: 'rgba(255, 255, 255, 0.15)',
               border: '1px solid rgba(255, 255, 255, 0.3)',
               color: 'var(--white)',
             }}>
               <span className="flex items-center gap-1">
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2v12a2 2 0 002 2z" />
                 </svg>
                 Filter
               </span>
             </Button>
             <div className="flex gap-2">
               <Button variant="secondary" size="sm" onClick={handleExport.bind(null, 'excel')} style={{
                 background: 'rgba(255, 255, 255, 0.15)',
                 border: '1px solid rgba(255, 255, 255, 0.3)',
                 color: 'var(--white)',
               }}>
                 <FileSpreadsheet className="w-4 h-4 mr-1" />
                 Excel
               </Button>
               <Button variant="secondary" size="sm" onClick={handleExport.bind(null, 'pdf')} style={{
                 background: 'rgba(255, 255, 255, 0.15)',
                 border: '1px solid rgba(255, 255, 255, 0.3)',
                 color: 'var(--white)',
               }}>
                 <FileText className="w-4 h-4 mr-1" />
                 PDF
               </Button>
               <Button variant="secondary" size="sm" onClick={handleExport.bind(null, 'word')} style={{
                 background: 'rgba(255, 255, 255, 0.15)',
                 border: '1px solid rgba(255, 255, 255, 0.3)',
                 color: 'var(--white)',
               }}>
                 <FileType className="w-4 h-4 mr-1" />
                 Word
               </Button>
             </div>
           </div>

           {/* Date Filter */}
           {showDateFilter && (
             <div className="mt-3 flex flex-col sm:flex-row gap-3 max-w-7xl mx-auto">
               <div className="flex-1">
                 <label className="block text-xs" style={{ color: 'rgba(255, 255, 255, 0.7)', marginBottom: '4px' }}>From</label>
                 <Input
                   type="date"
                   value={dateFrom}
                   onChange={(e) => setDateFrom(e.target.value)}
                   className="w-full"
                   style={{
                     background: 'rgba(255, 255, 255, 0.1)',
                     border: '1px solid rgba(255, 255, 255, 0.3)',
                     color: 'var(--white)',
                     borderRadius: '7px',
                   }}
                 />
               </div>
               <div className="flex-1">
                 <label className="block text-xs" style={{ color: 'rgba(255, 255, 255, 0.7)', marginBottom: '4px' }}>To</label>
                 <Input
                   type="date"
                   value={dateTo}
                   onChange={(e) => setDateTo(e.target.value)}
                   className="w-full"
                   style={{
                     background: 'rgba(255, 255, 255, 0.1)',
                     border: '1px solid rgba(255, 255, 255, 0.3)',
                     color: 'var(--white)',
                     borderRadius: '7px',
                   }}
                 />
               </div>
               <Button variant="ghost" size="sm" onClick={() => { setDateFrom(''); setDateTo(''); }} style={{
                 background: 'rgba(255, 255, 255, 0.15)',
                 border: '1px solid rgba(255, 255, 255, 0.3)',
                 color: 'var(--white)',
               }}>
                 Clear
               </Button>
             </div>
           )}
         </div>
       </header>

       {/* Main Content */}
       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
         <div className="overflow-x-auto">
           <table className="w-full min-w-[1200px] text-sm" ref={tableRef} style={{
             fontSize: '13.5px',
             background: 'var(--white)',
             borderRadius: '10px',
             overflow: 'hidden',
             boxShadow: '0 3px 10px rgba(15, 23, 42, 0.06)',
             border: '1px solid var(--border-color)',
           }}>
             <thead style={{
               background: 'linear-gradient(180deg, #0b3d8c 0%, #072c69 100%)',
               color: 'var(--white)',
               position: 'sticky',
               top: '0',
               zIndex: '10',
             }}>
               <tr>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '50px' }}>S.No</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '120px' }}>Tyre Type</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '140px' }}>Vehicle No</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '100px' }}>Tare (kg)</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '100px' }}>Gross (kg)</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '100px' }}>Net (kg)</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '80px' }}>Amount</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '100px' }}>Vehicle Photo</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '100px' }}>Gross Photo</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '100px' }}>Tare Photo</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', borderRight: '1px solid rgba(255, 255, 255, 0.16)', whiteSpace: 'nowrap', width: '80px' }}>Saved</th>
                 <th style={{ padding: '11px 9px', textAlign: 'center', fontWeight: '700', whiteSpace: 'nowrap', width: '120px' }}>Actions</th>
               </tr>
             </thead>
             <tbody style={{ borderTop: 'none' }}>
               {sortedEntries.map((entry, displayIndex) => (
                 <tr key={entry.id} style={{
                   transition: 'colors',
                   background: entry.saved ? '#f0fdf4' : 'var(--white)',
                   opacity: userRole !== 'admin' ? 0.75 : 1,
                 }}>
                   <td style={{ padding: '8px 9px', textAlign: 'center', fontWeight: '600', color: 'var(--text-main)', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>{entry.sno}</td>
                   <td style={{ padding: '8px 9px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <select
                       value={entry.tyreType}
                       onChange={(e) => updateEntry(displayIndex, 'tyreType', e.target.value)}
                       disabled={userRole !== 'admin'}
                       style={{
                         width: '100%',
                         padding: '6px 8px',
                         fontSize: '13px',
                         border: '1px solid var(--border-color)',
                         borderRadius: '6px',
                         background: 'var(--white)',
                         color: 'var(--text-main)',
                         opacity: userRole !== 'admin' ? 0.5 : 1,
                       }}
                     >
                       {DEFAULT_TYRE_TYPES.map(type => (
                         <option key={type} value={type}>{type}</option>
                       ))}
                     </select>
                   </td>
                   <td style={{ padding: '8px 9px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <Input
                       type="text"
                       value={entry.vehicle}
                       onChange={(e) => updateEntry(displayIndex, 'vehicle', e.target.value.toUpperCase())}
                       placeholder="Vehicle No"
                       disabled={userRole !== 'admin'}
                       className="uppercase"
                       style={{
                         background: 'var(--white)',
                         border: '1px solid var(--border-color)',
                         borderRadius: '6px',
                         opacity: userRole !== 'admin' ? 0.5 : 1,
                       }}
                     />
                   </td>
                   <td style={{ padding: '8px 9px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <Input
                       type="number"
                       step="0.01"
                       value={entry.tare}
                       onChange={(e) => updateEntry(displayIndex, 'tare', e.target.value)}
                       placeholder="Tare"
                       disabled={userRole !== 'admin'}
                       inputMode="decimal"
                       style={{
                         background: 'var(--white)',
                         border: '1px solid var(--border-color)',
                         borderRadius: '6px',
                         opacity: userRole !== 'admin' ? 0.5 : 1,
                       }}
                     />
                   </td>
                   <td style={{ padding: '8px 9px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <Input
                       type="number"
                       step="0.01"
                       value={entry.gross}
                       onChange={(e) => updateEntry(displayIndex, 'gross', e.target.value)}
                       placeholder="Gross"
                       disabled={userRole !== 'admin'}
                       inputMode="decimal"
                       style={{
                         background: 'var(--white)',
                         border: '1px solid var(--border-color)',
                         borderRadius: '6px',
                         opacity: userRole !== 'admin' ? 0.5 : 1,
                       }}
                     />
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', fontWeight: '600', color: '#065f46', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7', fontFamily: 'monospace' }}>
                     {entry.net !== 0 ? entry.net.toFixed(2) : '-'}
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', fontWeight: '600', color: '#c0392b', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7', fontFamily: 'monospace' }}>
                     {entry.money !== 0 ? entry.money.toFixed(2) : '-'}
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <PhotoCapture
                       value={entry.vehiclePhoto}
                       onChange={(photo) => updateEntry(displayIndex, 'vehiclePhoto', photo)}
                       label="Vehicle"
                       disabled={userRole !== 'admin'}
                     />
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <PhotoCapture
                       value={entry.grossPhoto}
                       onChange={(photo) => updateEntry(displayIndex, 'grossPhoto', photo)}
                       label="Gross"
                       disabled={userRole !== 'admin'}
                     />
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <PhotoCapture
                       value={entry.tarePhoto}
                       onChange={(photo) => updateEntry(displayIndex, 'tarePhoto', photo)}
                       label="Tare"
                       disabled={userRole !== 'admin'}
                     />
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #eef2f7' }}>
                     <span style={{
                       display: 'inline-flex',
                       alignItems: 'center',
                       padding: '4px 12px',
                       borderRadius: '9999px',
                       fontSize: '11px',
                       fontWeight: '600',
                       background: entry.saved ? '#dcfce7' : '#f1f5f9',
                       color: entry.saved ? '#166534' : '#475569',
                     }}>
                       {entry.saved ? 'Saved' : 'Draft'}
                     </span>
                   </td>
                   <td style={{ padding: '8px 9px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
                     <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                       {userRole === 'admin' && (
                         <>
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => saveEntry(displayIndex)}
                             disabled={entry.saved}
                             aria-label="Save entry"
                             style={{
                               background: 'transparent',
                               color: '#16a34a',
                               border: 'none',
                               padding: '6px 10px',
                               borderRadius: '6px',
                             }}
                           >
                             <Save className="w-4 h-4" />
                           </Button>
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handlePrintReport(displayIndex)}
                             aria-label="Print report"
                             style={{
                               background: 'transparent',
                               color: '#7c1ec4',
                               border: 'none',
                               padding: '6px 10px',
                               borderRadius: '6px',
                             }}
                           >
                          <Printer className="w-4 h-4" />
                           </Button>
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => clearEntry(displayIndex)}
                             aria-label="Clear entry"
                             style={{
                               background: 'transparent',
                               color: '#64748b',
                               border: 'none',
                               padding: '6px 10px',
                               borderRadius: '6px',
                             }}
                           >
                             <RotateCcw className="w-4 h-4" />
                           </Button>
                         </>
                       )}
                     </div>
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>

         {/* Add Row Button */}
         {userRole === 'admin' && (
           <div className="mt-4 flex justify-end">
             <Button onClick={handleAddRow} style={{
               background: 'linear-gradient(90deg, #1d78ff 0%, #0b5ed7 100%)',
               color: '#ffffff',
               boxShadow: '0 3px 10px rgba(0, 0, 0, 0.28)',
               border: 'none',
             }}>
               <Plus className="w-4 h-4 mr-2" />
               Add Row
             </Button>
           </div>
         )}

         {/* Role Info Banner */}
         {userRole !== 'admin' && (
           <div className="mt-6 p-4" style={{
             background: 'rgba(13, 110, 253, 0.1)',
             border: '1px solid rgba(13, 110, 253, 0.2)',
             borderRadius: '10px',
           }}>
             <div className="flex items-center gap-3">
               <User className="w-5 h-5" style={{ color: '#3b82f6' }} />
               <div style={{ color: '#1e40af', fontSize: '14px' }}>
                 <p style={{ fontWeight: '600' }}>Operator Mode (Read-Only)</p>
                 <p>You can view entries but cannot save, clear, or add rows. Switch to Admin mode to edit.</p>
               </div>
             </div>
           </div>
         )}
       </main>

       {/* Print Report Modal */}
       {showPrintModal && printEntry && (
         <div className="modal-overlay open" onClick={() => setShowPrintModal(false)} style={{
           background: 'rgba(15, 23, 42, 0.72)',
         }}>
           <div className="slip-sheet" onClick={(e) => e.stopPropagation()}>
             <div className="slip-top">
               <h2>Dharam Kaanta</h2>
               <p>Weighbridge Weight Report</p>
               <span className="slip-subtitle">VEHICLE WEIGHT REPORT</span>
             </div>
             <table className="slip-seq-table">
               <tbody>
                 <tr>
                   <td className="slip-seq-label">Vehicle Number</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{printEntry.vehicle || '-'}</td>
                 </tr>
                 <tr>
                   <td className="slip-seq-label">Party Name</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{partyName}</td>
                 </tr>
                 <tr>
                   <td className="slip-seq-label">Tyre Type</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{printEntry.tyreType || '-'}</td>
                 </tr>
                 <tr>
                   <td className="slip-seq-label">Gross Weight</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{printEntry.gross ? `\${Number(printEntry.gross).toLocaleString()} KG` : '-'}</td>
                 </tr>
                 <tr>
                   <td className="slip-seq-label">Tare Weight</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{printEntry.tare ? `\${Number(printEntry.tare).toLocaleString()} KG` : '-'}</td>
                 </tr>
                 <tr className="slip-net-row">
                   <td className="slip-seq-label">Net Weight</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{printEntry.net !== 0 ? `\${printEntry.net.toLocaleString()} KG` : '-'}</td>
                 </tr>
                 <tr>
                   <td className="slip-seq-label">Material</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">JSP</td>
                 </tr>
                 <tr>
                   <td className="slip-seq-label">Remark</td>
                   <td className="slip-seq-colon">:</td>
                   <td className="slip-seq-val">{printEntry.vehicle ? `Vehicle: \${printEntry.vehicle}` : ''}</td>
                 </tr>
               </tbody>
             </table>
             <div style={{ marginTop: '10px', fontSize: '13px', fontWeight: '700', color: '#111827', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '1px' }}>
               VEHICLE &amp; WEIGHT PHOTOS
             </div>
             <div className="slip-photos-grid">
               <div className="slip-photo-frame">
                 <div className="slip-photo-title">Vehicle Photo</div>
                 <div className="slip-photo-box">
                   {printEntry.vehiclePhoto ? (
                     <img src={printEntry.vehiclePhoto} alt="Vehicle Photo" />
                   ) : (
                     <div style={{ color: '#9ca3af', textAlign: 'center', padding: '20px' }}>No Photo</div>
                   )}
                 </div>
               </div>
               <div className="slip-photo-frame">
                 <div className="slip-photo-title">Gross Weight Photo</div>
                 <div className="slip-photo-box">
                   {printEntry.grossPhoto ? (
                     <img src={printEntry.grossPhoto} alt="Gross Weight Photo" />
                   ) : (
                     <div style={{ color: '#9ca3af', textAlign: 'center', padding: '20px' }}>No Photo</div>
                   )}
                 </div>
               </div>
               <div className="slip-photo-frame">
                 <div className="slip-photo-title">Tare Weight Photo</div>
                 <div className="slip-photo-box">
                   {printEntry.tarePhoto ? (
                     <img src={printEntry.tarePhoto} alt="Tare Weight Photo" />
                   ) : (
                     <div style={{ color: '#9ca3af', textAlign: 'center', padding: '20px' }}>No Photo</div>
                   )}
                 </div>
               </div>
             </div>
             <div style={{ marginTop: '20px', textAlign: 'right' }}>
               <Button onClick={() => { window.print(); setShowPrintModal(false); }} style={{
                 background: '#7c1ec4',
                 color: '#ffffff',
                 border: 'none',
                 padding: '10px 20px',
                 borderRadius: '7px',
                 fontWeight: '700',
                 fontSize: '14px',
                 display: 'inline-flex',
                 alignItems: 'center',
                 gap: '8px',
               }}>
                 <Printer className="w-4 h-4" />
                 Print Report
               </Button>
               <Button onClick={() => setShowPrintModal(false)} variant="secondary" style={{
                 marginLeft: '10px',
                 background: '#475569',
                 color: '#ffffff',
                 border: 'none',
                 padding: '10px 20px',
                 borderRadius: '7px',
                 fontWeight: '700',
                 fontSize: '14px',
               }}>
                 Close
               </Button>
             </div>
           </div>
         </div>
       )}

       {toast && (
         <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
       )}
     </div>
   );
 };
