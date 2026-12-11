// 'use client';

// import { useState, useEffect, useRef, useMemo, Fragment } from 'react';
// import { useRouter } from 'next/navigation';
// import Image from 'next/image';
// import { Manrope, JetBrains_Mono, DM_Sans } from 'next/font/google';
// import {
//   FiEye,
//   FiTrash2,
//   FiX,
//   FiSearch,
//   FiFilter,
//   FiPlus,
//   FiSave,
//   FiArrowLeft,
//   FiHome,
//   FiRefreshCw,
//   FiEdit,
//   FiPrinter,
//   FiCheckSquare,
//   FiColumns,
//   FiChevronUp,
//   FiChevronDown,
//   FiChevronRight,
//   FiPaperclip,
//   FiRepeat,
// } from 'react-icons/fi';
// import { HiDotsHorizontal } from 'react-icons/hi';

// const manrope = Manrope({
//   subsets: ['latin'],
//   weight: ['400', '500', '600', '700'],
// });

// const jetbrainsMono = JetBrains_Mono({
//   subsets: ['latin'],
//   weight: ['400', '500', '600', '700'],
// });

// const dmSans = DM_Sans({
//   subsets: ['latin'],
//   weight: ['400', '500', '600', '700'],
//   variable: '--font-dm-sans', // optional: only if using CSS variable
// });

// const labelClass = 'block text-base font-medium text-black mb-1.5';
// const inputClass = `${jetbrainsMono.className} qt-bold-caret w-full bg-transparent border-0 border-b border-gray-300 px-0 py-3 text-base text-black caret-black placeholder-gray-400 focus:outline-none focus:border-black focus:ring-0 transition disabled:opacity-40 disabled:cursor-not-allowed`;
// const sectionHeadingClass =
//   'text-xl font-bold text-black uppercase tracking-wide';

// const RequiredStar = () => <span className="text-red-600">*</span>;

// const DRAFT_STORAGE_KEY = 'quotations_form_draft_v1';

// const FORM_STEPS = [
//   { id: 0, label: 'Basic Information' },
//   { id: 1, label: 'Client Information' },
//   { id: 2, label: 'Products / Items' },
//   { id: 3, label: 'Terms & Conditions & Documents' },
// ] as const;

// const MONTHS = [
//   'January',
//   'February',
//   'March',
//   'April',
//   'May',
//   'June',
//   'July',
//   'August',
//   'September',
//   'October',
//   'November',
//   'December',
// ];

// const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// const toIsoDate = (year: number, monthIndex: number, day: number): string => {
//   const mm = String(monthIndex + 1).padStart(2, '0');
//   const dd = String(day).padStart(2, '0');
//   return `${year}-${mm}-${dd}`;
// };

// const parseIsoDate = (iso: string): Date | null => {
//   if (!iso) return null;
//   const datePart = iso.slice(0, 10);
//   const parts = datePart.split('-').map(Number);
//   if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
//   const [y, m, d] = parts;
//   return new Date(y, m - 1, d);
// };

// const formatDateDayMonthYear = (iso: string): string => {
//   if (!iso) return '';
//   const datePart = iso.slice(0, 10);
//   const parts = datePart.split('-').map(Number);
//   if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
//   const [y, m, d] = parts;
//   const monthName = MONTHS[m - 1];
//   if (!monthName) return iso;
//   return `${d} ${monthName} ${y}`;
// };

// const formatCommas = (
//   val: number | string | null | undefined,
//   decimals?: number
// ): string => {
//   if (val === '' || val === null || val === undefined) return '';
//   const cleaned = String(val).replace(/,/g, '').trim();
//   if (!cleaned) return '';
//   const num = Number(cleaned);
//   if (Number.isNaN(num)) return String(val);

//   if (typeof decimals === 'number') {
//     return num.toLocaleString('en-US', {
//       minimumFractionDigits: decimals,
//       maximumFractionDigits: decimals,
//     });
//   }

//   const parts = cleaned.split('.');
//   const intPart = Number(parts[0] || 0).toLocaleString('en-US');
//   return parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
// };

// const parseCommaNumber = (val: string): number => {
//   const cleaned = val.replace(/,/g, '').trim();
//   if (!cleaned) return 0;
//   const num = Number(cleaned);
//   return Number.isNaN(num) ? 0 : num;
// };

// const sanitizeDecimalInput = (raw: string): string => {
//   const cleaned = raw.replace(/[^0-9.]/g, '');
//   const parts = cleaned.split('.');
//   return parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
// };

// const capitalizeWords = (raw: string): string => {
//   return raw.replace(
//     /(^|\s+)([a-zA-Z])/g,
//     (_match, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`
//   );
// };

// const handleReferenceInputChange = (rawInput: string): string => {
//   const upper = rawInput.toUpperCase();
//   const letters = upper.replace(/[^A-Z]/g, '').slice(0, 3);
//   const digits = upper.replace(/[^0-9]/g, '').slice(0, 3);

//   if (letters.length === 3) {
//     return `${letters}-${digits}`;
//   }
//   return letters;
// };

// const formatReferenceNo = (raw: string): string => {
//   const upper = raw.toUpperCase();
//   const letters = upper.replace(/[^A-Z]/g, '').slice(0, 3);
//   const digits = upper.replace(/[^0-9]/g, '').slice(0, 3);

//   if (!letters && !digits) return '';
//   const finalLetters = letters.padEnd(3, 'A').slice(0, 3);
//   return `${finalLetters}-${digits.padStart(3, '0')}`;
// };

// // R0 = original (no revision), R1 = "Rev-1", R2 = "Rev-2" ...
// const getRevisionNumber = (revision?: string | null): number => {
//   if (!revision) return 0;
//   const match = String(revision).match(/(\d+)/);
//   return match ? Number(match[1]) : 0;
// };

// const formatRevisionShort = (revision?: string | null): string =>
//   `R${getRevisionNumber(revision)}`;

// const normalizeRefKey = (ref?: string | null): string =>
//   (ref || '').trim().toUpperCase();

// // Quotation ID is still generated for the database, but never shown on the frontend
// const generateQuotationId = (): string =>
//   `QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

// interface UploadedDocument {
//   name: string;
//   url: string;
//   size?: number;
//   type?: string;
// }

// const uploadDocumentFile = async (file: File): Promise<UploadedDocument> => {
//   const body = new FormData();
//   body.append('file', file);

//   const res = await fetch('/api/quotations?action=upload', {
//     method: 'POST',
//     body,
//   });

//   const rawText = await res.text();
//   let data: {
//     success?: boolean;
//     url?: string;
//     name?: string;
//     error?: string;
//   } = {};

//   try {
//     data = JSON.parse(rawText);
//   } catch {
//     throw new Error(`Upload failed with status ${res.status}`);
//   }

//   if (!res.ok || !data.success || !data.url) {
//     throw new Error(data.error || `Failed to upload ${file.name}`);
//   }

//   return {
//     name: data.name || file.name,
//     url: data.url,
//     size: file.size,
//     type: file.type,
//   };
// };

// const escapeHtml = (val: unknown): string => {
//   if (val === null || val === undefined) return '';
//   return String(val)
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;')
//     .replace(/'/g, '&#39;');
// };

// interface CustomDateInputProps {
//   value: string;
//   onChange: (value: string) => void;
//   required?: boolean;
//   placeholder?: string;
// }

// function CustomDateInput({
//   value,
//   onChange,
//   required = false,
//   placeholder = '11 December 2026',
// }: CustomDateInputProps) {
//   const [open, setOpen] = useState(false);
//   const wrapperRef = useRef<HTMLDivElement>(null);

//   const selectedDate = parseIsoDate(value);
//   const initialView = selectedDate || new Date();
//   const [viewYear, setViewYear] = useState(initialView.getFullYear());
//   const [viewMonth, setViewMonth] = useState(initialView.getMonth());

//   useEffect(() => {
//     const parsed = parseIsoDate(value);
//     if (parsed) {
//       setViewYear(parsed.getFullYear());
//       setViewMonth(parsed.getMonth());
//     }
//   }, [value]);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         wrapperRef.current &&
//         !wrapperRef.current.contains(event.target as Node)
//       ) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
//   const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
//   const today = new Date();
//   const todayIso = toIsoDate(
//     today.getFullYear(),
//     today.getMonth(),
//     today.getDate()
//   );

//   const cells: Array<{ day: number | null; iso: string | null }> = [];
//   for (let i = 0; i < firstDayOfMonth; i++) {
//     cells.push({ day: null, iso: null });
//   }
//   for (let d = 1; d <= daysInMonth; d++) {
//     cells.push({ day: d, iso: toIsoDate(viewYear, viewMonth, d) });
//   }

//   const handlePrevMonth = () => {
//     if (viewMonth === 0) {
//       setViewMonth(11);
//       setViewYear((y) => y - 1);
//     } else {
//       setViewMonth((m) => m - 1);
//     }
//   };

//   const handleNextMonth = () => {
//     if (viewMonth === 11) {
//       setViewMonth(0);
//       setViewYear((y) => y + 1);
//     } else {
//       setViewMonth((m) => m + 1);
//     }
//   };

//   return (
//     <div ref={wrapperRef} className="relative">
//       <div className="relative flex items-center">
//         <input
//           type="text"
//           readOnly
//           required={required}
//           value={formatDateDayMonthYear(value)}
//           placeholder={placeholder}
//           onClick={() => setOpen((prev) => !prev)}
//           onFocus={() => setOpen(true)}
//           className={`${inputClass} pr-8 cursor-pointer`}
//         />
//         <button
//           type="button"
//           aria-label="Toggle calendar"
//           onClick={() => setOpen((prev) => !prev)}
//           className="absolute right-0 py-2 text-black hover:opacity-70 transition cursor-pointer"
//         >
//           <svg
//             className="w-4 h-4"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
//             <line x1="16" y1="2" x2="16" y2="6" />
//             <line x1="8" y1="2" x2="8" y2="6" />
//             <line x1="3" y1="10" x2="21" y2="10" />
//           </svg>
//         </button>
//       </div>

//       {open && (
//         <div
//           className={`${manrope.className} absolute z-30 mt-2 w-72 rounded-xl border border-black bg-white p-4 shadow-xl`}
//         >
//           <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
//             <button
//               type="button"
//               onClick={handlePrevMonth}
//               className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-black hover:bg-black hover:text-white transition text-sm font-semibold cursor-pointer"
//               aria-label="Previous month"
//             >
//               ‹
//             </button>
//             <div
//               className={`${jetbrainsMono.className} text-sm font-bold text-black`}
//             >
//               {MONTHS[viewMonth]} {viewYear}
//             </div>
//             <button
//               type="button"
//               onClick={handleNextMonth}
//               className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-black hover:bg-black hover:text-white transition text-sm font-semibold cursor-pointer"
//               aria-label="Next month"
//             >
//               ›
//             </button>
//           </div>

//           <div
//             className={`${jetbrainsMono.className} grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-500 mb-1.5`}
//           >
//             {WEEKDAYS.map((wd) => (
//               <div key={wd} className="py-1">
//                 {wd}
//               </div>
//             ))}
//           </div>

//           <div
//             className={`${jetbrainsMono.className} grid grid-cols-7 gap-1 text-center text-xs`}
//           >
//             {cells.map((cell, idx) => {
//               if (!cell.day || !cell.iso) {
//                 return <div key={`empty-${idx}`} className="h-8" />;
//               }
//               const isSelected = value.slice(0, 10) === cell.iso;
//               const isToday = todayIso === cell.iso;

//               return (
//                 <button
//                   key={cell.iso}
//                   type="button"
//                   onClick={() => {
//                     onChange(cell.iso!);
//                     setOpen(false);
//                   }}
//                   className={`h-8 rounded-lg font-medium transition flex items-center justify-center cursor-pointer ${
//                     isSelected
//                       ? 'bg-black text-white font-bold'
//                       : isToday
//                       ? 'border border-black text-black font-bold hover:bg-gray-100'
//                       : 'text-black hover:bg-gray-100'
//                   }`}
//                 >
//                   {cell.day}
//                 </button>
//               );
//             })}
//           </div>

//           <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100 text-xs">
//             <button
//               type="button"
//               onClick={() => {
//                 onChange('');
//                 setOpen(false);
//               }}
//               className="text-gray-500 hover:text-black font-medium cursor-pointer"
//             >
//               Clear
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 onChange(todayIso);
//                 setViewYear(today.getFullYear());
//                 setViewMonth(today.getMonth());
//                 setOpen(false);
//               }}
//               className="text-black font-bold hover:underline cursor-pointer"
//             >
//               Today
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// interface Product {
//   id: string;
//   description: string;
//   quantity: number | '';
//   unit: string;
//   unit_price: number | '';
//   amount: number | '';
//   gst_applicable?: boolean;
// }

// interface Quotation {
//   id?: string;
//   quotation_id?: string;
//   reference_no: string;
//   date: string;
//   status: string;
//   revision?: string | null;
//   revision_date?: string | null;
//   client: string;
//   company: string;
//   customer_email: string;
//   customer_phone: string;
//   address: string;
//   project_name: string;
//   subject: string;
//   sales_person: string;
//   prepared_by: string;
//   products: Product[];
//   subtotal: number | '';
//   discount: number | '';
//   gst_percent: number | '';
//   gst: number | '';
//   total_price: number | '';
//   terms_and_conditions: string[];
//   quotation_attachments: UploadedDocument[];
//   drawing_attachments: UploadedDocument[];
//   sld_document: UploadedDocument | null;
//   other_documents: UploadedDocument[];
//   notes: string;
//   created_at?: string;
// }

// interface ToastState {
//   id: number;
//   text: string;
//   type: 'success' | 'error';
// }

// type TableColumnKey =
//   | 'sno'
//   | 'reference_no'
//   | 'client'
//   | 'company'
//   | 'date'
//   | 'status'
//   | 'total_price'
//   | 'actions';

// interface TableColumnConfig {
//   key: TableColumnKey;
//   label: string;
//   visible: boolean;
// }

// const DEFAULT_COLUMNS: TableColumnConfig[] = [
//   { key: 'sno', label: 'S.No', visible: true },
//   { key: 'reference_no', label: 'Reference No', visible: true },
//   { key: 'client', label: 'Client', visible: true },
//   { key: 'company', label: 'Company', visible: true },
//   { key: 'date', label: 'Date', visible: true },
//   { key: 'status', label: 'Status', visible: true },
//   { key: 'total_price', label: 'Total', visible: true },
//   { key: 'actions', label: 'Actions', visible: true },
// ];

// const emptyProduct = (): Product => ({
//   id: crypto.randomUUID(),
//   description: '',
//   quantity: 1,
//   unit: 'Nos',
//   unit_price: '',
//   amount: '',
//   gst_applicable: true,
// });

// const initialForm: Quotation = {
//   reference_no: '',
//   date: new Date().toISOString().slice(0, 10),
//   status: 'Draft',
//   revision: null,
//   revision_date: null,
//   client: '',
//   company: '',
//   customer_email: '',
//   customer_phone: '',
//   address: '',
//   project_name: '',
//   subject: '',
//   sales_person: '',
//   prepared_by: '',
//   products: [emptyProduct()],
//   subtotal: '',
//   discount: '',
//   gst_percent: 18,
//   gst: '',
//   total_price: '',
//   terms_and_conditions: [''],
//   quotation_attachments: [],
//   drawing_attachments: [],
//   sld_document: null,
//   other_documents: [],
//   notes: '',
// };

// const normalizeQuotationDocuments = (
//   item: Partial<Quotation>
// ): Pick<
//   Quotation,
//   | 'quotation_attachments'
//   | 'drawing_attachments'
//   | 'sld_document'
//   | 'other_documents'
// > => ({
//   quotation_attachments: Array.isArray(item.quotation_attachments)
//     ? item.quotation_attachments
//     : [],
//   drawing_attachments: Array.isArray(item.drawing_attachments)
//     ? item.drawing_attachments
//     : [],
//   sld_document: item.sld_document || null,
//   other_documents: Array.isArray(item.other_documents)
//     ? item.other_documents
//     : [],
// });

// const renderDocRow = (
//   doc: UploadedDocument,
//   onRemove: () => void,
//   key: string
// ) => (
//   <div
//     key={key}
//     className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs border border-gray-200"
//   >
//     <div className="flex items-center gap-2 min-w-0">
//       <FiPaperclip
//         className="w-3.5 h-3.5 text-gray-600 shrink-0"
//         aria-hidden="true"
//       />
//       <a
//         href={doc.url}
//         target="_blank"
//         rel="noreferrer"
//         className="font-medium text-black underline truncate"
//       >
//         {doc.name}
//       </a>
//     </div>
//     <button
//       type="button"
//       onClick={onRemove}
//       aria-label={`Remove ${doc.name}`}
//       className="text-red-600 hover:bg-red-50 p-1 rounded cursor-pointer shrink-0"
//     >
//       <FiX className="w-3.5 h-3.5" />
//     </button>
//   </div>
// );

// export default function QuotationsPage() {
//   const router = useRouter();
//   const [quotations, setQuotations] = useState<Quotation[]>([]);
//   const [form, setForm] = useState<Quotation>(initialForm);
//   const [activeStep, setActiveStep] = useState<number>(0);
//   const [discountDisplay, setDiscountDisplay] = useState<string>('');
//   const [gstPercentDisplay, setGstPercentDisplay] = useState<string>('18');
//   const [productDisplays, setProductDisplays] = useState<
//     Record<string, { quantity?: string; unit_price?: string }>
//   >({});
//   const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
//   const [pageLoading, setPageLoading] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [bulkDeleting, setBulkDeleting] = useState(false);
//   const [deletingId, setDeletingId] = useState<string | null>(null);
//   const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(
//     null
//   );
//   const [isRevisionMode, setIsRevisionMode] = useState(false);
//   const [showForm, setShowForm] = useState(false);
//   const [moreMenuOpen, setMoreMenuOpen] = useState(false);
//   const [listMenuOpen, setListMenuOpen] = useState(false);
//   const [columnManagerOpen, setColumnManagerOpen] = useState(false);
//   const [columns, setColumns] = useState<TableColumnConfig[]>(DEFAULT_COLUMNS);
//   const [selectionMode, setSelectionMode] = useState(false);
//   const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
//   const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>(
//     {}
//   );
//   const [filterOpen, setFilterOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [statusFilter, setStatusFilter] = useState('All');
//   const [salesPersonFilter, setSalesPersonFilter] = useState('');
//   const [dateFilter, setDateFilter] = useState('');
//   const [toast, setToast] = useState<ToastState | null>(null);

//   const moreMenuRef = useRef<HTMLDivElement>(null);
//   const listMenuRef = useRef<HTMLDivElement>(null);
//   const filterRef = useRef<HTMLDivElement>(null);

//   const isGlobalBusy = pageLoading || loading || refreshing || bulkDeleting;

//   const busyLabel = useMemo(() => {
//     if (pageLoading) return 'Loading Quotations...';
//     if (loading) {
//       if (isRevisionMode) return 'Creating Revised Quotation...';
//       return editingQuotation ? 'Updating Quotation...' : 'Creating Quotation...';
//     }
//     if (bulkDeleting) return `Deleting ${selectedKeys.length} Quotation(s)...`;
//     if (refreshing) return 'Refreshing Quotations...';
//     return 'Processing...';
//   }, [
//     pageLoading,
//     loading,
//     isRevisionMode,
//     editingQuotation,
//     bulkDeleting,
//     selectedKeys.length,
//     refreshing,
//   ]);

//   const getQuotationKey = (q: Quotation): string =>
//     String(q.id || q.quotation_id || '');

//   // Next revision is based on the highest revision in the same Reference No family
//   const getNextRevisionForItem = (item: Quotation | null): string => {
//     if (!item) return 'Rev-1';
//     const refKey = normalizeRefKey(item.reference_no);
//     const maxNum = quotations
//       .filter((q) => normalizeRefKey(q.reference_no) === refKey)
//       .reduce(
//         (max, q) => Math.max(max, getRevisionNumber(q.revision)),
//         getRevisionNumber(item.revision)
//       );
//     return `Rev-${maxNum + 1}`;
//   };

//   const showToast = (text: string, type: 'success' | 'error' = 'error') => {
//     setToast({ id: Date.now(), text, type });
//   };

//   useEffect(() => {
//     if (!toast) return;
//     const timer = setTimeout(() => {
//       setToast(null);
//     }, 4000);
//     return () => clearTimeout(timer);
//   }, [toast]);

//   useEffect(() => {
//     if (!moreMenuOpen) return;
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         moreMenuRef.current &&
//         !moreMenuRef.current.contains(event.target as Node)
//       ) {
//         setMoreMenuOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, [moreMenuOpen]);

//   useEffect(() => {
//     if (!listMenuOpen) return;
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         listMenuRef.current &&
//         !listMenuRef.current.contains(event.target as Node)
//       ) {
//         setListMenuOpen(false);
//         setColumnManagerOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, [listMenuOpen]);

//   useEffect(() => {
//     if (!filterOpen) return;
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         filterRef.current &&
//         !filterRef.current.contains(event.target as Node)
//       ) {
//         setFilterOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, [filterOpen]);

//   // ====================== FETCH ======================
//   const fetchQuotations = async (isInitial = false) => {
//     if (isInitial) setPageLoading(true);
//     try {
//       const res = await fetch('/api/quotations');
//       const data = await res.json();
//       if (data.success) setQuotations(data.data || []);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       if (isInitial) setPageLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchQuotations(true);
//   }, []);

//   const handleRefresh = async () => {
//     setRefreshing(true);
//     try {
//       await fetchQuotations(false);
//       showToast('Quotations refreshed', 'success');
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   // ====================== CALCULATIONS ======================
//   const calculateTotals = (
//     products: Product[],
//     discount: number | '',
//     gstPercent: number | ''
//   ) => {
//     const subtotalNum = products.reduce(
//       (sum, p) => sum + (Number(p.amount) || 0),
//       0
//     );
//     const taxableSubtotal = products.reduce((sum, p) => {
//       const isGstEnabled = p.gst_applicable !== false;
//       return sum + (isGstEnabled ? Number(p.amount) || 0 : 0);
//     }, 0);

//     const discountNum = Number(discount) || 0;
//     const afterDiscountTotal = Math.max(0, subtotalNum - discountNum);
//     const discountRatio =
//       subtotalNum > 0 ? Math.min(1, Math.max(0, discountNum / subtotalNum)) : 0;
//     const taxableAfterDiscount = taxableSubtotal * (1 - discountRatio);

//     const ratePercent = Math.max(0, Number(gstPercent) || 0);
//     const gstNum = +(taxableAfterDiscount * (ratePercent / 100)).toFixed(2);
//     const totalNum = +(afterDiscountTotal + gstNum).toFixed(2);

//     return {
//       subtotal: +subtotalNum.toFixed(2),
//       gst: gstNum,
//       total_price: totalNum,
//     };
//   };

//   // ====================== DRAFT ======================
//   const loadSavedDraft = () => {
//     try {
//       const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
//       if (!raw) return;
//       const parsed = JSON.parse(raw) as {
//         form?: Quotation;
//         activeStep?: number;
//         discountDisplay?: string;
//         gstPercentDisplay?: string;
//         productDisplays?: Record<
//           string,
//           { quantity?: string; unit_price?: string }
//         >;
//       };
//       if (!parsed.form) return;

//       const { quotation_id: _ignoredId, ...restForm } = parsed.form;
//       const normalizedGstPercent =
//         restForm.gst_percent !== undefined && restForm.gst_percent !== ''
//           ? restForm.gst_percent
//           : 18;
//       const normalizedProducts =
//         Array.isArray(restForm.products) && restForm.products.length > 0
//           ? restForm.products.map((p) => ({
//               ...p,
//               gst_applicable: p.gst_applicable !== false,
//             }))
//           : [emptyProduct()];
//       const recomputedTotals = calculateTotals(
//         normalizedProducts,
//         restForm.discount ?? '',
//         normalizedGstPercent
//       );

//       setForm({
//         ...initialForm,
//         ...restForm,
//         ...normalizeQuotationDocuments(restForm),
//         gst_percent: normalizedGstPercent,
//         products: normalizedProducts,
//         ...recomputedTotals,
//         terms_and_conditions:
//           Array.isArray(restForm.terms_and_conditions) &&
//           restForm.terms_and_conditions.length > 0
//             ? restForm.terms_and_conditions
//             : [''],
//       });
//       if (
//         typeof parsed.activeStep === 'number' &&
//         parsed.activeStep >= 0 &&
//         parsed.activeStep < FORM_STEPS.length
//       ) {
//         setActiveStep(parsed.activeStep);
//       }
//       setDiscountDisplay(
//         parsed.discountDisplay ??
//           (restForm.discount !== '' && restForm.discount !== undefined
//             ? formatCommas(restForm.discount)
//             : '')
//       );
//       setGstPercentDisplay(
//         parsed.gstPercentDisplay ?? String(normalizedGstPercent)
//       );
//       setProductDisplays(parsed.productDisplays ?? {});
//     } catch (err) {
//       console.error('Failed to load quotation draft:', err);
//     }
//   };

//   const handleSaveDraft = () => {
//     try {
//       localStorage.setItem(
//         DRAFT_STORAGE_KEY,
//         JSON.stringify({
//           form,
//           activeStep,
//           discountDisplay,
//           gstPercentDisplay,
//           productDisplays,
//           savedAt: new Date().toISOString(),
//         })
//       );
//       setMoreMenuOpen(false);
//       showToast('Draft saved!', 'success');
//     } catch (err) {
//       console.error('Failed to save draft:', err);
//       showToast('Failed to save draft', 'error');
//     }
//   };

//   const handleClearDraft = () => {
//     try {
//       localStorage.removeItem(DRAFT_STORAGE_KEY);
//       setMoreMenuOpen(false);
//       showToast('Saved draft cleared!', 'success');
//     } catch (err) {
//       console.error('Failed to clear draft:', err);
//       showToast('Failed to clear draft', 'error');
//     }
//   };

//   const handleNewQuotation = () => {
//     setEditingQuotation(null);
//     setIsRevisionMode(false);
//     setForm(initialForm);
//     setActiveStep(0);
//     setDiscountDisplay('');
//     setGstPercentDisplay('18');
//     setProductDisplays({});
//     setToast(null);
//     setShowForm(true);
//     setMoreMenuOpen(false);
//     setListMenuOpen(false);
//     setColumnManagerOpen(false);
//     setFilterOpen(false);
//     loadSavedDraft();
//   };

//   const handleCancelForm = () => {
//     setShowForm(false);
//     setMoreMenuOpen(false);
//     setToast(null);
//     setEditingQuotation(null);
//     setIsRevisionMode(false);
//     setForm(initialForm);
//     setActiveStep(0);
//     setDiscountDisplay('');
//     setGstPercentDisplay('18');
//     setProductDisplays({});
//   };

//   // ====================== STEP NAVIGATION ======================
//   const validateStep = (stepIndex: number): boolean => {
//     if (stepIndex === 0) {
//       if (!form.reference_no.trim()) {
//         showToast('Reference No is required', 'error');
//         return false;
//       }
//       if (!form.date.trim()) {
//         showToast('Date is required', 'error');
//         return false;
//       }
//       if (!form.sales_person.trim()) {
//         showToast('Sales Person is required', 'error');
//         return false;
//       }
//       if (!form.prepared_by.trim()) {
//         showToast('Prepared By is required', 'error');
//         return false;
//       }
//     }
//     if (stepIndex === 1) {
//       if (!form.client.trim()) {
//         showToast('Client Name is required', 'error');
//         return false;
//       }
//       if (!form.company.trim()) {
//         showToast('Company is required', 'error');
//         return false;
//       }
//       if (!form.project_name.trim()) {
//         showToast('Project Name is required', 'error');
//         return false;
//       }
//       if (!form.subject.trim()) {
//         showToast('Subject is required', 'error');
//         return false;
//       }
//     }
//     return true;
//   };

//   const handleNextStep = () => {
//     if (!validateStep(activeStep)) return;
//     setActiveStep((prev) => Math.min(prev + 1, FORM_STEPS.length - 1));
//   };

//   const handlePrevStep = () => {
//     setActiveStep((prev) => Math.max(prev - 1, 0));
//   };

//   const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
//     if (e.key !== 'Enter') return;
//     const target = e.target as HTMLElement | null;
//     if (target && target.tagName === 'TEXTAREA') return;

//     if (activeStep < FORM_STEPS.length - 1) {
//       e.preventDefault();
//       handleNextStep();
//     }
//   };

//   const isAnyProductGstEnabled = useMemo(
//     () => form.products.some((p) => p.gst_applicable !== false),
//     [form.products]
//   );

//   const handleProductNumberChange = (
//     index: number,
//     field: 'quantity' | 'unit_price',
//     rawInput: string
//   ) => {
//     const sanitized = sanitizeDecimalInput(rawInput);
//     const displayValue =
//       field === 'quantity' ? sanitized : formatCommas(sanitized);
//     const productId = form.products[index].id;

//     setProductDisplays((prev) => ({
//       ...prev,
//       [productId]: {
//         ...prev[productId],
//         [field]: displayValue,
//       },
//     }));

//     const updated = [...form.products];
//     const parsedVal: number | '' =
//       sanitized === '' ? '' : parseCommaNumber(sanitized);
//     updated[index] = { ...updated[index], [field]: parsedVal };

//     const q = updated[index].quantity;
//     const u = updated[index].unit_price;
//     if (q !== '' && u !== '') {
//       updated[index].amount = +((Number(q) || 0) * (Number(u) || 0)).toFixed(2);
//     } else {
//       updated[index].amount = '';
//     }

//     const totals = calculateTotals(updated, form.discount, form.gst_percent);
//     setForm({ ...form, products: updated, ...totals });
//   };

//   const handleProductFieldChange = (
//     index: number,
//     field: 'description' | 'unit',
//     value: string
//   ) => {
//     const updated = [...form.products];
//     updated[index] = { ...updated[index], [field]: value };
//     setForm({ ...form, products: updated });
//   };

//   const handleProductGstToggle = (index: number, checked: boolean) => {
//     const updated = [...form.products];
//     updated[index] = { ...updated[index], gst_applicable: checked };
//     const totals = calculateTotals(updated, form.discount, form.gst_percent);
//     setForm({ ...form, products: updated, ...totals });
//   };

//   const addProduct = () => {
//     setForm({ ...form, products: [...form.products, emptyProduct()] });
//   };

//   const removeProduct = (index: number) => {
//     if (form.products.length === 1) return;
//     const removed = form.products[index];
//     const updated = form.products.filter((_, i) => i !== index);
//     setProductDisplays((prev) => {
//       const next = { ...prev };
//       delete next[removed.id];
//       return next;
//     });
//     const totals = calculateTotals(updated, form.discount, form.gst_percent);
//     setForm({ ...form, products: updated, ...totals });
//   };

//   const handleDiscountInput = (rawInput: string) => {
//     const sanitized = sanitizeDecimalInput(rawInput);
//     setDiscountDisplay(formatCommas(sanitized));
//     const parsedDiscount: number | '' =
//       sanitized === '' ? '' : parseCommaNumber(sanitized);
//     const totals = calculateTotals(form.products, parsedDiscount, form.gst_percent);
//     setForm({ ...form, discount: parsedDiscount, ...totals });
//   };

//   const handleGstPercentInput = (rawInput: string) => {
//     const sanitized = sanitizeDecimalInput(rawInput);
//     setGstPercentDisplay(sanitized);
//     const parsedPercent: number | '' =
//       sanitized === '' ? '' : Math.min(100, parseCommaNumber(sanitized));
//     const totals = calculateTotals(form.products, form.discount, parsedPercent);
//     setForm({ ...form, gst_percent: parsedPercent, ...totals });
//   };

//   const handleTermChange = (index: number, value: string) => {
//     const updated = [...form.terms_and_conditions];
//     updated[index] = value;
//     setForm({ ...form, terms_and_conditions: updated });
//   };

//   const addTerm = () => {
//     setForm({
//       ...form,
//       terms_and_conditions: [...form.terms_and_conditions, ''],
//     });
//   };

//   const removeTerm = (index: number) => {
//     if (form.terms_and_conditions.length === 1) return;
//     setForm({
//       ...form,
//       terms_and_conditions: form.terms_and_conditions.filter(
//         (_, i) => i !== index
//       ),
//     });
//   };

//   // ====================== DOCUMENTS UPLOAD ======================
//   const handleMultiDocUpload = async (
//     field:
//       | 'quotation_attachments'
//       | 'drawing_attachments'
//       | 'other_documents',
//     files: FileList | null
//   ) => {
//     if (!files || files.length === 0) return;
//     setUploadingDocKey(field);
//     try {
//       const uploaded: UploadedDocument[] = [];
//       for (const file of Array.from(files)) {
//         const doc = await uploadDocumentFile(file);
//         uploaded.push(doc);
//       }
//       setForm((prev) => ({
//         ...prev,
//         [field]: [...prev[field], ...uploaded],
//       }));
//       showToast(`${uploaded.length} document(s) uploaded`, 'success');
//     } catch (err) {
//       console.error(err);
//       showToast(
//         err instanceof Error ? err.message : 'Document upload failed',
//         'error'
//       );
//     } finally {
//       setUploadingDocKey(null);
//     }
//   };

//   const handleRemoveMultiDoc = (
//     field:
//       | 'quotation_attachments'
//       | 'drawing_attachments'
//       | 'other_documents',
//     index: number
//   ) => {
//     setForm((prev) => ({
//       ...prev,
//       [field]: prev[field].filter((_, i) => i !== index),
//     }));
//   };

//   const handleSldDocUpload = async (files: FileList | null) => {
//     if (!files || files.length === 0) return;
//     setUploadingDocKey('sld_document');
//     try {
//       const doc = await uploadDocumentFile(files[0]);
//       setForm((prev) => ({
//         ...prev,
//         sld_document: doc,
//       }));
//       showToast('SLD document uploaded', 'success');
//     } catch (err) {
//       console.error(err);
//       showToast(
//         err instanceof Error ? err.message : 'SLD upload failed',
//         'error'
//       );
//     } finally {
//       setUploadingDocKey(null);
//     }
//   };

//   // ====================== SUBMIT ======================
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (activeStep < FORM_STEPS.length - 1) {
//       handleNextStep();
//       return;
//     }

//     const lockedReferenceNo =
//       isRevisionMode && editingQuotation
//         ? editingQuotation.reference_no
//         : formatReferenceNo(form.reference_no);

//     if (!lockedReferenceNo) {
//       setActiveStep(0);
//       showToast('Reference No is required', 'error');
//       return;
//     }
//     if (!form.sales_person.trim()) {
//       setActiveStep(0);
//       showToast('Sales Person is required', 'error');
//       return;
//     }
//     if (!form.prepared_by.trim()) {
//       setActiveStep(0);
//       showToast('Prepared By is required', 'error');
//       return;
//     }
//     if (!form.client.trim()) {
//       setActiveStep(1);
//       showToast('Client Name is required', 'error');
//       return;
//     }
//     if (!form.company.trim()) {
//       setActiveStep(1);
//       showToast('Company is required', 'error');
//       return;
//     }
//     if (!form.project_name.trim()) {
//       setActiveStep(1);
//       showToast('Project Name is required', 'error');
//       return;
//     }
//     if (!form.subject.trim()) {
//       setActiveStep(1);
//       showToast('Subject is required', 'error');
//       return;
//     }

//     setLoading(true);
//     setToast(null);

//     try {
//       const gstPercentVal = Number(form.gst_percent) || 0;
//       const totals = calculateTotals(
//         form.products,
//         form.discount,
//         gstPercentVal
//       );

//       // Revision creates a NEW record under the same locked reference_no (shown nested under R0)
//       const isUpdatingExisting = Boolean(editingQuotation) && !isRevisionMode;
//       const nextRevision = isRevisionMode
//         ? getNextRevisionForItem(editingQuotation)
//         : form.revision || editingQuotation?.revision || null;
//       const nextRevisionDate = isRevisionMode
//         ? new Date().toISOString()
//         : form.revision_date || editingQuotation?.revision_date || null;

//       const nextQuotationId = isRevisionMode
//         ? generateQuotationId()
//         : editingQuotation?.quotation_id || generateQuotationId();

//       const payload = {
//         ...form,
//         reference_no: lockedReferenceNo,
//         quotation_id: nextQuotationId,
//         revision: nextRevision,
//         revision_date: nextRevisionDate,
//         products: form.products.map((p) => ({
//           ...p,
//           quantity: Number(p.quantity) || 0,
//           unit_price: Number(p.unit_price) || 0,
//           amount: Number(p.amount) || 0,
//           gst_applicable: p.gst_applicable !== false,
//         })),
//         discount: Number(form.discount) || 0,
//         gst_percent: gstPercentVal,
//         ...totals,
//         terms_and_conditions: form.terms_and_conditions.filter((t) => t.trim()),
//         quotation_attachments: form.quotation_attachments,
//         drawing_attachments: form.drawing_attachments,
//         sld_document: form.sld_document,
//         other_documents: form.other_documents,
//       };

//       const url =
//         isUpdatingExisting && editingQuotation?.id
//           ? `/api/quotations?id=${encodeURIComponent(editingQuotation.id)}`
//           : '/api/quotations';

//       const res = await fetch(url, {
//         method: isUpdatingExisting ? 'PUT' : 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload),
//       });

//       const data = await res.json();

//       if (data.success) {
//         try {
//           localStorage.removeItem(DRAFT_STORAGE_KEY);
//         } catch (err) {
//           console.error('Failed to clear draft:', err);
//         }

//         // After a revision, open the chain so the new revision is visible
//         if (isRevisionMode && editingQuotation) {
//           const refKey = normalizeRefKey(editingQuotation.reference_no);
//           setExpandedKeys((prev) => {
//             const next = { ...prev };
//             quotations
//               .filter((q) => normalizeRefKey(q.reference_no) === refKey)
//               .forEach((q) => {
//                 next[getQuotationKey(q)] = true;
//               });
//             return next;
//           });
//         }

//         showToast(
//           isRevisionMode
//             ? `New revised quotation created (${lockedReferenceNo} - ${formatRevisionShort(
//                 nextRevision
//               )})!`
//             : isUpdatingExisting
//             ? 'Quotation updated successfully!'
//             : 'Quotation created successfully!',
//           'success'
//         );
//         setForm(initialForm);
//         setActiveStep(0);
//         setDiscountDisplay('');
//         setGstPercentDisplay('18');
//         setProductDisplays({});
//         setEditingQuotation(null);
//         setIsRevisionMode(false);
//         setShowForm(false);
//         fetchQuotations(false);
//       } else {
//         showToast(
//           data.error ||
//             (isRevisionMode
//               ? 'Failed to create revised quotation'
//               : isUpdatingExisting
//               ? 'Failed to update quotation'
//               : 'Failed to create quotation'),
//           'error'
//         );
//       }
//     } catch (err) {
//       showToast('Something went wrong', 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ====================== SEARCH & FILTER ======================
//   const salesPersonOptions = useMemo(() => {
//     const names = new Set<string>();
//     quotations.forEach((q) => {
//       if (q.sales_person && q.sales_person.trim()) {
//         names.add(q.sales_person.trim());
//       }
//     });
//     return Array.from(names).sort();
//   }, [quotations]);

//   // Group quotations by Reference No: [R0, R1, R2, ...]
//   const quotationFamilies = useMemo(() => {
//     const map = new Map<string, Quotation[]>();
//     quotations.forEach((q) => {
//       const famKey =
//         normalizeRefKey(q.reference_no) || `__single_${getQuotationKey(q)}`;
//       if (!map.has(famKey)) map.set(famKey, []);
//       map.get(famKey)!.push(q);
//     });

//     const families = Array.from(map.values()).map((fam) =>
//       fam
//         .slice()
//         .sort(
//           (a, b) =>
//             getRevisionNumber(a.revision) - getRevisionNumber(b.revision) ||
//             (a.created_at || '').localeCompare(b.created_at || '')
//         )
//     );

//     // Newest R0 first
//     families.sort((a, b) =>
//       (b[0].created_at || '').localeCompare(a[0].created_at || '')
//     );

//     return families;
//   }, [quotations]);

//   const filteredFamilies = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     const matches = (item: Quotation) => {
//       const matchesStatus =
//         statusFilter === 'All' || item.status === statusFilter;
//       const matchesSales =
//         !salesPersonFilter ||
//         (item.sales_person || '').toLowerCase() ===
//           salesPersonFilter.toLowerCase();
//       const matchesDate =
//         !dateFilter || (item.date || '').slice(0, 10) === dateFilter;
//       const matchesQuery =
//         !q ||
//         (item.reference_no || '').toLowerCase().includes(q) ||
//         (item.client || '').toLowerCase().includes(q) ||
//         (item.company || '').toLowerCase().includes(q) ||
//         (item.project_name || '').toLowerCase().includes(q);
//       return matchesStatus && matchesSales && matchesDate && matchesQuery;
//     };
//     return quotationFamilies.filter((fam) => fam.some(matches));
//   }, [
//     quotationFamilies,
//     searchQuery,
//     statusFilter,
//     salesPersonFilter,
//     dateFilter,
//   ]);

//   // Flat list of every quotation inside the filtered families (used for select / export)
//   const filteredQuotations = useMemo(
//     () => filteredFamilies.flat(),
//     [filteredFamilies]
//   );

//   const activeFilterCount =
//     (statusFilter !== 'All' ? 1 : 0) +
//     (salesPersonFilter ? 1 : 0) +
//     (dateFilter ? 1 : 0);

//   const handleResetFilters = () => {
//     setSearchQuery('');
//     setStatusFilter('All');
//     setSalesPersonFilter('');
//     setDateFilter('');
//     setFilterOpen(false);
//   };

//   const toggleExpand = (key: string) => {
//     setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
//   };

//   // ====================== COLUMNS & SELECTION ======================
//   const visibleColumns = useMemo(
//     () => columns.filter((col) => col.visible),
//     [columns]
//   );

//   const toggleColumnVisibility = (key: TableColumnKey) => {
//     setColumns((prev) => {
//       const visibleCount = prev.filter((c) => c.visible).length;
//       return prev.map((col) => {
//         if (col.key !== key) return col;
//         if (col.visible && visibleCount === 1) return col;
//         return { ...col, visible: !col.visible };
//       });
//     });
//   };

//   const moveColumn = (index: number, direction: 'up' | 'down') => {
//     setColumns((prev) => {
//       const targetIndex = direction === 'up' ? index - 1 : index + 1;
//       if (targetIndex < 0 || targetIndex >= prev.length) return prev;
//       const next = [...prev];
//       const [moved] = next.splice(index, 1);
//       next.splice(targetIndex, 0, moved);
//       return next;
//     });
//   };

//   const handleToggleSelectionMode = () => {
//     setListMenuOpen(false);
//     setColumnManagerOpen(false);
//     setSelectionMode((prev) => {
//       if (prev) setSelectedKeys([]);
//       return !prev;
//     });
//   };

//   const allFilteredSelected =
//     filteredQuotations.length > 0 &&
//     filteredQuotations.every((q) => selectedKeys.includes(getQuotationKey(q)));

//   const handleToggleSelectAll = () => {
//     if (allFilteredSelected) {
//       const filteredSet = new Set(filteredQuotations.map(getQuotationKey));
//       setSelectedKeys((prev) => prev.filter((k) => !filteredSet.has(k)));
//     } else {
//       const merged = new Set([
//         ...selectedKeys,
//         ...filteredQuotations.map(getQuotationKey),
//       ]);
//       setSelectedKeys(Array.from(merged));
//     }
//   };

//   const handleToggleSelectRow = (key: string) => {
//     setSelectedKeys((prev) =>
//       prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
//     );
//   };

//   const handleDeleteQuotation = async (item: Quotation) => {
//     const key = getQuotationKey(item);
//     if (!key) return;

//     setDeletingId(key);
//     try {
//       const queryParam = item.id
//         ? `id=${encodeURIComponent(item.id)}`
//         : `quotation_id=${encodeURIComponent(item.quotation_id || '')}`;

//       const res = await fetch(`/api/quotations?${queryParam}`, {
//         method: 'DELETE',
//       });

//       const contentType = res.headers.get('content-type') || '';
//       if (contentType.includes('application/json')) {
//         const data = await res.json();
//         if (!res.ok || data.success === false) {
//           showToast(data.error || 'Failed to delete quotation', 'error');
//           return;
//         }
//       } else if (!res.ok) {
//         showToast('Failed to delete quotation', 'error');
//         return;
//       }

//       setQuotations((prev) => prev.filter((q) => getQuotationKey(q) !== key));
//       setSelectedKeys((prev) => prev.filter((k) => k !== key));
//       showToast('Quotation deleted successfully!', 'success');
//     } catch (err) {
//       console.error('Delete error:', err);
//       showToast('Something went wrong while deleting', 'error');
//     } finally {
//       setDeletingId(null);
//     }
//   };

//   const handleBulkDeleteSelected = async () => {
//     if (selectedKeys.length === 0) return;
//     const targets = quotations.filter((q) =>
//       selectedKeys.includes(getQuotationKey(q))
//     );
//     if (targets.length === 0) return;

//     setBulkDeleting(true);
//     const deletedKeys: string[] = [];
//     let failedCount = 0;

//     try {
//       for (const item of targets) {
//         const key = getQuotationKey(item);
//         const queryParam = item.id
//           ? `id=${encodeURIComponent(item.id)}`
//           : `quotation_id=${encodeURIComponent(item.quotation_id || '')}`;

//         const res = await fetch(`/api/quotations?${queryParam}`, {
//           method: 'DELETE',
//         });

//         let ok = res.ok;
//         const contentType = res.headers.get('content-type') || '';
//         if (contentType.includes('application/json')) {
//           const data = await res.json();
//           if (!res.ok || data.success === false) ok = false;
//         }

//         if (ok) {
//           deletedKeys.push(key);
//         } else {
//           failedCount += 1;
//         }
//       }

//       if (deletedKeys.length > 0) {
//         const deletedSet = new Set(deletedKeys);
//         setQuotations((prev) =>
//           prev.filter((q) => !deletedSet.has(getQuotationKey(q)))
//         );
//         setSelectedKeys((prev) => prev.filter((k) => !deletedSet.has(k)));
//       }

//       if (failedCount === 0) {
//         showToast(
//           `${deletedKeys.length} Quotation(s) deleted successfully!`,
//           'success'
//         );
//       } else {
//         showToast(
//           `Deleted ${deletedKeys.length}, failed ${failedCount}`,
//           'error'
//         );
//       }
//     } catch (err) {
//       console.error('Bulk delete error:', err);
//       showToast(
//         'Something went wrong while deleting selected quotations',
//         'error'
//       );
//     } finally {
//       setBulkDeleting(false);
//     }
//   };

//   const handleExportCsv = () => {
//     setListMenuOpen(false);
//     setColumnManagerOpen(false);
//     const sourceRows =
//       selectionMode && selectedKeys.length > 0
//         ? filteredQuotations.filter((q) =>
//             selectedKeys.includes(getQuotationKey(q))
//           )
//         : filteredQuotations;

//     const headers = [
//       'S.No',
//       'Reference No',
//       'Revision',
//       'Client',
//       'Company',
//       'Date',
//       'Status',
//       'Total',
//     ];
//     const rows = sourceRows.map((q, idx) => [
//       String(idx + 1),
//       q.reference_no || '',
//       formatRevisionShort(q.revision),
//       q.client || '',
//       q.company || '',
//       q.date ? q.date.slice(0, 10) : '',
//       q.status || '',
//       String(q.total_price ?? ''),
//     ]);

//     const csvContent = [headers, ...rows]
//       .map((row) =>
//         row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
//       )
//       .join('\n');

//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');
//     link.href = url;
//     link.setAttribute('download', 'quotations.csv');
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     URL.revokeObjectURL(url);
//     showToast('Quotations exported to CSV', 'success');
//   };

//   const openQuotationFormForItem = (item: Quotation, revision: boolean) => {
//     const editGstPercent =
//       item.gst_percent !== undefined && item.gst_percent !== ''
//         ? item.gst_percent
//         : 18;
//     const editProducts =
//       Array.isArray(item.products) && item.products.length > 0
//         ? item.products.map((p) => ({
//             ...p,
//             gst_applicable: p.gst_applicable !== false,
//           }))
//         : [emptyProduct()];
//     const recomputed = calculateTotals(
//       editProducts,
//       item.discount ?? '',
//       editGstPercent
//     );

//     const preservedReferenceNo = item.reference_no || '';

//     setEditingQuotation(item);
//     setIsRevisionMode(revision);
//     setForm({
//       ...initialForm,
//       ...item,
//       ...normalizeQuotationDocuments(item),
//       id: revision ? undefined : item.id,
//       quotation_id: revision ? undefined : item.quotation_id,
//       reference_no: preservedReferenceNo,
//       gst_percent: editGstPercent,
//       date: item.date ? item.date.slice(0, 10) : initialForm.date,
//       products: editProducts,
//       ...recomputed,
//       terms_and_conditions:
//         Array.isArray(item.terms_and_conditions) &&
//         item.terms_and_conditions.length > 0
//           ? item.terms_and_conditions
//           : [''],
//     });
//     setActiveStep(0);
//     setDiscountDisplay(
//       item.discount !== '' && item.discount !== undefined
//         ? formatCommas(item.discount)
//         : ''
//     );
//     setGstPercentDisplay(String(editGstPercent));
//     setProductDisplays({});
//     setToast(null);
//     setShowForm(true);
//     setMoreMenuOpen(false);
//     setListMenuOpen(false);
//     setColumnManagerOpen(false);
//     setFilterOpen(false);
//   };

//   const handleEditQuotation = (item: Quotation) => {
//     openQuotationFormForItem(item, false);
//   };

//   const handleRevisionQuotation = (item: Quotation) => {
//     openQuotationFormForItem(item, true);
//   };

//   const renderQuotationDocument = (item: Quotation, autoPrint: boolean) => {
//     const docWindow = window.open('', '_blank');
//     if (!docWindow) {
//       showToast('Please allow pop-ups to open the quotation view', 'error');
//       return;
//     }

//     const logoUrl = `${window.location.origin}/logo.png`;
//     const productsRowsHtml =
//       Array.isArray(item.products) && item.products.length > 0
//         ? item.products
//             .map(
//               (p, idx) => `
//               <tr>
//                 <td>${idx + 1}</td>
//                 <td>${escapeHtml(p.description || '-')}</td>
//                 <td>${escapeHtml(p.quantity ?? '-')}</td>
//                 <td>${escapeHtml(p.unit || '-')}</td>
//                 <td class="text-right">${escapeHtml(
//                   formatCommas(Number(p.unit_price || 0), 2)
//                 )}</td>
//                 <td class="text-right">${escapeHtml(
//                   formatCommas(Number(p.amount || 0), 2)
//                 )}</td>
//               </tr>
//             `
//             )
//             .join('')
//         : '';

//     const termsHtml =
//       Array.isArray(item.terms_and_conditions) &&
//       item.terms_and_conditions.filter((t) => t.trim()).length > 0
//         ? `
//         <div class="section">
//           <h3>Terms &amp; Conditions</h3>
//           <ol class="terms-list">
//             ${item.terms_and_conditions
//               .filter((t) => t.trim())
//               .map((t) => `<li>${escapeHtml(t)}</li>`)
//               .join('')}
//           </ol>
//         </div>
//       `
//         : '';

//     const allDocs: Array<{ label: string; doc: UploadedDocument }> = [
//       ...(Array.isArray(item.quotation_attachments)
//         ? item.quotation_attachments.map((d) => ({ label: 'Quotation', doc: d }))
//         : []),
//       ...(Array.isArray(item.drawing_attachments)
//         ? item.drawing_attachments.map((d) => ({ label: 'Drawing', doc: d }))
//         : []),
//       ...(item.sld_document ? [{ label: 'SLD', doc: item.sld_document }] : []),
//       ...(Array.isArray(item.other_documents)
//         ? item.other_documents.map((d) => ({ label: 'Client Doc', doc: d }))
//         : []),
//     ];

//     const docsHtml =
//       allDocs.length > 0
//         ? `
//         <div class="section">
//           <h3>Attached Documents</h3>
//           <ul class="terms-list">
//             ${allDocs
//               .map(
//                 ({ label, doc }) =>
//                   `<li><strong>${escapeHtml(label)}:</strong> <a href="${escapeHtml(
//                     doc.url
//                   )}" target="_blank" rel="noreferrer">${escapeHtml(
//                     doc.name
//                   )}</a></li>`
//               )
//               .join('')}
//           </ul>
//         </div>
//       `
//         : '';

//     const notesHtml = item.notes
//       ? `
//         <div class="section">
//           <h3>Notes</h3>
//           <p class="notes-box">${escapeHtml(item.notes)}</p>
//         </div>
//       `
//       : '';

//     const gstLabelPercent =
//       item.gst_percent !== undefined && item.gst_percent !== ''
//         ? Number(item.gst_percent)
//         : 18;

//     const revisionLabel = formatRevisionShort(item.revision);

//     const htmlContent = `<!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8" />
//   <title>Quotation - ${escapeHtml(item.reference_no || '')} (${escapeHtml(revisionLabel)})</title>
//   <link rel="preconnect" href="https://fonts.googleapis.com" />
//   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
//   <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
//   <style>
//     * { box-sizing: border-box; font-family: 'DM Sans', sans-serif; }
//     html, body { margin: 0; padding: 0; min-height: 100%; color: #000; background: #fff; font-size: 13px; line-height: 1.4; }
//     body { padding: 24px; }
//     .toolbar { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #d1d5db; }
//     .btn { padding: 6px 14px; font-size: 13px; font-weight: 500; border: 1px solid #000; border-radius: 6px; cursor: pointer; background: #fff; color: #000; }
//     .btn-primary { background: #000; color: #fff; }
//     .container { max-width: 800px; min-height: calc(100vh - 48px); margin: 0 auto; display: flex; flex-direction: column; }
//     .content { flex: 1 0 auto; }
//     .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 16px; }
//     .header-left img { max-height: 54px; width: auto; object-fit: contain; display: block; }
//     .header-right { text-align: right; }
//     .header-right h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.4px; }
//     .header-right .qt-num { margin: 4px 0 0 0; font-size: 13px; font-weight: 600; color: #374151; }
//     .grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px; row-gap: 8px; font-size: 13px; }
//     .field { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; }
//     .full-span { grid-column: span 2; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; }
//     .label { color: #4b5563; font-weight: 500; }
//     .value { font-weight: 600; text-align: right; }
//     .full-span .value { text-align: left; display: block; }
//     .section { margin-top: 20px; }
//     .section h3 { margin: 0 0 8px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
//     table { width: 100%; border-collapse: collapse; font-size: 12px; border: 1px solid #9ca3af; }
//     th, td { padding: 6px 8px; border: 1px solid #9ca3af; text-align: left; }
//     th { background-color: #f3f4f6; font-weight: 700; }
//     .text-right { text-align: right; }
//     .summary-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
//     .summary-box { width: 280px; font-size: 13px; }
//     .summary-row { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 6px; }
//     .summary-total { display: flex; justify-content: space-between; gap: 16px; border-top: 1px solid #000; padding-top: 6px; font-weight: 700; font-size: 14px; }
//     .terms-list { margin: 0; padding-left: 18px; }
//     .terms-list li { margin-bottom: 4px; }
//     .notes-box { margin: 0; padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 6px; background: #f9fafb; }
//     .footer { margin-top: auto; padding-top: 24px; border-top: 1px solid #9ca3af; display: flex; justify-content: space-between; font-size: 12px; color: #374151; }
//     @page { margin: 12mm; }
//     @media print { body { padding: 0; } .no-print { display: none !important; } }
//   </style>
// </head>
// <body>
//   <div class="container">
//     <div class="content">
//       ${
//         autoPrint
//           ? `<div class="toolbar no-print">
//                <button type="button" class="btn" onclick="window.close()">Close</button>
//                <button type="button" class="btn btn-primary" onclick="window.print()">Print</button>
//              </div>`
//           : ''
//       }
//       <div class="header">
//         <div class="header-left"><img src="${escapeHtml(logoUrl)}" alt="Logo" /></div>
//         <div class="header-right">
//           <h1>QUOTATION</h1>
//           <p class="qt-num">${escapeHtml(item.reference_no || '')} (${escapeHtml(revisionLabel)})</p>
//         </div>
//       </div>
//       <div class="grid">
//         <div class="field"><span class="label">Reference No</span><span class="value">${escapeHtml(item.reference_no || '-')}</span></div>
//         <div class="field"><span class="label">Date</span><span class="value">${escapeHtml(formatDateDayMonthYear(item.date) || '-')}</span></div>
//         <div class="field"><span class="label">Client</span><span class="value">${escapeHtml(item.client || '-')}</span></div>
//         <div class="field"><span class="label">Company</span><span class="value">${escapeHtml(item.company || '-')}</span></div>
//         <div class="field"><span class="label">Email</span><span class="value">${escapeHtml(item.customer_email || '-')}</span></div>
//         <div class="field"><span class="label">Phone</span><span class="value">${escapeHtml(item.customer_phone || '-')}</span></div>
//         <div class="field"><span class="label">Sales Person</span><span class="value">${escapeHtml(item.sales_person || '-')}</span></div>
//         <div class="field"><span class="label">Prepared By</span><span class="value">${escapeHtml(item.prepared_by || '-')}</span></div>
//         <div class="field"><span class="label">Project Name</span><span class="value">${escapeHtml(item.project_name || '-')}</span></div>
//         <div class="field"><span class="label">Status</span><span class="value">${escapeHtml(item.status || '-')}</span></div>
//         <div class="full-span"><span class="label">Subject</span><span class="value">${escapeHtml(item.subject || '-')}</span></div>
//         <div class="full-span"><span class="label">Address</span><span class="value">${escapeHtml(item.address || '-')}</span></div>
//       </div>
//       ${
//         productsRowsHtml
//           ? `<div class="section"><h3>Items</h3><table><thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Unit</th><th class="text-right">Unit Price</th><th class="text-right">Amount</th></tr></thead><tbody>${productsRowsHtml}</tbody></table></div>`
//           : ''
//       }
//       <div class="summary-wrap">
//         <div class="summary-box">
//           <div class="summary-row"><span class="label">Subtotal</span><span class="value">${escapeHtml(formatCommas(Number(item.subtotal || 0), 2))}</span></div>
//           <div class="summary-row"><span class="label">Discount</span><span class="value">${escapeHtml(formatCommas(Number(item.discount || 0), 2))}</span></div>
//           <div class="summary-row"><span class="label">GST (${escapeHtml(gstLabelPercent)}%)</span><span class="value">${escapeHtml(formatCommas(Number(item.gst || 0), 2))}</span></div>
//           <div class="summary-total"><span>Total Price</span><span>${escapeHtml(formatCommas(Number(item.total_price || 0), 2))}</span></div>
//         </div>
//       </div>
//       ${termsHtml}
//       ${docsHtml}
//       ${notesHtml}
//     </div>
//     <div class="footer">
//       <span>Printed on ${escapeHtml(formatDateDayMonthYear(new Date().toISOString().slice(0, 10)))}</span>
//       <span>Authorized Signature: ____________________</span>
//     </div>
//   </div>
//   ${autoPrint ? `<script>window.onload = function () { window.focus(); window.print(); };</script>` : ''}
// </body>
// </html>`;

//     docWindow.document.open();
//     docWindow.document.write(htmlContent);
//     docWindow.document.close();
//   };

//   // ====================== TABLE CELLS ======================
//   const renderHeaderCell = (col: TableColumnConfig) => {
//     switch (col.key) {
//       case 'sno':
//         return (
//           <th key={col.key} className="px-2.5 py-3 w-14 text-center">
//             {col.label}
//           </th>
//         );
//       case 'total_price':
//         return (
//           <th key={col.key} className="px-2.5 py-3 text-right">
//             {col.label}
//           </th>
//         );
//       case 'actions':
//         return (
//           <th key={col.key} className="px-2.5 py-3 text-center">
//             {col.label}
//           </th>
//         );
//       default:
//         return (
//           <th key={col.key} className="px-2.5 py-3">
//             {col.label}
//           </th>
//         );
//     }
//   };

//   const renderBodyCell = (
//     col: TableColumnConfig,
//     item: Quotation,
//     snoLabel: string,
//     depth: number,
//     isDeleting: boolean,
//     canRevise: boolean
//   ) => {
//     switch (col.key) {
//       case 'sno':
//         return (
//           <td
//             key={col.key}
//             className="px-2.5 py-3 text-center font-medium text-gray-600"
//           >
//             {snoLabel}
//           </td>
//         );
//       case 'reference_no':
//         return (
//           <td key={col.key} className="px-2.5 py-3">
//             <div
//               className="inline-flex items-center gap-1.5"
//               style={{ paddingLeft: depth * 16 }}
//             >
//               {depth > 0 && (
//                 <span className="text-gray-400" aria-hidden="true">
//                   └
//                 </span>
//               )}
//               <span>{item.reference_no || '-'}</span>
//               <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-black border border-gray-300">
//                 {formatRevisionShort(item.revision)}
//               </span>
//             </div>
//           </td>
//         );
//       case 'client':
//         return (
//           <td key={col.key} className="px-2.5 py-3 font-medium">
//             {item.client || '-'}
//           </td>
//         );
//       case 'company':
//         return (
//           <td key={col.key} className="px-2.5 py-3">
//             {item.company || '-'}
//           </td>
//         );
//       case 'date':
//         return (
//           <td key={col.key} className="px-2.5 py-3">
//             {item.date ? formatDateDayMonthYear(item.date) : '-'}
//           </td>
//         );
//       case 'status':
//         return (
//           <td key={col.key} className="px-2.5 py-3">
//             <span
//               className={`inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
//                 item.status === 'Accepted'
//                   ? 'bg-black text-white border-black'
//                   : item.status === 'Rejected'
//                   ? 'bg-red-50 text-red-700 border-red-200'
//                   : item.status === 'Sent'
//                   ? 'bg-gray-900 text-white border-gray-900'
//                   : 'bg-gray-100 text-black border-gray-300'
//               }`}
//             >
//               {item.status || 'Draft'}
//             </span>
//           </td>
//         );
//       case 'total_price':
//         return (
//           <td
//             key={col.key}
//             className={`${jetbrainsMono.className} px-2.5 py-3 text-right font-semibold`}
//           >
//             {item.total_price !== undefined &&
//             item.total_price !== null &&
//             item.total_price !== ''
//               ? formatCommas(Number(item.total_price), 2)
//               : '0.00'}
//           </td>
//         );
//       case 'actions':
//         return (
//           <td key={col.key} className="px-2.5 py-3">
//             <div className="flex items-center justify-center gap-1.5">
//               <button
//                 type="button"
//                 onClick={() => renderQuotationDocument(item, false)}
//                 aria-label="View quotation"
//                 title="View"
//                 className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
//               >
//                 <FiEye className="w-4 h-4" aria-hidden="true" />
//               </button>
//               <button
//                 type="button"
//                 onClick={() => handleEditQuotation(item)}
//                 aria-label="Edit quotation"
//                 title="Edit"
//                 className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
//               >
//                 <FiEdit className="w-4 h-4" aria-hidden="true" />
//               </button>
//               {/* Revision icon only on the latest revision of the chain */}
//               {canRevise && (
//                 <button
//                   type="button"
//                   onClick={() => handleRevisionQuotation(item)}
//                   aria-label="Revision quotation"
//                   title="Revision"
//                   className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
//                 >
//                   <FiRepeat className="w-4 h-4" aria-hidden="true" />
//                 </button>
//               )}
//               <button
//                 type="button"
//                 onClick={() => renderQuotationDocument(item, true)}
//                 aria-label="Print quotation"
//                 title="Print"
//                 className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
//               >
//                 <FiPrinter className="w-4 h-4" aria-hidden="true" />
//               </button>
//               <button
//                 type="button"
//                 disabled={isDeleting || bulkDeleting}
//                 onClick={() => handleDeleteQuotation(item)}
//                 aria-label="Delete quotation"
//                 title="Delete"
//                 className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
//               >
//                 {isDeleting ? (
//                   <span className="inline-block h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
//                 ) : (
//                   <FiTrash2 className="w-4 h-4" aria-hidden="true" />
//                 )}
//               </button>
//             </div>
//           </td>
//         );
//     }
//   };

//   // One table row; depth 0 = R0, 1 = R1, 2 = R2 ...
//   const renderQuotationRow = (
//     item: Quotation,
//     depth: number,
//     familyIndex: number,
//     nextItem: Quotation | null
//   ) => {
//     const rowKey = getQuotationKey(item);
//     const isDeleting = deletingId === rowKey;
//     const isSelected = selectedKeys.includes(rowKey);
//     const isExpanded = Boolean(expandedKeys[rowKey]);
//     const snoLabel =
//       depth === 0
//         ? String(familyIndex + 1)
//         : `${familyIndex + 1}.${getRevisionNumber(item.revision)}`;

//     return (
//       <tr
//         key={rowKey}
//         className={`hover:bg-gray-50 transition ${
//           isSelected ? 'bg-gray-50' : depth > 0 ? 'bg-gray-50/60' : ''
//         }`}
//       >
//         {selectionMode && (
//           <td className="px-2.5 py-3 text-center">
//             <input
//               type="checkbox"
//               aria-label={`Select quotation ${item.reference_no} ${formatRevisionShort(
//                 item.revision
//               )}`}
//               checked={isSelected}
//               onChange={() => handleToggleSelectRow(rowKey)}
//               className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
//             />
//           </td>
//         )}
//         <td className="px-1 py-3 w-10 text-center">
//           {nextItem && (
//             <button
//               type="button"
//               onClick={() => toggleExpand(rowKey)}
//               aria-expanded={isExpanded}
//               aria-label={`${isExpanded ? 'Hide' : 'Show'} ${formatRevisionShort(
//                 nextItem.revision
//               )}`}
//               title={`${isExpanded ? 'Hide' : 'Show'} ${formatRevisionShort(
//                 nextItem.revision
//               )}`}
//               className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
//             >
//               {isExpanded ? (
//                 <FiChevronDown className="w-4 h-4" aria-hidden="true" />
//               ) : (
//                 <FiChevronRight className="w-4 h-4" aria-hidden="true" />
//               )}
//             </button>
//           )}
//         </td>
//         {visibleColumns.map((col) =>
//           renderBodyCell(col, item, snoLabel, depth, isDeleting, !nextItem)
//         )}
//       </tr>
//     );
//   };

//   return (
//     <div
// className={`${manrope.className} min-h-screen bg-white text-black relative`}    >
//       <style jsx global>{`
//         @keyframes qtBoldCaretBlink {
//           0%,
//           49% {
//             caret-color: #000000;
//             text-shadow: 0 0 0 #000000;
//           }
//           50%,
//           100% {
//             caret-color: transparent;
//             text-shadow: none;
//           }
//         }

//         @keyframes qtTopProgressSlide {
//           0% {
//             transform: translateX(-100%);
//           }
//           50% {
//             transform: translateX(0%);
//           }
//           100% {
//             transform: translateX(100%);
//           }
//         }

//         @keyframes qtPulseRing {
//           0% {
//             transform: scale(0.88);
//             opacity: 0.55;
//           }
//           70% {
//             transform: scale(1.22);
//             opacity: 0;
//           }
//           100% {
//             transform: scale(1.22);
//             opacity: 0;
//           }
//         }

//         .qt-top-loader-bar {
//           animation: qtTopProgressSlide 1.35s cubic-bezier(0.4, 0, 0.2, 1) infinite;
//         }

//         .qt-pulse-ring {
//           animation: qtPulseRing 1.5s cubic-bezier(0.24, 0, 0.38, 1) infinite;
//         }

//         input.qt-bold-caret:focus,
//         textarea.qt-bold-caret:focus,
//         select.qt-bold-caret:focus {
//           font-weight: 600;
//           animation: qtBoldCaretBlink 1s steps(1, end) infinite;
//         }
//       `}</style>

//       {/* Top Animated Loading Bar */}
//       {isGlobalBusy && (
//         <div
//           aria-hidden="true"
//           className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200 overflow-hidden pointer-events-none"
//         >
//           <div className="h-full w-1/2 bg-black qt-top-loader-bar" />
//         </div>
//       )}

//       {/* Full-Page Animated Loading Overlay */}
//       {isGlobalBusy && (
//         <div
//           role="status"
//           aria-live="polite"
//           className="fixed inset-0 z-40 flex items-center justify-center bg-white/75 backdrop-blur-[2px] transition-opacity"
//         >
//           <div className="flex flex-col items-center gap-4 rounded-2xl border border-black bg-white px-8 py-6 shadow-2xl">
//             <div className="relative flex items-center justify-center w-12 h-12">
//               <span className="absolute inset-0 rounded-full border-2 border-black qt-pulse-ring" />
//               <span className="w-10 h-10 rounded-full border-[3px] border-gray-200 border-t-black animate-spin" />
//             </div>
//             <div className="text-center">
//               <p className="text-sm font-bold text-black tracking-wide">
//                 {busyLabel}
//               </p>
//               <div className="mt-2 h-1 w-36 rounded-full bg-gray-200 overflow-hidden mx-auto">
//                 <div className="h-full w-1/2 bg-black qt-top-loader-bar" />
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Toast Notification */}
//       {toast && (
//         <div
//           key={toast.id}
//           role="status"
//           aria-live="polite"
//           className={`fixed top-5 right-5 z-50 flex items-center gap-3 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-xl transition ${
//             toast.type === 'success'
//               ? 'bg-black text-white border-black'
//               : 'bg-white text-red-700 border-red-300'
//           }`}
//         >
//           <span>{toast.text}</span>
//           <button
//             type="button"
//             onClick={() => setToast(null)}
//             aria-label="Close notification"
//             className={`ml-1 text-base leading-none hover:opacity-70 transition cursor-pointer ${
//               toast.type === 'success' ? 'text-white' : 'text-red-700'
//             }`}
//           >
//             ×
//           </button>
//         </div>
//       )}

//       <div className="max-w-[1440px] mx-auto px-2 py-6 sm:px-3 lg:px-4">
//         {/* Header */}
//         <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
//           <div className="flex items-center gap-2.5">
//             <h1 className="text-2xl font-bold text-black">
//               {showForm
//                 ? isRevisionMode
//                   ? `Quotation Revision (${
//                       editingQuotation?.reference_no || form.reference_no
//                     } - ${formatRevisionShort(
//                       getNextRevisionForItem(editingQuotation)
//                     )})`
//                   : editingQuotation
//                   ? 'Edit Quotation'
//                   : 'Add Quotation'
//                 : 'Quotations'}
//             </h1>
//           </div>

//           {showForm ? (
//             <div className="flex items-center gap-2.5 ml-auto">
//               <button
//                 type="button"
//                 onClick={() => router.push('/home')}
//                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiHome className="w-4 h-4" aria-hidden="true" />
//                 <span>Home</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => router.back()}
//                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
//                 <span>Back</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={handleSaveDraft}
//                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiSave className="w-4 h-4" aria-hidden="true" />
//                 <span>Save Draft</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={handleCancelForm}
//                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiX className="w-4 h-4" aria-hidden="true" />
//                 <span>Cancel</span>
//               </button>

//               <div ref={moreMenuRef} className="relative flex items-center">
//                 <button
//                   type="button"
//                   aria-label="More actions"
//                   aria-expanded={moreMenuOpen}
//                   onClick={() => setMoreMenuOpen((prev) => !prev)}
//                   className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer"
//                 >
//                   <HiDotsHorizontal className="w-4 h-4" aria-hidden="true" />
//                 </button>

//                 {moreMenuOpen && (
//                   <div className="absolute right-0 top-full mt-2 w-44 rounded-lg border border-black bg-white py-1 shadow-xl z-40">
//                     <button
//                       type="button"
//                       onClick={handleClearDraft}
//                       className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
//                     >
//                       Clear Draft
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>
//           ) : (
//             <div className="flex items-center gap-2.5 ml-auto">
//               <button
//                 type="button"
//                 onClick={() => router.push('/home')}
//                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiHome className="w-4 h-4" aria-hidden="true" />
//                 <span>Home</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => router.back()}
//                 className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
//                 <span>Back</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={handleRefresh}
//                 disabled={refreshing}
//                 aria-label="Refresh quotations"
//                 title="Refresh"
//                 className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 <FiRefreshCw
//                   className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
//                   aria-hidden="true"
//                 />
//               </button>

//               <div className="relative w-52 sm:w-64">
//                 <FiSearch
//                   className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
//                   aria-hidden="true"
//                 />
//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   placeholder="Search..."
//                   className="w-full pl-9 pr-7 py-1.5 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black transition"
//                 />
//                 {searchQuery && (
//                   <button
//                     type="button"
//                     onClick={() => setSearchQuery('')}
//                     aria-label="Clear search"
//                     className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition cursor-pointer"
//                   >
//                     <FiX className="w-3.5 h-3.5" aria-hidden="true" />
//                   </button>
//                 )}
//               </div>

//               <button
//                 type="button"
//                 onClick={handleNewQuotation}
//                 className="inline-flex items-center gap-2 px-4 py-2 text-[15px] font-normal tracking-[-0.01em] leading-none rounded-lg border border-[#d8dce3] bg-white text-[#111315] hover:bg-gray-100 active:bg-gray-200 transition cursor-pointer whitespace-nowrap"
//               >
//                 <FiPlus
//                   className="w-[17px] h-[17px] text-[#1f2328] stroke-[1.75]"
//                   aria-hidden="true"
//                 />
//                 <span>New Quotation</span>
//               </button>

//               {/* Filter Popover */}
//               <div ref={filterRef} className="relative">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setFilterOpen((prev) => !prev);
//                     setListMenuOpen(false);
//                     setColumnManagerOpen(false);
//                   }}
//                   className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border transition cursor-pointer whitespace-nowrap ${
//                     activeFilterCount > 0
//                       ? 'border-black bg-black text-white'
//                       : 'border-gray-300 bg-white text-black hover:bg-gray-50'
//                   }`}
//                 >
//                   <FiFilter className="w-4 h-4" aria-hidden="true" />
//                   <span>Filter</span>
//                   {activeFilterCount > 0 && (
//                     <span className="inline-flex items-center justify-center w-4 h-4 text-xs font-bold rounded-full bg-white text-black">
//                       {activeFilterCount}
//                     </span>
//                   )}
//                 </button>

//                 {filterOpen && (
//                   <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-black bg-white p-4 shadow-xl z-30 space-y-4">
//                     <div>
//                       <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
//                         Status
//                       </label>
//                       <select
//                         value={statusFilter}
//                         onChange={(e) => setStatusFilter(e.target.value)}
//                         className="w-full px-3 py-2 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
//                       >
//                         <option value="All">All Statuses</option>
//                         <option value="Draft">Draft</option>
//                         <option value="Sent">Sent</option>
//                         <option value="Accepted">Accepted</option>
//                         <option value="Rejected">Rejected</option>
//                         <option value="Expired">Expired</option>
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
//                         Sales Person
//                       </label>
//                       <select
//                         value={salesPersonFilter}
//                         onChange={(e) => setSalesPersonFilter(e.target.value)}
//                         className="w-full px-3 py-2 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
//                       >
//                         <option value="">All Sales Persons</option>
//                         {salesPersonOptions.map((person) => (
//                           <option key={person} value={person}>
//                             {person}
//                           </option>
//                         ))}
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
//                         Quotation Date
//                       </label>
//                       <input
//                         type="date"
//                         value={dateFilter}
//                         onChange={(e) => setDateFilter(e.target.value)}
//                         className="w-full px-3 py-2 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
//                       />
//                     </div>

//                     <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
//                       <button
//                         type="button"
//                         onClick={handleResetFilters}
//                         className="text-gray-600 hover:text-black font-medium cursor-pointer"
//                       >
//                         Reset Filters
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => setFilterOpen(false)}
//                         className="px-3 py-1 bg-black text-white font-semibold rounded-md hover:bg-gray-800 transition cursor-pointer"
//                       >
//                         Apply
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* 3 Dots Menu */}
//               <div ref={listMenuRef} className="relative">
//                 <button
//                   type="button"
//                   aria-label="Table options"
//                   aria-expanded={listMenuOpen}
//                   onClick={() => {
//                     setListMenuOpen((prev) => {
//                       const next = !prev;
//                       if (!next) setColumnManagerOpen(false);
//                       return next;
//                     });
//                     setFilterOpen(false);
//                   }}
//                   className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer"
//                 >
//                   <HiDotsHorizontal className="w-4 h-4" aria-hidden="true" />
//                 </button>

//                 {listMenuOpen && (
//                   <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-black bg-white py-1.5 shadow-xl z-30">
//                     <button
//                       type="button"
//                       onClick={handleToggleSelectionMode}
//                       className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer flex items-center justify-between"
//                     >
//                       <span className="inline-flex items-center gap-2">
//                         <FiCheckSquare className="w-4 h-4" aria-hidden="true" />
//                         <span>Select Quotations</span>
//                       </span>
//                       {selectionMode && (
//                         <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-black text-white">
//                           ON
//                         </span>
//                       )}
//                     </button>

//                     <button
//                       type="button"
//                       onClick={() => setColumnManagerOpen((prev) => !prev)}
//                       className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer flex items-center justify-between"
//                     >
//                       <span className="inline-flex items-center gap-2">
//                         <FiColumns className="w-4 h-4" aria-hidden="true" />
//                         <span>Arrange Columns</span>
//                       </span>
//                       <span className="text-xs text-gray-500">
//                         {columnManagerOpen ? '▴' : '▾'}
//                       </span>
//                     </button>

//                     {columnManagerOpen && (
//                       <div className="mx-2 my-1.5 p-2.5 rounded-lg border border-gray-200 bg-gray-50 space-y-1.5 max-h-64 overflow-y-auto">
//                         {columns.map((col, idx) => (
//                           <div
//                             key={col.key}
//                             className="flex items-center justify-between gap-2 text-xs py-1 px-1.5 rounded bg-white border border-gray-100"
//                           >
//                             <label className="flex items-center gap-2 cursor-pointer select-none flex-1 truncate">
//                               <input
//                                 type="checkbox"
//                                 checked={col.visible}
//                                 onChange={() => toggleColumnVisibility(col.key)}
//                                 className="h-3.5 w-3.5 rounded border-gray-300 accent-black cursor-pointer"
//                               />
//                               <span
//                                 className={
//                                   col.visible
//                                     ? 'font-medium text-black truncate'
//                                     : 'text-gray-400 line-through truncate'
//                                 }
//                               >
//                                 {col.label}
//                               </span>
//                             </label>
//                             <div className="flex items-center gap-0.5 shrink-0">
//                               <button
//                                 type="button"
//                                 disabled={idx === 0}
//                                 onClick={() => moveColumn(idx, 'up')}
//                                 aria-label={`Move ${col.label} up`}
//                                 className="p-0.5 rounded hover:bg-gray-100 text-black disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
//                               >
//                                 <FiChevronUp className="w-3.5 h-3.5" />
//                               </button>
//                               <button
//                                 type="button"
//                                 disabled={idx === columns.length - 1}
//                                 onClick={() => moveColumn(idx, 'down')}
//                                 aria-label={`Move ${col.label} down`}
//                                 className="p-0.5 rounded hover:bg-gray-100 text-black disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
//                               >
//                                 <FiChevronDown className="w-3.5 h-3.5" />
//                               </button>
//                             </div>
//                           </div>
//                         ))}
//                         <div className="pt-1 flex justify-end">
//                           <button
//                             type="button"
//                             onClick={() => setColumns(DEFAULT_COLUMNS)}
//                             className="text-[11px] font-semibold text-gray-600 hover:text-black cursor-pointer"
//                           >
//                             Reset Columns
//                           </button>
//                         </div>
//                       </div>
//                     )}

//                     <div className="my-1 border-t border-gray-100" />

//                     <button
//                       type="button"
//                       onClick={() => {
//                         setListMenuOpen(false);
//                         setColumnManagerOpen(false);
//                         handleRefresh();
//                       }}
//                       className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
//                     >
//                       Refresh List
//                     </button>
//                     <button
//                       type="button"
//                       onClick={handleExportCsv}
//                       className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
//                     >
//                       {selectionMode && selectedKeys.length > 0
//                         ? `Export Selected (${selectedKeys.length}) CSV`
//                         : 'Export CSV'}
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setListMenuOpen(false);
//                         setColumnManagerOpen(false);
//                         handleResetFilters();
//                       }}
//                       className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
//                     >
//                       Clear Search &amp; Filters
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* ===================== FORM ===================== */}
//         {showForm && (
//           <form
//             onSubmit={handleSubmit}
//             onKeyDown={handleFormKeyDown}
//             className="mb-8 p-4 md:p-6 space-y-8 bg-white overflow-visible"
//           >
//             {/* 4-Step Progress Bar */}
//             <div className="overflow-x-auto overflow-y-visible pt-1 pb-2 px-1">
//               <div className="min-w-[540px] flex items-start justify-between">
//                 {FORM_STEPS.map((step, idx) => {
//                   const isCompleted = idx < activeStep;
//                   const isCurrent = idx === activeStep;
//                   const isLast = idx === FORM_STEPS.length - 1;

//                   return (
//                     <div
//                       key={step.id}
//                       className="flex-1 flex flex-col items-center relative"
//                     >
//                       {!isLast && (
//                         <div
//                           className={`absolute top-3.5 left-1/2 w-full h-[1.5px] ${
//                             idx < activeStep ? 'bg-black' : 'bg-gray-200'
//                           }`}
//                         />
//                       )}

//                       <button
//                         type="button"
//                         onClick={() => setActiveStep(idx)}
//                         className={`relative z-10 flex items-center justify-center rounded-full text-xs font-semibold transition cursor-pointer ${
//                           isCompleted
//                             ? 'w-7 h-7 bg-black text-white border-[1.5px] border-black'
//                             : isCurrent
//                             ? 'w-7 h-7 bg-white text-black border-[1.5px] border-black ring-2 ring-black/15'
//                             : 'w-7 h-7 bg-white text-black border-[1.5px] border-black'
//                         }`}
//                         aria-current={isCurrent ? 'step' : undefined}
//                       >
//                         {isCompleted ? (
//                           <span aria-hidden="true">✓</span>
//                         ) : (
//                           idx + 1
//                         )}
//                       </button>

//                       <button
//                         type="button"
//                         onClick={() => setActiveStep(idx)}
//                         className={`mt-1.5 px-1 text-center text-xs leading-tight text-black transition cursor-pointer ${
//                           isCurrent ? 'font-bold' : 'font-medium'
//                         }`}
//                       >
//                         {step.label}
//                       </button>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>

//             {/* Step 1: Basic Information */}
//             {activeStep === 0 && (
//               <div>
//                 <h3 className={sectionHeadingClass}>Basic Information</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
//                   <div>
//                     <label className={labelClass}>
//                       Reference No: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       readOnly={isRevisionMode}
//                       disabled={isRevisionMode}
//                       placeholder="AZQ-000"
//                       maxLength={7}
//                       value={
//                         isRevisionMode
//                           ? editingQuotation?.reference_no || form.reference_no
//                           : form.reference_no
//                       }
//                       onChange={(e) => {
//                         if (isRevisionMode) return;
//                         setForm({
//                           ...form,
//                           reference_no: handleReferenceInputChange(
//                             e.target.value
//                           ),
//                         });
//                       }}
//                       onBlur={(e) => {
//                         if (isRevisionMode) return;
//                         setForm({
//                           ...form,
//                           reference_no: formatReferenceNo(e.target.value),
//                         });
//                       }}
//                       className={inputClass}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>
//                       Date: <RequiredStar />
//                     </label>
//                     <CustomDateInput
//                       required
//                       value={form.date}
//                       onChange={(val) => setForm({ ...form, date: val })}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>Status:</label>
//                     <select
//                       value={form.status}
//                       onChange={(e) =>
//                         setForm({ ...form, status: e.target.value })
//                       }
//                       className={inputClass}
//                     >
//                       <option value="Draft">Draft</option>
//                       <option value="Sent">Sent</option>
//                       <option value="Accepted">Accepted</option>
//                       <option value="Rejected">Rejected</option>
//                       <option value="Expired">Expired</option>
//                     </select>
//                   </div>
//                   <div>
//                     <label className={labelClass}>
//                       Sales Person: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="Enter Sales Person"
//                       value={form.sales_person}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           sales_person: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>
//                       Prepared By: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="Enter Prepared By"
//                       value={form.prepared_by}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           prepared_by: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Step 2: Client Information */}
//             {activeStep === 1 && (
//               <div>
//                 <h3 className={sectionHeadingClass}>Client Information</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
//                   <div>
//                     <label className={labelClass}>
//                       Client Name: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="Enter Client Name"
//                       value={form.client}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           client: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>
//                       Company: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="Enter Company Name"
//                       value={form.company}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           company: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>Email:</label>
//                     <input
//                       type="email"
//                       placeholder="name@company.com"
//                       value={form.customer_email}
//                       onChange={(e) =>
//                         setForm({ ...form, customer_email: e.target.value })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>Phone:</label>
//                     <input
//                       type="text"
//                       placeholder="0300-0000000"
//                       value={form.customer_phone}
//                       onChange={(e) =>
//                         setForm({ ...form, customer_phone: e.target.value })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                   <div className="md:col-span-2">
//                     <label className={labelClass}>Address:</label>
//                     <textarea
//                       rows={2}
//                       placeholder="Enter Client Address"
//                       value={form.address}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           address: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={`${inputClass} resize-none`}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>
//                       Project Name: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="Enter Project Name"
//                       value={form.project_name}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           project_name: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                   <div>
//                     <label className={labelClass}>
//                       Subject: <RequiredStar />
//                     </label>
//                     <input
//                       type="text"
//                       required
//                       placeholder="Enter Subject"
//                       value={form.subject}
//                       onChange={(e) =>
//                         setForm({
//                           ...form,
//                           subject: capitalizeWords(e.target.value),
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Step 3: Products / Items + Pricing Summary */}
//             {activeStep === 2 && (
//               <div className="space-y-8">
//                 <div>
//                   <div className="flex items-center justify-between mb-5">
//                     <h3 className={sectionHeadingClass}>Products / Items</h3>
//                     <button
//                       type="button"
//                       onClick={addProduct}
//                       aria-label="Add Item"
//                       className="inline-flex items-center justify-center p-1 text-black hover:opacity-70 transition cursor-pointer"
//                     >
//                       <svg
//                         className="w-6 h-6"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="3"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       >
//                         <line x1="12" y1="5" x2="12" y2="19" />
//                         <line x1="5" y1="12" x2="19" y2="12" />
//                       </svg>
//                     </button>
//                   </div>

//                   <div className="space-y-4">
//                     {form.products.map((product, index) => {
//                       const gstChecked = product.gst_applicable !== false;

//                       return (
//                         <div
//                           key={product.id}
//                           className="grid grid-cols-12 gap-4 items-end border-b border-gray-100 pb-4"
//                         >
//                           <div className="col-span-12 md:col-span-3">
//                             <label className={labelClass}>Description:</label>
//                             <input
//                               type="text"
//                               value={product.description}
//                               onChange={(e) =>
//                                 handleProductFieldChange(
//                                   index,
//                                   'description',
//                                   capitalizeWords(e.target.value)
//                                 )
//                               }
//                               className={inputClass}
//                               placeholder="Enter Item Description"
//                             />
//                           </div>
//                           <div className="col-span-4 md:col-span-2">
//                             <label className={labelClass}>Qty:</label>
//                             <input
//                               type="text"
//                               inputMode="decimal"
//                               placeholder="Enter Qty"
//                               value={
//                                 productDisplays[product.id]?.quantity ??
//                                 (product.quantity === ''
//                                   ? ''
//                                   : String(product.quantity))
//                               }
//                               onChange={(e) =>
//                                 handleProductNumberChange(
//                                   index,
//                                   'quantity',
//                                   e.target.value
//                                 )
//                               }
//                               className={inputClass}
//                             />
//                           </div>
//                           <div className="col-span-4 md:col-span-1">
//                             <label className={labelClass}>Unit:</label>
//                             <input
//                               type="text"
//                               placeholder="Unit"
//                               value={product.unit}
//                               onChange={(e) =>
//                                 handleProductFieldChange(
//                                   index,
//                                   'unit',
//                                   capitalizeWords(e.target.value)
//                                 )
//                               }
//                               className={inputClass}
//                             />
//                           </div>
//                           <div className="col-span-4 md:col-span-2">
//                             <label className={labelClass}>Unit Price:</label>
//                             <input
//                               type="text"
//                               inputMode="decimal"
//                               placeholder="Enter Unit Price"
//                               value={
//                                 productDisplays[product.id]?.unit_price ??
//                                 formatCommas(product.unit_price)
//                               }
//                               onChange={(e) =>
//                                 handleProductNumberChange(
//                                   index,
//                                   'unit_price',
//                                   e.target.value
//                                 )
//                               }
//                               className={inputClass}
//                             />
//                           </div>
//                           <div className="col-span-4 md:col-span-1 pb-2">
//                             <label className="inline-flex items-center gap-1.5 text-sm font-medium text-black cursor-pointer select-none">
//                               <input
//                                 type="checkbox"
//                                 checked={gstChecked}
//                                 onChange={(e) =>
//                                   handleProductGstToggle(index, e.target.checked)
//                                 }
//                                 className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
//                               />
//                               <span>GST</span>
//                             </label>
//                           </div>
//                           <div className="col-span-5 md:col-span-2">
//                             <label className={labelClass}>Amount:</label>
//                             <input
//                               type="text"
//                               readOnly
//                               placeholder="0.00"
//                               value={formatCommas(product.amount, 2)}
//                               className={`${inputClass} text-black`}
//                             />
//                           </div>
//                           <div className="col-span-3 md:col-span-1 flex justify-end pb-2">
//                             <button
//                               type="button"
//                               onClick={() => removeProduct(index)}
//                               aria-label="Remove Item"
//                               className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer"
//                             >
//                               <FiTrash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>

//                 {/* Pricing Summary (Bottom Right) */}
//                 <div className="flex justify-end pt-2">
//                   <div className="w-full sm:w-[26rem] bg-gray-50 rounded-xl p-5 space-y-3">
//                     <div className="flex items-center justify-between gap-4">
//                       <label className="text-base font-medium text-black shrink-0">
//                         Subtotal
//                       </label>
//                       <input
//                         type="text"
//                         readOnly
//                         placeholder="0.00"
//                         value={formatCommas(form.subtotal, 2)}
//                         className={`${inputClass} w-48 text-right py-1.5`}
//                       />
//                     </div>

//                     <div className="flex items-center justify-between gap-4">
//                       <label className="text-base font-medium text-black shrink-0">
//                         Discount
//                       </label>
//                       <input
//                         type="text"
//                         inputMode="decimal"
//                         placeholder="0.00"
//                         value={discountDisplay}
//                         onChange={(e) => handleDiscountInput(e.target.value)}
//                         className={`${inputClass} w-48 text-right py-1.5`}
//                       />
//                     </div>

//                     <div className="flex items-center justify-between gap-3">
//                       <div className="flex items-center gap-1.5 shrink-0">
//                         <label
//                           htmlFor="gst-percent-input"
//                           className="text-base font-medium text-black"
//                         >
//                           GST (
//                         </label>
//                         <input
//                           id="gst-percent-input"
//                           type="text"
//                           inputMode="decimal"
//                           disabled={!isAnyProductGstEnabled}
//                           placeholder="18"
//                           value={gstPercentDisplay}
//                           onChange={(e) =>
//                             handleGstPercentInput(e.target.value)
//                           }
//                           aria-label="GST percentage after discount"
//                           className={`${inputClass} w-12 text-center py-1`}
//                         />
//                         <span className="text-base font-medium text-black">
//                           %)
//                         </span>
//                       </div>
//                       <input
//                         type="text"
//                         readOnly
//                         disabled={!isAnyProductGstEnabled}
//                         placeholder="0.00"
//                         value={formatCommas(
//                           isAnyProductGstEnabled ? form.gst : 0,
//                           2
//                         )}
//                         className={`${inputClass} w-48 text-right py-1.5`}
//                       />
//                     </div>

//                     <div className="flex items-center justify-between gap-4 pt-1 border-t border-gray-200">
//                       <label className="text-base font-bold text-black shrink-0">
//                         Total Price
//                       </label>
//                       <input
//                         type="text"
//                         readOnly
//                         placeholder="0.00"
//                         value={formatCommas(form.total_price, 2)}
//                         className={`${inputClass} w-48 text-right py-1.5 font-bold`}
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Step 4: Terms & Conditions + Documents + Notes */}
//             {activeStep === 3 && (
//               <div className="space-y-8">
//                 <div>
//                   <div className="flex items-center justify-between mb-5">
//                     <h3 className={sectionHeadingClass}>
//                       Terms &amp; Conditions
//                     </h3>
//                     <button
//                       type="button"
//                       onClick={addTerm}
//                       aria-label="Add Term"
//                       className="inline-flex items-center justify-center p-1 text-black hover:opacity-70 transition cursor-pointer"
//                     >
//                       <svg
//                         className="w-6 h-6"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="3"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       >
//                         <line x1="12" y1="5" x2="12" y2="19" />
//                         <line x1="5" y1="12" x2="19" y2="12" />
//                       </svg>
//                     </button>
//                   </div>
//                   <div className="space-y-3">
//                     {form.terms_and_conditions.map((term, index) => (
//                       <div key={index} className="flex items-center gap-3">
//                         <span
//                           className={`${jetbrainsMono.className} text-sm font-bold text-gray-500 w-6`}
//                         >
//                           {index + 1}.
//                         </span>
//                         <input
//                           type="text"
//                           value={term}
//                           onChange={(e) =>
//                             handleTermChange(
//                               index,
//                               capitalizeWords(e.target.value)
//                             )
//                           }
//                           placeholder={`Term ${index + 1}`}
//                           className={inputClass}
//                         />
//                         <button
//                           type="button"
//                           onClick={() => removeTerm(index)}
//                           aria-label="Remove term"
//                           className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer shrink-0"
//                         >
//                           <FiX className="w-4 h-4" />
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 {/* Quotation Documents & Client Documents */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                   {/* Quotation Documents */}
//                   <div className="space-y-3 border border-gray-200 rounded-xl p-4">
//                     <div className="flex items-center justify-between">
//                       <h4 className="text-sm font-bold uppercase tracking-wide text-black">
//                         Quotation Documents
//                       </h4>
//                       <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-black bg-white text-black hover:bg-gray-100 transition cursor-pointer">
//                         <span>
//                           {uploadingDocKey === 'quotation_attachments'
//                             ? 'Uploading...'
//                             : 'Upload Files'}
//                         </span>
//                         <input
//                           type="file"
//                           multiple
//                           accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
//                           disabled={uploadingDocKey !== null}
//                           onChange={(e) => {
//                             handleMultiDocUpload(
//                               'quotation_attachments',
//                               e.target.files
//                             );
//                             e.target.value = '';
//                           }}
//                           className="hidden"
//                         />
//                       </label>
//                     </div>

//                     {form.quotation_attachments.length > 0 ? (
//                       <div className="space-y-2">
//                         {form.quotation_attachments.map((doc, idx) =>
//                           renderDocRow(
//                             doc,
//                             () =>
//                               handleRemoveMultiDoc(
//                                 'quotation_attachments',
//                                 idx
//                               ),
//                             `${doc.url}-${idx}`
//                           )
//                         )}
//                       </div>
//                     ) : (
//                       <p className="text-xs text-gray-400">
//                         No quotation files attached.
//                       </p>
//                     )}
//                   </div>

//                   {/* Client Documents */}
//                   <div className="space-y-4 border border-gray-200 rounded-xl p-4">
//                     <h4 className="text-sm font-bold uppercase tracking-wide text-black">
//                       Client Documents
//                     </h4>

//                     {/* Client Drawings */}
//                     <div className="space-y-2">
//                       <div className="flex items-center justify-between">
//                         <span className="text-xs font-semibold text-black">
//                           Client Drawings
//                         </span>
//                         <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer">
//                           <span>
//                             {uploadingDocKey === 'drawing_attachments'
//                               ? 'Uploading...'
//                               : 'Upload'}
//                           </span>
//                           <input
//                             type="file"
//                             multiple
//                             accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg"
//                             disabled={uploadingDocKey !== null}
//                             onChange={(e) => {
//                               handleMultiDocUpload(
//                                 'drawing_attachments',
//                                 e.target.files
//                               );
//                               e.target.value = '';
//                             }}
//                             className="hidden"
//                           />
//                         </label>
//                       </div>
//                       {form.drawing_attachments.map((doc, idx) =>
//                         renderDocRow(
//                           doc,
//                           () =>
//                             handleRemoveMultiDoc('drawing_attachments', idx),
//                           `${doc.url}-${idx}`
//                         )
//                       )}
//                     </div>

//                     {/* SLD Document */}
//                     <div className="space-y-2 pt-2 border-t border-gray-100">
//                       <div className="flex items-center justify-between">
//                         <span className="text-xs font-semibold text-black">
//                           SLD Document
//                         </span>
//                         <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer">
//                           <span>
//                             {uploadingDocKey === 'sld_document'
//                               ? 'Uploading...'
//                               : 'Upload SLD'}
//                           </span>
//                           <input
//                             type="file"
//                             accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg"
//                             disabled={uploadingDocKey !== null}
//                             onChange={(e) => {
//                               handleSldDocUpload(e.target.files);
//                               e.target.value = '';
//                             }}
//                             className="hidden"
//                           />
//                         </label>
//                       </div>
//                       {form.sld_document &&
//                         renderDocRow(
//                           form.sld_document,
//                           () =>
//                             setForm((prev) => ({
//                               ...prev,
//                               sld_document: null,
//                             })),
//                           form.sld_document.url
//                         )}
//                     </div>

//                     {/* Other Client Documents */}
//                     <div className="space-y-2 pt-2 border-t border-gray-100">
//                       <div className="flex items-center justify-between">
//                         <span className="text-xs font-semibold text-black">
//                           Other Client Documents
//                         </span>
//                         <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer">
//                           <span>
//                             {uploadingDocKey === 'other_documents'
//                               ? 'Uploading...'
//                               : 'Upload'}
//                           </span>
//                           <input
//                             type="file"
//                             multiple
//                             disabled={uploadingDocKey !== null}
//                             onChange={(e) => {
//                               handleMultiDocUpload(
//                                 'other_documents',
//                                 e.target.files
//                               );
//                               e.target.value = '';
//                             }}
//                             className="hidden"
//                           />
//                         </label>
//                       </div>
//                       {form.other_documents.map((doc, idx) =>
//                         renderDocRow(
//                           doc,
//                           () => handleRemoveMultiDoc('other_documents', idx),
//                           `${doc.url}-${idx}`
//                         )
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 <div>
//                   <label className={labelClass}>Notes:</label>
//                   <textarea
//                     rows={3}
//                     value={form.notes}
//                     onChange={(e) =>
//                       setForm({
//                         ...form,
//                         notes: capitalizeWords(e.target.value),
//                       })
//                     }
//                     className={`${inputClass} resize-none`}
//                     placeholder="Any additional notes..."
//                   />
//                 </div>
//               </div>
//             )}

//             {/* Step Navigation Buttons */}
//             <div className="flex items-center justify-between pt-4">
//               <button
//                 type="button"
//                 onClick={handlePrevStep}
//                 disabled={activeStep === 0 || loading}
//                 className="bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
//               >
//                 &lt; Previous
//               </button>

//               {activeStep < FORM_STEPS.length - 1 ? (
//                 <button
//                   key="next-step-btn"
//                   type="button"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     handleNextStep();
//                   }}
//                   disabled={loading}
//                   className="bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
//                 >
//                   Next &gt;
//                 </button>
//               ) : (
//                 <button
//                   key="submit-quotation-btn"
//                   type="submit"
//                   disabled={loading || uploadingDocKey !== null}
//                   className="inline-flex items-center gap-2 bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {loading ? (
//                     <>
//                       <span className="inline-block h-5 w-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
//                       <span>Saving...</span>
//                     </>
//                   ) : (
//                     <span>
//                       {isRevisionMode
//                         ? 'Create Revised Quotation >'
//                         : editingQuotation
//                         ? 'Update Quotation >'
//                         : 'Create Quotation >'}
//                     </span>
//                   )}
//                 </button>
//               )}
//             </div>
//           </form>
//         )}

//         {/* ===================== QUOTATIONS TABLE ===================== */}
//         {!showForm && (
//           <>
//             {selectionMode && (
//               <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black bg-gray-50 px-4 py-2.5 text-sm">
//                 <div className="flex items-center gap-3">
//                   <span className="font-semibold text-black">
//                     {selectedKeys.length} selected
//                   </span>
//                   {filteredQuotations.length > 0 && (
//                     <button
//                       type="button"
//                       onClick={handleToggleSelectAll}
//                       className="text-xs font-semibold underline text-black hover:opacity-70 cursor-pointer"
//                     >
//                       {allFilteredSelected ? 'Deselect All' : 'Select All'}
//                     </button>
//                   )}
//                 </div>

//                 <div className="flex items-center gap-2">
//                   <button
//                     type="button"
//                     disabled={selectedKeys.length === 0 || bulkDeleting}
//                     onClick={handleBulkDeleteSelected}
//                     className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
//                   >
//                     <FiTrash2 className="w-3.5 h-3.5" aria-hidden="true" />
//                     <span>
//                       {bulkDeleting ? 'Deleting...' : 'Delete Selected'}
//                     </span>
//                   </button>
//                   <button
//                     type="button"
//                     onClick={handleToggleSelectionMode}
//                     className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-100 transition cursor-pointer"
//                   >
//                     <FiX className="w-3.5 h-3.5" aria-hidden="true" />
//                     <span>Done</span>
//                   </button>
//                 </div>
//               </div>
//             )}

//             {filteredFamilies.length > 0 ? (
//               <div className="overflow-x-auto border border-gray-200 rounded-xl">
//                 <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
//                   <thead className="bg-gray-50 text-black font-semibold">
//                     <tr>
//                       {selectionMode && (
//                         <th className="px-2.5 py-3 w-10 text-center">
//                           <input
//                             type="checkbox"
//                             aria-label="Select all quotations"
//                             checked={allFilteredSelected}
//                             onChange={handleToggleSelectAll}
//                             className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
//                           />
//                         </th>
//                       )}
//                       <th className="px-1 py-3 w-10" aria-label="Revisions" />
//                       {visibleColumns.map((col) => renderHeaderCell(col))}
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-100 bg-white text-black">
//                     {filteredFamilies.map((family, familyIndex) => {
//                       // R0 always shows. R1 shows only when R0 is expanded,
//                       // R2 only when R1 is expanded, and so on.
//                       const rows: React.ReactNode[] = [];
//                       for (let i = 0; i < family.length; i++) {
//                         if (
//                           i > 0 &&
//                           !expandedKeys[getQuotationKey(family[i - 1])]
//                         ) {
//                           break;
//                         }
//                         rows.push(
//                           renderQuotationRow(
//                             family[i],
//                             i,
//                             familyIndex,
//                             family[i + 1] || null
//                           )
//                         );
//                       }
//                       return (
//                         <Fragment
//                           key={`family-${getQuotationKey(family[0])}`}
//                         >
//                           {rows}
//                         </Fragment>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="flex flex-col items-center justify-center py-16 px-4">
//                 <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-2">
//                   <Image
//                     src="/no-image.png"
//                     alt="No quotations"
//                     fill
//                     sizes="256px"
//                     className="object-contain"
//                     priority
//                   />
//                 </div>
//                 <p className="text-lg font-semibold text-black text-center">
//                   No quotations found
//                 </p>
//                 <p className="text-sm text-gray-500 text-center mt-1">
//                   Click &quot;+ New Quotation&quot; to create one.
//                 </p>
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }



'use client';

import { useState, useEffect, useRef, useMemo, Fragment } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Manrope, JetBrains_Mono, DM_Sans } from 'next/font/google';
import {
  FiEye,
  FiTrash2,
  FiX,
  FiSearch,
  FiFilter,
  FiPlus,
  FiSave,
  FiArrowLeft,
  FiHome,
  FiRefreshCw,
  FiEdit,
  FiPrinter,
  FiCheckSquare,
  FiColumns,
  FiChevronUp,
  FiChevronDown,
  FiChevronRight,
  FiPaperclip,
  FiRepeat,
} from 'react-icons/fi';
import { HiDotsHorizontal } from 'react-icons/hi';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans', // optional: only if using CSS variable
});

const labelClass = 'block text-base font-medium text-black mb-1.5';
const inputClass = `${jetbrainsMono.className} qt-bold-caret w-full bg-transparent border-0 border-b border-gray-300 px-0 py-3 text-base text-black caret-black placeholder-gray-400 focus:outline-none focus:border-black focus:ring-0 transition disabled:opacity-40 disabled:cursor-not-allowed`;
const sectionHeadingClass =
  'text-xl font-bold text-black uppercase tracking-wide';

const RequiredStar = () => <span className="text-red-600">*</span>;

const DRAFT_STORAGE_KEY = 'quotations_form_draft_v1';

const FORM_STEPS = [
  { id: 0, label: 'Basic Information' },
  { id: 1, label: 'Client Information' },
  { id: 2, label: 'Products / Items' },
  { id: 3, label: 'Terms & Conditions & Documents' },
] as const;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const toIsoDate = (year: number, monthIndex: number, day: number): string => {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
};

const parseIsoDate = (iso: string): Date | null => {
  if (!iso) return null;
  const datePart = iso.slice(0, 10);
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
};

const formatDateDayMonthYear = (iso: string): string => {
  if (!iso) return '';
  const datePart = iso.slice(0, 10);
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const [y, m, d] = parts;
  const monthName = MONTHS[m - 1];
  if (!monthName) return iso;
  return `${d} ${monthName} ${y}`;
};

const formatCommas = (
  val: number | string | null | undefined,
  decimals?: number
): string => {
  if (val === '' || val === null || val === undefined) return '';
  const cleaned = String(val).replace(/,/g, '').trim();
  if (!cleaned) return '';
  const num = Number(cleaned);
  if (Number.isNaN(num)) return String(val);

  if (typeof decimals === 'number') {
    return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  const parts = cleaned.split('.');
  const intPart = Number(parts[0] || 0).toLocaleString('en-US');
  return parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
};

const parseCommaNumber = (val: string): number => {
  const cleaned = val.replace(/,/g, '').trim();
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isNaN(num) ? 0 : num;
};

const sanitizeDecimalInput = (raw: string): string => {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  return parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
};

const capitalizeWords = (raw: string): string => {
  return raw.replace(
    /(^|\s+)([a-zA-Z])/g,
    (_match, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`
  );
};

const handleReferenceInputChange = (rawInput: string): string => {
  const upper = rawInput.toUpperCase();
  const letters = upper.replace(/[^A-Z]/g, '').slice(0, 3);
  const digits = upper.replace(/[^0-9]/g, '').slice(0, 3);

  if (letters.length === 3) {
    return `${letters}-${digits}`;
  }
  return letters;
};

const formatReferenceNo = (raw: string): string => {
  const upper = raw.toUpperCase();
  const letters = upper.replace(/[^A-Z]/g, '').slice(0, 3);
  const digits = upper.replace(/[^0-9]/g, '').slice(0, 3);

  if (!letters && !digits) return '';
  const finalLetters = letters.padEnd(3, 'A').slice(0, 3);
  return `${finalLetters}-${digits.padStart(3, '0')}`;
};

// R0 = original (no revision), R1 = "Rev-1", R2 = "Rev-2" ...
const getRevisionNumber = (revision?: string | null): number => {
  if (!revision) return 0;
  const match = String(revision).match(/(\d+)/);
  return match ? Number(match[1]) : 0;
};

const formatRevisionShort = (revision?: string | null): string =>
  `R${getRevisionNumber(revision)}`;

const normalizeRefKey = (ref?: string | null): string =>
  (ref || '').trim().toUpperCase();

// Quotation ID is still generated for the database, but never shown on the frontend
const generateQuotationId = (): string =>
  `QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

interface UploadedDocument {
  name: string;
  url: string;
  size?: number;
  type?: string;
}

const uploadDocumentFile = async (file: File): Promise<UploadedDocument> => {
  const body = new FormData();
  body.append('file', file);

  const res = await fetch('/api/quotations?action=upload', {
    method: 'POST',
    body,
  });

  const rawText = await res.text();
  let data: {
    success?: boolean;
    url?: string;
    name?: string;
    error?: string;
  } = {};

  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(`Upload failed with status ${res.status}`);
  }

  if (!res.ok || !data.success || !data.url) {
    throw new Error(data.error || `Failed to upload ${file.name}`);
  }

  return {
    name: data.name || file.name,
    url: data.url,
    size: file.size,
    type: file.type,
  };
};

const escapeHtml = (val: unknown): string => {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

interface CustomDateInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}

function CustomDateInput({
  value,
  onChange,
  required = false,
  placeholder = '11 December 2026',
}: CustomDateInputProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedDate = parseIsoDate(value);
  const initialView = selectedDate || new Date();
  const [viewYear, setViewYear] = useState(initialView.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialView.getMonth());

  useEffect(() => {
    const parsed = parseIsoDate(value);
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const today = new Date();
  const todayIso = toIsoDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const cells: Array<{ day: number | null; iso: string | null }> = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    cells.push({ day: null, iso: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, iso: toIsoDate(viewYear, viewMonth, d) });
  }

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative flex items-center">
        <input
          type="text"
          readOnly
          required={required}
          value={formatDateDayMonthYear(value)}
          placeholder={placeholder}
          onClick={() => setOpen((prev) => !prev)}
          onFocus={() => setOpen(true)}
          className={`${inputClass} pr-8 cursor-pointer`}
        />
        <button
          type="button"
          aria-label="Toggle calendar"
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-0 py-2 text-black hover:opacity-70 transition cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </button>
      </div>

      {open && (
        <div
          className={`${manrope.className} absolute z-30 mt-2 w-72 rounded-xl border border-black bg-white p-4 shadow-xl`}
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-black hover:bg-black hover:text-white transition text-sm font-semibold cursor-pointer"
              aria-label="Previous month"
            >
              ‹
            </button>
            <div
              className={`${jetbrainsMono.className} text-sm font-bold text-black`}
            >
              {MONTHS[viewMonth]} {viewYear}
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-black hover:bg-black hover:text-white transition text-sm font-semibold cursor-pointer"
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div
            className={`${jetbrainsMono.className} grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-500 mb-1.5`}
          >
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div
            className={`${jetbrainsMono.className} grid grid-cols-7 gap-1 text-center text-xs`}
          >
            {cells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }
              const isSelected = value.slice(0, 10) === cell.iso;
              const isToday = todayIso === cell.iso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso!);
                    setOpen(false);
                  }}
                  className={`h-8 rounded-lg font-medium transition flex items-center justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-black text-white font-bold'
                      : isToday
                      ? 'border border-black text-black font-bold hover:bg-gray-100'
                      : 'text-black hover:bg-gray-100'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100 text-xs">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className="text-gray-500 hover:text-black font-medium cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setOpen(false);
              }}
              className="text-black font-bold hover:underline cursor-pointer"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface Product {
  id: string;
  description: string;
  quantity: number | '';
  unit: string;
  unit_price: number | '';
  amount: number | '';
  gst_applicable?: boolean;
}

interface Quotation {
  id?: string;
  quotation_id?: string;
  reference_no: string;
  date: string;
  status: string;
  revision?: string | null;
  revision_date?: string | null;
  client: string;
  company: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  project_name: string;
  subject: string;
  sales_person: string;
  prepared_by: string;
  products: Product[];
  subtotal: number | '';
  discount: number | '';
  gst_percent: number | '';
  gst: number | '';
  total_price: number | '';
  terms_and_conditions: string[];
  quotation_attachments: UploadedDocument[];
  drawing_attachments: UploadedDocument[];
  sld_document: UploadedDocument | null;
  other_documents: UploadedDocument[];
  notes: string;
  created_at?: string;
}

interface ToastState {
  id: number;
  text: string;
  type: 'success' | 'error';
}

type TableColumnKey =
  | 'sno'
  | 'reference_no'
  | 'client'
  | 'company'
  | 'date'
  | 'status'
  | 'total_price'
  | 'actions';

interface TableColumnConfig {
  key: TableColumnKey;
  label: string;
  visible: boolean;
}

const DEFAULT_COLUMNS: TableColumnConfig[] = [
  { key: 'sno', label: 'S.No', visible: true },
  { key: 'reference_no', label: 'Reference No', visible: true },
  { key: 'client', label: 'Client', visible: true },
  { key: 'company', label: 'Company', visible: true },
  { key: 'date', label: 'Date', visible: true },
  { key: 'status', label: 'Status', visible: true },
  { key: 'total_price', label: 'Total', visible: true },
  { key: 'actions', label: 'Actions', visible: true },
];

const emptyProduct = (): Product => ({
  id: crypto.randomUUID(),
  description: '',
  quantity: 1,
  unit: 'Nos',
  unit_price: '',
  amount: '',
  gst_applicable: true,
});

const initialForm: Quotation = {
  reference_no: '',
  date: new Date().toISOString().slice(0, 10),
  status: 'Draft',
  revision: null,
  revision_date: null,
  client: '',
  company: '',
  customer_email: '',
  customer_phone: '',
  address: '',
  project_name: '',
  subject: '',
  sales_person: '',
  prepared_by: '',
  products: [emptyProduct()],
  subtotal: '',
  discount: '',
  gst_percent: 18,
  gst: '',
  total_price: '',
  terms_and_conditions: [''],
  quotation_attachments: [],
  drawing_attachments: [],
  sld_document: null,
  other_documents: [],
  notes: '',
};

const normalizeQuotationDocuments = (
  item: Partial<Quotation>
): Pick<
  Quotation,
  | 'quotation_attachments'
  | 'drawing_attachments'
  | 'sld_document'
  | 'other_documents'
> => ({
  quotation_attachments: Array.isArray(item.quotation_attachments)
    ? item.quotation_attachments
    : [],
  drawing_attachments: Array.isArray(item.drawing_attachments)
    ? item.drawing_attachments
    : [],
  sld_document: item.sld_document || null,
  other_documents: Array.isArray(item.other_documents)
    ? item.other_documents
    : [],
});

const renderDocRow = (
  doc: UploadedDocument,
  onRemove: () => void,
  key: string
) => (
  <div
    key={key}
    className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs border border-gray-200"
  >
    <div className="flex items-center gap-2 min-w-0">
      <FiPaperclip
        className="w-3.5 h-3.5 text-gray-600 shrink-0"
        aria-hidden="true"
      />
      <a
        href={doc.url}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-black underline truncate"
      >
        {doc.name}
      </a>
    </div>
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${doc.name}`}
      className="text-red-600 hover:bg-red-50 p-1 rounded cursor-pointer shrink-0"
    >
      <FiX className="w-3.5 h-3.5" />
    </button>
  </div>
);

export default function QuotationsPage() {
  const router = useRouter();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [form, setForm] = useState<Quotation>(initialForm);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [discountDisplay, setDiscountDisplay] = useState<string>('');
  const [gstPercentDisplay, setGstPercentDisplay] = useState<string>('18');
  const [productDisplays, setProductDisplays] = useState<
    Record<string, { quantity?: string; unit_price?: string }>
  >({});
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(
    null
  );
  const [isRevisionMode, setIsRevisionMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [columnManagerOpen, setColumnManagerOpen] = useState(false);
  const [columns, setColumns] = useState<TableColumnConfig[]>(DEFAULT_COLUMNS);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>(
    {}
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [salesPersonFilter, setSalesPersonFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  const moreMenuRef = useRef<HTMLDivElement>(null);
  const listMenuRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const isGlobalBusy = pageLoading || loading || refreshing || bulkDeleting;

  const busyLabel = useMemo(() => {
    if (pageLoading) return 'Loading Quotations...';
    if (loading) {
      if (isRevisionMode) return 'Creating Revised Quotation...';
      return editingQuotation ? 'Updating Quotation...' : 'Creating Quotation...';
    }
    if (bulkDeleting) return `Deleting ${selectedKeys.length} Quotation(s)...`;
    if (refreshing) return 'Refreshing Quotations...';
    return 'Processing...';
  }, [
    pageLoading,
    loading,
    isRevisionMode,
    editingQuotation,
    bulkDeleting,
    selectedKeys.length,
    refreshing,
  ]);

  const getQuotationKey = (q: Quotation): string =>
    String(q.id || q.quotation_id || '');

  // Next revision is based on the highest revision in the same Reference No family
  const getNextRevisionForItem = (item: Quotation | null): string => {
    if (!item) return 'Rev-1';
    const refKey = normalizeRefKey(item.reference_no);
    const maxNum = quotations
      .filter((q) => normalizeRefKey(q.reference_no) === refKey)
      .reduce(
        (max, q) => Math.max(max, getRevisionNumber(q.revision)),
        getRevisionNumber(item.revision)
      );
    return `Rev-${maxNum + 1}`;
  };

  const showToast = (text: string, type: 'success' | 'error' = 'error') => {
    setToast({ id: Date.now(), text, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [moreMenuOpen]);

  useEffect(() => {
    if (!listMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        listMenuRef.current &&
        !listMenuRef.current.contains(event.target as Node)
      ) {
        setListMenuOpen(false);
        setColumnManagerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [listMenuOpen]);

  useEffect(() => {
    if (!filterOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [filterOpen]);

  // ====================== FETCH ======================
  const fetchQuotations = async (isInitial = false) => {
    if (isInitial) setPageLoading(true);
    try {
      const res = await fetch('/api/quotations');
      const data = await res.json();
      if (data.success) setQuotations(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      if (isInitial) setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations(true);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchQuotations(false);
      showToast('Quotations refreshed', 'success');
    } finally {
      setRefreshing(false);
    }
  };

  // ====================== CALCULATIONS ======================
  const calculateTotals = (
    products: Product[],
    discount: number | '',
    gstPercent: number | ''
  ) => {
    const subtotalNum = products.reduce(
      (sum, p) => sum + (Number(p.amount) || 0),
      0
    );
    const taxableSubtotal = products.reduce((sum, p) => {
      const isGstEnabled = p.gst_applicable !== false;
      return sum + (isGstEnabled ? Number(p.amount) || 0 : 0);
    }, 0);

    const discountNum = Number(discount) || 0;
    const afterDiscountTotal = Math.max(0, subtotalNum - discountNum);
    const discountRatio =
      subtotalNum > 0 ? Math.min(1, Math.max(0, discountNum / subtotalNum)) : 0;
    const taxableAfterDiscount = taxableSubtotal * (1 - discountRatio);

    const ratePercent = Math.max(0, Number(gstPercent) || 0);
    const gstNum = +(taxableAfterDiscount * (ratePercent / 100)).toFixed(2);
    const totalNum = +(afterDiscountTotal + gstNum).toFixed(2);

    return {
      subtotal: +subtotalNum.toFixed(2),
      gst: gstNum,
      total_price: totalNum,
    };
  };

  // ====================== DRAFT ======================
  const loadSavedDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        form?: Quotation;
        activeStep?: number;
        discountDisplay?: string;
        gstPercentDisplay?: string;
        productDisplays?: Record<
          string,
          { quantity?: string; unit_price?: string }
        >;
      };
      if (!parsed.form) return;

      const { quotation_id: _ignoredId, ...restForm } = parsed.form;
      const normalizedGstPercent =
        restForm.gst_percent !== undefined && restForm.gst_percent !== ''
          ? restForm.gst_percent
          : 18;
      const normalizedProducts =
        Array.isArray(restForm.products) && restForm.products.length > 0
          ? restForm.products.map((p) => ({
              ...p,
              gst_applicable: p.gst_applicable !== false,
            }))
          : [emptyProduct()];
      const recomputedTotals = calculateTotals(
        normalizedProducts,
        restForm.discount ?? '',
        normalizedGstPercent
      );

      setForm({
        ...initialForm,
        ...restForm,
        ...normalizeQuotationDocuments(restForm),
        gst_percent: normalizedGstPercent,
        products: normalizedProducts,
        ...recomputedTotals,
        terms_and_conditions:
          Array.isArray(restForm.terms_and_conditions) &&
          restForm.terms_and_conditions.length > 0
            ? restForm.terms_and_conditions
            : [''],
      });
      if (
        typeof parsed.activeStep === 'number' &&
        parsed.activeStep >= 0 &&
        parsed.activeStep < FORM_STEPS.length
      ) {
        setActiveStep(parsed.activeStep);
      }
      setDiscountDisplay(
        parsed.discountDisplay ??
          (restForm.discount !== '' && restForm.discount !== undefined
            ? formatCommas(restForm.discount)
            : '')
      );
      setGstPercentDisplay(
        parsed.gstPercentDisplay ?? String(normalizedGstPercent)
      );
      setProductDisplays(parsed.productDisplays ?? {});
    } catch (err) {
      console.error('Failed to load quotation draft:', err);
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          form,
          activeStep,
          discountDisplay,
          gstPercentDisplay,
          productDisplays,
          savedAt: new Date().toISOString(),
        })
      );
      setMoreMenuOpen(false);
      showToast('Draft saved!', 'success');
    } catch (err) {
      console.error('Failed to save draft:', err);
      showToast('Failed to save draft', 'error');
    }
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setMoreMenuOpen(false);
      showToast('Saved draft cleared!', 'success');
    } catch (err) {
      console.error('Failed to clear draft:', err);
      showToast('Failed to clear draft', 'error');
    }
  };

  const handleNewQuotation = () => {
    setEditingQuotation(null);
    setIsRevisionMode(false);
    setForm(initialForm);
    setActiveStep(0);
    setDiscountDisplay('');
    setGstPercentDisplay('18');
    setProductDisplays({});
    setToast(null);
    setShowForm(true);
    setMoreMenuOpen(false);
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    setFilterOpen(false);
    loadSavedDraft();
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setMoreMenuOpen(false);
    setToast(null);
    setEditingQuotation(null);
    setIsRevisionMode(false);
    setForm(initialForm);
    setActiveStep(0);
    setDiscountDisplay('');
    setGstPercentDisplay('18');
    setProductDisplays({});
  };

  // ====================== STEP NAVIGATION ======================
  const validateStep = (stepIndex: number): boolean => {
    if (stepIndex === 0) {
      if (!form.reference_no.trim()) {
        showToast('Reference No is required', 'error');
        return false;
      }
      if (!form.date.trim()) {
        showToast('Date is required', 'error');
        return false;
      }
      if (!form.sales_person.trim()) {
        showToast('Sales Person is required', 'error');
        return false;
      }
      if (!form.prepared_by.trim()) {
        showToast('Prepared By is required', 'error');
        return false;
      }
    }
    if (stepIndex === 1) {
      if (!form.client.trim()) {
        showToast('Client Name is required', 'error');
        return false;
      }
      if (!form.company.trim()) {
        showToast('Company is required', 'error');
        return false;
      }
      if (!form.project_name.trim()) {
        showToast('Project Name is required', 'error');
        return false;
      }
      if (!form.subject.trim()) {
        showToast('Subject is required', 'error');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (!validateStep(activeStep)) return;
    setActiveStep((prev) => Math.min(prev + 1, FORM_STEPS.length - 1));
  };

  const handlePrevStep = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
  };

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== 'Enter') return;
    const target = e.target as HTMLElement | null;
    if (target && target.tagName === 'TEXTAREA') return;

    if (activeStep < FORM_STEPS.length - 1) {
      e.preventDefault();
      handleNextStep();
    }
  };

  const isAnyProductGstEnabled = useMemo(
    () => form.products.some((p) => p.gst_applicable !== false),
    [form.products]
  );

  const handleProductNumberChange = (
    index: number,
    field: 'quantity' | 'unit_price',
    rawInput: string
  ) => {
    const sanitized = sanitizeDecimalInput(rawInput);
    const displayValue =
      field === 'quantity' ? sanitized : formatCommas(sanitized);
    const productId = form.products[index].id;

    setProductDisplays((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [field]: displayValue,
      },
    }));

    const updated = [...form.products];
    const parsedVal: number | '' =
      sanitized === '' ? '' : parseCommaNumber(sanitized);
    updated[index] = { ...updated[index], [field]: parsedVal };

    const q = updated[index].quantity;
    const u = updated[index].unit_price;
    if (q !== '' && u !== '') {
      updated[index].amount = +((Number(q) || 0) * (Number(u) || 0)).toFixed(2);
    } else {
      updated[index].amount = '';
    }

    const totals = calculateTotals(updated, form.discount, form.gst_percent);
    setForm({ ...form, products: updated, ...totals });
  };

  const handleProductFieldChange = (
    index: number,
    field: 'description' | 'unit',
    value: string
  ) => {
    const updated = [...form.products];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, products: updated });
  };

  const handleProductGstToggle = (index: number, checked: boolean) => {
    const updated = [...form.products];
    updated[index] = { ...updated[index], gst_applicable: checked };
    const totals = calculateTotals(updated, form.discount, form.gst_percent);
    setForm({ ...form, products: updated, ...totals });
  };

  const addProduct = () => {
    setForm({ ...form, products: [...form.products, emptyProduct()] });
  };

  const removeProduct = (index: number) => {
    if (form.products.length === 1) return;
    const removed = form.products[index];
    const updated = form.products.filter((_, i) => i !== index);
    setProductDisplays((prev) => {
      const next = { ...prev };
      delete next[removed.id];
      return next;
    });
    const totals = calculateTotals(updated, form.discount, form.gst_percent);
    setForm({ ...form, products: updated, ...totals });
  };

  const handleDiscountInput = (rawInput: string) => {
    const sanitized = sanitizeDecimalInput(rawInput);
    setDiscountDisplay(formatCommas(sanitized));
    const parsedDiscount: number | '' =
      sanitized === '' ? '' : parseCommaNumber(sanitized);
    const totals = calculateTotals(form.products, parsedDiscount, form.gst_percent);
    setForm({ ...form, discount: parsedDiscount, ...totals });
  };

  const handleGstPercentInput = (rawInput: string) => {
    const sanitized = sanitizeDecimalInput(rawInput);
    setGstPercentDisplay(sanitized);
    const parsedPercent: number | '' =
      sanitized === '' ? '' : Math.min(100, parseCommaNumber(sanitized));
    const totals = calculateTotals(form.products, form.discount, parsedPercent);
    setForm({ ...form, gst_percent: parsedPercent, ...totals });
  };

  const handleTermChange = (index: number, value: string) => {
    const updated = [...form.terms_and_conditions];
    updated[index] = value;
    setForm({ ...form, terms_and_conditions: updated });
  };

  const addTerm = () => {
    setForm({
      ...form,
      terms_and_conditions: [...form.terms_and_conditions, ''],
    });
  };

  const removeTerm = (index: number) => {
    if (form.terms_and_conditions.length === 1) return;
    setForm({
      ...form,
      terms_and_conditions: form.terms_and_conditions.filter(
        (_, i) => i !== index
      ),
    });
  };

  // ====================== DOCUMENTS UPLOAD ======================
  const handleMultiDocUpload = async (
    field:
      | 'quotation_attachments'
      | 'drawing_attachments'
      | 'other_documents',
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploadingDocKey(field);
    try {
      const uploaded: UploadedDocument[] = [];
      for (const file of Array.from(files)) {
        const doc = await uploadDocumentFile(file);
        uploaded.push(doc);
      }
      setForm((prev) => ({
        ...prev,
        [field]: [...prev[field], ...uploaded],
      }));
      showToast(`${uploaded.length} document(s) uploaded`, 'success');
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : 'Document upload failed',
        'error'
      );
    } finally {
      setUploadingDocKey(null);
    }
  };

  const handleRemoveMultiDoc = (
    field:
      | 'quotation_attachments'
      | 'drawing_attachments'
      | 'other_documents',
    index: number
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleSldDocUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingDocKey('sld_document');
    try {
      const doc = await uploadDocumentFile(files[0]);
      setForm((prev) => ({
        ...prev,
        sld_document: doc,
      }));
      showToast('SLD document uploaded', 'success');
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : 'SLD upload failed',
        'error'
      );
    } finally {
      setUploadingDocKey(null);
    }
  };

  // ====================== SUBMIT ======================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeStep < FORM_STEPS.length - 1) {
      handleNextStep();
      return;
    }

    const lockedReferenceNo =
      isRevisionMode && editingQuotation
        ? editingQuotation.reference_no
        : formatReferenceNo(form.reference_no);

    if (!lockedReferenceNo) {
      setActiveStep(0);
      showToast('Reference No is required', 'error');
      return;
    }
    if (!form.sales_person.trim()) {
      setActiveStep(0);
      showToast('Sales Person is required', 'error');
      return;
    }
    if (!form.prepared_by.trim()) {
      setActiveStep(0);
      showToast('Prepared By is required', 'error');
      return;
    }
    if (!form.client.trim()) {
      setActiveStep(1);
      showToast('Client Name is required', 'error');
      return;
    }
    if (!form.company.trim()) {
      setActiveStep(1);
      showToast('Company is required', 'error');
      return;
    }
    if (!form.project_name.trim()) {
      setActiveStep(1);
      showToast('Project Name is required', 'error');
      return;
    }
    if (!form.subject.trim()) {
      setActiveStep(1);
      showToast('Subject is required', 'error');
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const gstPercentVal = Number(form.gst_percent) || 0;
      const totals = calculateTotals(
        form.products,
        form.discount,
        gstPercentVal
      );

      // Revision creates a NEW record under the same locked reference_no (shown nested under R0)
      const isUpdatingExisting = Boolean(editingQuotation) && !isRevisionMode;
      const nextRevision = isRevisionMode
        ? getNextRevisionForItem(editingQuotation)
        : form.revision || editingQuotation?.revision || null;
      const nextRevisionDate = isRevisionMode
        ? new Date().toISOString()
        : form.revision_date || editingQuotation?.revision_date || null;

      const nextQuotationId = isRevisionMode
        ? generateQuotationId()
        : editingQuotation?.quotation_id || generateQuotationId();

      const payload = {
        ...form,
        reference_no: lockedReferenceNo,
        quotation_id: nextQuotationId,
        revision: nextRevision,
        revision_date: nextRevisionDate,
        products: form.products.map((p) => ({
          ...p,
          quantity: Number(p.quantity) || 0,
          unit_price: Number(p.unit_price) || 0,
          amount: Number(p.amount) || 0,
          gst_applicable: p.gst_applicable !== false,
        })),
        discount: Number(form.discount) || 0,
        gst_percent: gstPercentVal,
        ...totals,
        terms_and_conditions: form.terms_and_conditions.filter((t) => t.trim()),
        quotation_attachments: form.quotation_attachments,
        drawing_attachments: form.drawing_attachments,
        sld_document: form.sld_document,
        other_documents: form.other_documents,
      };

      const url =
        isUpdatingExisting && editingQuotation?.id
          ? `/api/quotations?id=${encodeURIComponent(editingQuotation.id)}`
          : '/api/quotations';

      const res = await fetch(url, {
        method: isUpdatingExisting ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch (err) {
          console.error('Failed to clear draft:', err);
        }

        // After a revision, open the chain so the new revision is visible
        if (isRevisionMode && editingQuotation) {
          const refKey = normalizeRefKey(editingQuotation.reference_no);
          setExpandedKeys((prev) => {
            const next = { ...prev };
            quotations
              .filter((q) => normalizeRefKey(q.reference_no) === refKey)
              .forEach((q) => {
                next[getQuotationKey(q)] = true;
              });
            return next;
          });
        }

        showToast(
          isRevisionMode
            ? `New revised quotation created (${lockedReferenceNo} - ${formatRevisionShort(
                nextRevision
              )})!`
            : isUpdatingExisting
            ? 'Quotation updated successfully!'
            : 'Quotation created successfully!',
          'success'
        );
        setForm(initialForm);
        setActiveStep(0);
        setDiscountDisplay('');
        setGstPercentDisplay('18');
        setProductDisplays({});
        setEditingQuotation(null);
        setIsRevisionMode(false);
        setShowForm(false);
        fetchQuotations(false);
      } else {
        showToast(
          data.error ||
            (isRevisionMode
              ? 'Failed to create revised quotation'
              : isUpdatingExisting
              ? 'Failed to update quotation'
              : 'Failed to create quotation'),
          'error'
        );
      }
    } catch (err) {
      showToast('Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ====================== SEARCH & FILTER ======================
  const salesPersonOptions = useMemo(() => {
    const names = new Set<string>();
    quotations.forEach((q) => {
      if (q.sales_person && q.sales_person.trim()) {
        names.add(q.sales_person.trim());
      }
    });
    return Array.from(names).sort();
  }, [quotations]);

  // Group quotations by Reference No: [R0, R1, R2, ...]
  const quotationFamilies = useMemo(() => {
    const map = new Map<string, Quotation[]>();
    quotations.forEach((q) => {
      const famKey =
        normalizeRefKey(q.reference_no) || `__single_${getQuotationKey(q)}`;
      if (!map.has(famKey)) map.set(famKey, []);
      map.get(famKey)!.push(q);
    });

    const families = Array.from(map.values()).map((fam) =>
      fam
        .slice()
        .sort(
          (a, b) =>
            getRevisionNumber(a.revision) - getRevisionNumber(b.revision) ||
            (a.created_at || '').localeCompare(b.created_at || '')
        )
    );

    // Newest R0 first
    families.sort((a, b) =>
      (b[0].created_at || '').localeCompare(a[0].created_at || '')
    );

    return families;
  }, [quotations]);

  const filteredFamilies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = (item: Quotation) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesSales =
        !salesPersonFilter ||
        (item.sales_person || '').toLowerCase() ===
          salesPersonFilter.toLowerCase();
      const matchesDate =
        !dateFilter || (item.date || '').slice(0, 10) === dateFilter;
      const matchesQuery =
        !q ||
        (item.reference_no || '').toLowerCase().includes(q) ||
        (item.client || '').toLowerCase().includes(q) ||
        (item.company || '').toLowerCase().includes(q) ||
        (item.project_name || '').toLowerCase().includes(q);
      return matchesStatus && matchesSales && matchesDate && matchesQuery;
    };
    return quotationFamilies.filter((fam) => fam.some(matches));
  }, [
    quotationFamilies,
    searchQuery,
    statusFilter,
    salesPersonFilter,
    dateFilter,
  ]);

  // Flat list of every quotation inside the filtered families (used for select / export)
  const filteredQuotations = useMemo(
    () => filteredFamilies.flat(),
    [filteredFamilies]
  );

  const activeFilterCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (salesPersonFilter ? 1 : 0) +
    (dateFilter ? 1 : 0);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setSalesPersonFilter('');
    setDateFilter('');
    setFilterOpen(false);
  };

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ====================== COLUMNS & SELECTION ======================
  const visibleColumns = useMemo(
    () => columns.filter((col) => col.visible),
    [columns]
  );

  const toggleColumnVisibility = (key: TableColumnKey) => {
    setColumns((prev) => {
      const visibleCount = prev.filter((c) => c.visible).length;
      return prev.map((col) => {
        if (col.key !== key) return col;
        if (col.visible && visibleCount === 1) return col;
        return { ...col, visible: !col.visible };
      });
    });
  };

  const moveColumn = (index: number, direction: 'up' | 'down') => {
    setColumns((prev) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const handleToggleSelectionMode = () => {
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    setSelectionMode((prev) => {
      if (prev) setSelectedKeys([]);
      return !prev;
    });
  };

  const allFilteredSelected =
    filteredQuotations.length > 0 &&
    filteredQuotations.every((q) => selectedKeys.includes(getQuotationKey(q)));

  const handleToggleSelectAll = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredQuotations.map(getQuotationKey));
      setSelectedKeys((prev) => prev.filter((k) => !filteredSet.has(k)));
    } else {
      const merged = new Set([
        ...selectedKeys,
        ...filteredQuotations.map(getQuotationKey),
      ]);
      setSelectedKeys(Array.from(merged));
    }
  };

  const handleToggleSelectRow = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleDeleteQuotation = async (item: Quotation) => {
    const key = getQuotationKey(item);
    if (!key) return;

    setDeletingId(key);
    try {
      const queryParam = item.id
        ? `id=${encodeURIComponent(item.id)}`
        : `quotation_id=${encodeURIComponent(item.quotation_id || '')}`;

      const res = await fetch(`/api/quotations?${queryParam}`, {
        method: 'DELETE',
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (!res.ok || data.success === false) {
          showToast(data.error || 'Failed to delete quotation', 'error');
          return;
        }
      } else if (!res.ok) {
        showToast('Failed to delete quotation', 'error');
        return;
      }

      setQuotations((prev) => prev.filter((q) => getQuotationKey(q) !== key));
      setSelectedKeys((prev) => prev.filter((k) => k !== key));
      showToast('Quotation deleted successfully!', 'success');
    } catch (err) {
      console.error('Delete error:', err);
      showToast('Something went wrong while deleting', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleBulkDeleteSelected = async () => {
    if (selectedKeys.length === 0) return;
    const targets = quotations.filter((q) =>
      selectedKeys.includes(getQuotationKey(q))
    );
    if (targets.length === 0) return;

    setBulkDeleting(true);
    const deletedKeys: string[] = [];
    let failedCount = 0;

    try {
      for (const item of targets) {
        const key = getQuotationKey(item);
        const queryParam = item.id
          ? `id=${encodeURIComponent(item.id)}`
          : `quotation_id=${encodeURIComponent(item.quotation_id || '')}`;

        const res = await fetch(`/api/quotations?${queryParam}`, {
          method: 'DELETE',
        });

        let ok = res.ok;
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (!res.ok || data.success === false) ok = false;
        }

        if (ok) {
          deletedKeys.push(key);
        } else {
          failedCount += 1;
        }
      }

      if (deletedKeys.length > 0) {
        const deletedSet = new Set(deletedKeys);
        setQuotations((prev) =>
          prev.filter((q) => !deletedSet.has(getQuotationKey(q)))
        );
        setSelectedKeys((prev) => prev.filter((k) => !deletedSet.has(k)));
      }

      if (failedCount === 0) {
        showToast(
          `${deletedKeys.length} Quotation(s) deleted successfully!`,
          'success'
        );
      } else {
        showToast(
          `Deleted ${deletedKeys.length}, failed ${failedCount}`,
          'error'
        );
      }
    } catch (err) {
      console.error('Bulk delete error:', err);
      showToast(
        'Something went wrong while deleting selected quotations',
        'error'
      );
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleExportCsv = () => {
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    const sourceRows =
      selectionMode && selectedKeys.length > 0
        ? filteredQuotations.filter((q) =>
            selectedKeys.includes(getQuotationKey(q))
          )
        : filteredQuotations;

    const headers = [
      'S.No',
      'Reference No',
      'Revision',
      'Client',
      'Company',
      'Date',
      'Status',
      'Total',
    ];
    const rows = sourceRows.map((q, idx) => [
      String(idx + 1),
      q.reference_no || '',
      formatRevisionShort(q.revision),
      q.client || '',
      q.company || '',
      q.date ? q.date.slice(0, 10) : '',
      q.status || '',
      String(q.total_price ?? ''),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'quotations.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Quotations exported to CSV', 'success');
  };

  const openQuotationFormForItem = (item: Quotation, revision: boolean) => {
    const editGstPercent =
      item.gst_percent !== undefined && item.gst_percent !== ''
        ? item.gst_percent
        : 18;
    const editProducts =
      Array.isArray(item.products) && item.products.length > 0
        ? item.products.map((p) => ({
            ...p,
            gst_applicable: p.gst_applicable !== false,
          }))
        : [emptyProduct()];
    const recomputed = calculateTotals(
      editProducts,
      item.discount ?? '',
      editGstPercent
    );

    const preservedReferenceNo = item.reference_no || '';

    setEditingQuotation(item);
    setIsRevisionMode(revision);
    setForm({
      ...initialForm,
      ...item,
      ...normalizeQuotationDocuments(item),
      id: revision ? undefined : item.id,
      quotation_id: revision ? undefined : item.quotation_id,
      reference_no: preservedReferenceNo,
      gst_percent: editGstPercent,
      date: item.date ? item.date.slice(0, 10) : initialForm.date,
      products: editProducts,
      ...recomputed,
      terms_and_conditions:
        Array.isArray(item.terms_and_conditions) &&
        item.terms_and_conditions.length > 0
          ? item.terms_and_conditions
          : [''],
    });
    setActiveStep(0);
    setDiscountDisplay(
      item.discount !== '' && item.discount !== undefined
        ? formatCommas(item.discount)
        : ''
    );
    setGstPercentDisplay(String(editGstPercent));
    setProductDisplays({});
    setToast(null);
    setShowForm(true);
    setMoreMenuOpen(false);
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    setFilterOpen(false);
  };

  const handleEditQuotation = (item: Quotation) => {
    openQuotationFormForItem(item, false);
  };

  const handleRevisionQuotation = (item: Quotation) => {
    openQuotationFormForItem(item, true);
  };

  const renderQuotationDocument = (item: Quotation, autoPrint: boolean) => {
    const docWindow = window.open('', '_blank');
    if (!docWindow) {
      showToast('Please allow pop-ups to open the quotation view', 'error');
      return;
    }

    const logoUrl = `${window.location.origin}/logo.png`;
    const productsRowsHtml =
      Array.isArray(item.products) && item.products.length > 0
        ? item.products
            .map(
              (p, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(p.description || '-')}</td>
                <td>${escapeHtml(p.quantity ?? '-')}</td>
                <td>${escapeHtml(p.unit || '-')}</td>
                <td class="text-right">${escapeHtml(
                  formatCommas(Number(p.unit_price || 0), 2)
                )}</td>
                <td class="text-right">${escapeHtml(
                  formatCommas(Number(p.amount || 0), 2)
                )}</td>
              </tr>
            `
            )
            .join('')
        : '';

    const termsHtml =
      Array.isArray(item.terms_and_conditions) &&
      item.terms_and_conditions.filter((t) => t.trim()).length > 0
        ? `
        <div class="section">
          <h3>Terms &amp; Conditions</h3>
          <ol class="terms-list">
            ${item.terms_and_conditions
              .filter((t) => t.trim())
              .map((t) => `<li>${escapeHtml(t)}</li>`)
              .join('')}
          </ol>
        </div>
      `
        : '';

    const allDocs: Array<{ label: string; doc: UploadedDocument }> = [
      ...(Array.isArray(item.quotation_attachments)
        ? item.quotation_attachments.map((d) => ({ label: 'Quotation', doc: d }))
        : []),
      ...(Array.isArray(item.drawing_attachments)
        ? item.drawing_attachments.map((d) => ({ label: 'Drawing', doc: d }))
        : []),
      ...(item.sld_document ? [{ label: 'SLD', doc: item.sld_document }] : []),
      ...(Array.isArray(item.other_documents)
        ? item.other_documents.map((d) => ({ label: 'Client Doc', doc: d }))
        : []),
    ];

    const docsHtml =
      allDocs.length > 0
        ? `
        <div class="section">
          <h3>Attached Documents</h3>
          <ul class="terms-list">
            ${allDocs
              .map(
                ({ label, doc }) =>
                  `<li><strong>${escapeHtml(label)}:</strong> <a href="${escapeHtml(
                    doc.url
                  )}" target="_blank" rel="noreferrer">${escapeHtml(
                    doc.name
                  )}</a></li>`
              )
              .join('')}
          </ul>
        </div>
      `
        : '';

    const notesHtml = item.notes
      ? `
        <div class="section">
          <h3>Notes</h3>
          <p class="notes-box">${escapeHtml(item.notes)}</p>
        </div>
      `
      : '';

    const gstLabelPercent =
      item.gst_percent !== undefined && item.gst_percent !== ''
        ? Number(item.gst_percent)
        : 18;

    const revisionLabel = formatRevisionShort(item.revision);

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Quotation - ${escapeHtml(item.reference_no || '')} (${escapeHtml(revisionLabel)})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; font-family: 'DM Sans', sans-serif; }
    html, body { margin: 0; padding: 0; min-height: 100%; color: #000; background: #fff; font-size: 13px; line-height: 1.4; }
    body { padding: 24px; }
    .toolbar { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #d1d5db; }
    .btn { padding: 6px 14px; font-size: 13px; font-weight: 500; border: 1px solid #000; border-radius: 6px; cursor: pointer; background: #fff; color: #000; }
    .btn-primary { background: #000; color: #fff; }
    .container { max-width: 800px; min-height: calc(100vh - 48px); margin: 0 auto; display: flex; flex-direction: column; }
    .content { flex: 1 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 16px; }
    .header-left img { max-height: 54px; width: auto; object-fit: contain; display: block; }
    .header-right { text-align: right; }
    .header-right h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.4px; }
    .header-right .qt-num { margin: 4px 0 0 0; font-size: 13px; font-weight: 600; color: #374151; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px; row-gap: 8px; font-size: 13px; }
    .field { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; }
    .full-span { grid-column: span 2; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; }
    .label { color: #4b5563; font-weight: 500; }
    .value { font-weight: 600; text-align: right; }
    .full-span .value { text-align: left; display: block; }
    .section { margin-top: 20px; }
    .section h3 { margin: 0 0 8px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; border: 1px solid #9ca3af; }
    th, td { padding: 6px 8px; border: 1px solid #9ca3af; text-align: left; }
    th { background-color: #f3f4f6; font-weight: 700; }
    .text-right { text-align: right; }
    .summary-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
    .summary-box { width: 280px; font-size: 13px; }
    .summary-row { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 6px; }
    .summary-total { display: flex; justify-content: space-between; gap: 16px; border-top: 1px solid #000; padding-top: 6px; font-weight: 700; font-size: 14px; }
    .terms-list { margin: 0; padding-left: 18px; }
    .terms-list li { margin-bottom: 4px; }
    .notes-box { margin: 0; padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 6px; background: #f9fafb; }
    .footer { margin-top: auto; padding-top: 24px; border-top: 1px solid #9ca3af; display: flex; justify-content: space-between; font-size: 12px; color: #374151; }
    @page { margin: 12mm; }
    @media print { body { padding: 0; } .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="content">
      ${
        autoPrint
          ? `<div class="toolbar no-print">
               <button type="button" class="btn" onclick="window.close()">Close</button>
               <button type="button" class="btn btn-primary" onclick="window.print()">Print</button>
             </div>`
          : ''
      }
      <div class="header">
        <div class="header-left"><img src="${escapeHtml(logoUrl)}" alt="Logo" /></div>
        <div class="header-right">
          <h1>QUOTATION</h1>
          <p class="qt-num">${escapeHtml(item.reference_no || '')} (${escapeHtml(revisionLabel)})</p>
        </div>
      </div>
      <div class="grid">
        <div class="field"><span class="label">Reference No</span><span class="value">${escapeHtml(item.reference_no || '-')}</span></div>
        <div class="field"><span class="label">Date</span><span class="value">${escapeHtml(formatDateDayMonthYear(item.date) || '-')}</span></div>
        <div class="field"><span class="label">Client</span><span class="value">${escapeHtml(item.client || '-')}</span></div>
        <div class="field"><span class="label">Company</span><span class="value">${escapeHtml(item.company || '-')}</span></div>
        <div class="field"><span class="label">Email</span><span class="value">${escapeHtml(item.customer_email || '-')}</span></div>
        <div class="field"><span class="label">Phone</span><span class="value">${escapeHtml(item.customer_phone || '-')}</span></div>
        <div class="field"><span class="label">Sales Person</span><span class="value">${escapeHtml(item.sales_person || '-')}</span></div>
        <div class="field"><span class="label">Prepared By</span><span class="value">${escapeHtml(item.prepared_by || '-')}</span></div>
        <div class="field"><span class="label">Project Name</span><span class="value">${escapeHtml(item.project_name || '-')}</span></div>
        <div class="field"><span class="label">Status</span><span class="value">${escapeHtml(item.status || '-')}</span></div>
        <div class="full-span"><span class="label">Subject</span><span class="value">${escapeHtml(item.subject || '-')}</span></div>
        <div class="full-span"><span class="label">Address</span><span class="value">${escapeHtml(item.address || '-')}</span></div>
      </div>
      ${
        productsRowsHtml
          ? `<div class="section"><h3>Items</h3><table><thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Unit</th><th class="text-right">Unit Price</th><th class="text-right">Amount</th></tr></thead><tbody>${productsRowsHtml}</tbody></table></div>`
          : ''
      }
      <div class="summary-wrap">
        <div class="summary-box">
          <div class="summary-row"><span class="label">Subtotal</span><span class="value">${escapeHtml(formatCommas(Number(item.subtotal || 0), 2))}</span></div>
          <div class="summary-row"><span class="label">Discount</span><span class="value">${escapeHtml(formatCommas(Number(item.discount || 0), 2))}</span></div>
          <div class="summary-row"><span class="label">GST (${escapeHtml(gstLabelPercent)}%)</span><span class="value">${escapeHtml(formatCommas(Number(item.gst || 0), 2))}</span></div>
          <div class="summary-total"><span>Total Price</span><span>${escapeHtml(formatCommas(Number(item.total_price || 0), 2))}</span></div>
        </div>
      </div>
      ${termsHtml}
      ${docsHtml}
      ${notesHtml}
    </div>
    <div class="footer">
      <span>Printed on ${escapeHtml(formatDateDayMonthYear(new Date().toISOString().slice(0, 10)))}</span>
      <span>Authorized Signature: ____________________</span>
    </div>
  </div>
  ${autoPrint ? `<script>window.onload = function () { window.focus(); window.print(); };</script>` : ''}
</body>
</html>`;

    docWindow.document.open();
    docWindow.document.write(htmlContent);
    docWindow.document.close();
  };

  // ====================== TABLE CELLS ======================
  const renderHeaderCell = (col: TableColumnConfig) => {
    switch (col.key) {
      case 'sno':
        return (
          <th key={col.key} className="px-2.5 py-3 w-14 text-center">
            {col.label}
          </th>
        );
      case 'total_price':
        return (
          <th key={col.key} className="px-2.5 py-3 text-right">
            {col.label}
          </th>
        );
      case 'actions':
        return (
          <th key={col.key} className="px-2.5 py-3 text-center">
            {col.label}
          </th>
        );
      default:
        return (
          <th key={col.key} className="px-2.5 py-3">
            {col.label}
          </th>
        );
    }
  };

  const renderBodyCell = (
    col: TableColumnConfig,
    item: Quotation,
    snoLabel: string,
    depth: number,
    isDeleting: boolean,
    canRevise: boolean
  ) => {
    switch (col.key) {
      case 'sno':
        return (
          <td
            key={col.key}
            className="px-2.5 py-3 text-center font-medium text-gray-600"
          >
            {snoLabel}
          </td>
        );
      case 'reference_no':
        return (
          <td key={col.key} className="px-2.5 py-3">
            <div
              className="inline-flex items-center gap-1.5"
              style={{ paddingLeft: depth * 16 }}
            >
              {depth > 0 && (
                <span className="text-gray-400" aria-hidden="true">
                  └
                </span>
              )}
              <span>{item.reference_no || '-'}</span>
              <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-black border border-gray-300">
                {formatRevisionShort(item.revision)}
              </span>
            </div>
          </td>
        );
      case 'client':
        return (
          <td key={col.key} className="px-2.5 py-3 font-medium">
            {item.client || '-'}
          </td>
        );
      case 'company':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {item.company || '-'}
          </td>
        );
      case 'date':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {item.date ? formatDateDayMonthYear(item.date) : '-'}
          </td>
        );
      case 'status':
        return (
          <td key={col.key} className="px-2.5 py-3">
            <span
              className={`inline-flex px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                item.status === 'Accepted'
                  ? 'bg-black text-white border-black'
                  : item.status === 'Rejected'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : item.status === 'Sent'
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-gray-100 text-black border-gray-300'
              }`}
            >
              {item.status || 'Draft'}
            </span>
          </td>
        );
      case 'total_price':
        return (
          <td
            key={col.key}
            className={`${jetbrainsMono.className} px-2.5 py-3 text-right font-semibold`}
          >
            {item.total_price !== undefined &&
            item.total_price !== null &&
            item.total_price !== ''
              ? formatCommas(Number(item.total_price), 2)
              : '0.00'}
          </td>
        );
      case 'actions':
        return (
          <td key={col.key} className="px-2.5 py-3">
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => renderQuotationDocument(item, false)}
                aria-label="View quotation"
                title="View"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <FiEye className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleEditQuotation(item)}
                aria-label="Edit quotation"
                title="Edit"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <FiEdit className="w-4 h-4" aria-hidden="true" />
              </button>
              {/* Revision icon only on the latest revision of the chain */}
              {canRevise && (
                <button
                  type="button"
                  onClick={() => handleRevisionQuotation(item)}
                  aria-label="Revision quotation"
                  title="Revision"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
                >
                  <FiRepeat className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => renderQuotationDocument(item, true)}
                aria-label="Print quotation"
                title="Print"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <FiPrinter className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={isDeleting || bulkDeleting}
                onClick={() => handleDeleteQuotation(item)}
                aria-label="Delete quotation"
                title="Delete"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isDeleting ? (
                  <span className="inline-block h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <FiTrash2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </td>
        );
    }
  };

  // One table row; depth 0 = R0, 1 = R1, 2 = R2 ...
  const renderQuotationRow = (
    item: Quotation,
    depth: number,
    familyIndex: number,
    nextItem: Quotation | null
  ) => {
    const rowKey = getQuotationKey(item);
    const isDeleting = deletingId === rowKey;
    const isSelected = selectedKeys.includes(rowKey);
    const isExpanded = Boolean(expandedKeys[rowKey]);
    const snoLabel =
      depth === 0
        ? String(familyIndex + 1)
        : `${familyIndex + 1}.${getRevisionNumber(item.revision)}`;

    return (
      <tr
        key={rowKey}
        className={`hover:bg-gray-50 transition ${
          isSelected ? 'bg-gray-50' : depth > 0 ? 'bg-gray-50/60' : ''
        }`}
      >
        {selectionMode && (
          <td className="px-2.5 py-3 text-center">
            <input
              type="checkbox"
              aria-label={`Select quotation ${item.reference_no} ${formatRevisionShort(
                item.revision
              )}`}
              checked={isSelected}
              onChange={() => handleToggleSelectRow(rowKey)}
              className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
            />
          </td>
        )}
        <td className="px-1 py-3 w-10 text-center">
          {nextItem && (
            <button
              type="button"
              onClick={() => toggleExpand(rowKey)}
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? 'Hide' : 'Show'} ${formatRevisionShort(
                nextItem.revision
              )}`}
              title={`${isExpanded ? 'Hide' : 'Show'} ${formatRevisionShort(
                nextItem.revision
              )}`}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
            >
              {isExpanded ? (
                <FiChevronDown className="w-4 h-4" aria-hidden="true" />
              ) : (
                <FiChevronRight className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </td>
        {visibleColumns.map((col) =>
          renderBodyCell(col, item, snoLabel, depth, isDeleting, !nextItem)
        )}
      </tr>
    );
  };

  return (
    <div
className={`${manrope.className} min-h-screen bg-white text-black relative`}    >
      <style jsx global>{`
        @keyframes qtBoldCaretBlink {
          0%,
          49% {
            caret-color: #000000;
            text-shadow: 0 0 0 #000000;
          }
          50%,
          100% {
            caret-color: transparent;
            text-shadow: none;
          }
        }

        @keyframes qtTopProgressSlide {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        @keyframes qtPulseRing {
          0% {
            transform: scale(0.88);
            opacity: 0.55;
          }
          70% {
            transform: scale(1.22);
            opacity: 0;
          }
          100% {
            transform: scale(1.22);
            opacity: 0;
          }
        }

        .qt-top-loader-bar {
          animation: qtTopProgressSlide 1.35s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        .qt-pulse-ring {
          animation: qtPulseRing 1.5s cubic-bezier(0.24, 0, 0.38, 1) infinite;
        }

        input.qt-bold-caret:focus,
        textarea.qt-bold-caret:focus,
        select.qt-bold-caret:focus {
          font-weight: 600;
          animation: qtBoldCaretBlink 1s steps(1, end) infinite;
        }
      `}</style>

      {/* Top Animated Loading Bar */}
      {isGlobalBusy && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200 overflow-hidden pointer-events-none"
        >
          <div className="h-full w-1/2 bg-black qt-top-loader-bar" />
        </div>
      )}

      {/* Full-Page Animated Loading Overlay */}
      {isGlobalBusy && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-40 flex items-center justify-center bg-white/75 backdrop-blur-[2px] transition-opacity"
        >
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-black bg-white px-8 py-6 shadow-2xl">
            <div className="relative flex items-center justify-center w-12 h-12">
              <span className="absolute inset-0 rounded-full border-2 border-black qt-pulse-ring" />
              <span className="w-10 h-10 rounded-full border-[3px] border-gray-200 border-t-black animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-black tracking-wide">
                {busyLabel}
              </p>
              <div className="mt-2 h-1 w-36 rounded-full bg-gray-200 overflow-hidden mx-auto">
                <div className="h-full w-1/2 bg-black qt-top-loader-bar" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-xl transition ${
            toast.type === 'success'
              ? 'bg-black text-white border-black'
              : 'bg-white text-red-700 border-red-300'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className={`ml-1 text-base leading-none hover:opacity-70 transition cursor-pointer ${
              toast.type === 'success' ? 'text-white' : 'text-red-700'
            }`}
          >
            ×
          </button>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-2 py-6 sm:px-3 lg:px-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-black">
              {showForm
                ? isRevisionMode
                  ? `Quotation Revision (${
                      editingQuotation?.reference_no || form.reference_no
                    } - ${formatRevisionShort(
                      getNextRevisionForItem(editingQuotation)
                    )})`
                  : editingQuotation
                  ? 'Edit Quotation'
                  : 'Add Quotation'
                : 'Quotations'}
            </h1>
          </div>

          {showForm ? (
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => router.push('/home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiHome className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiSave className="w-4 h-4" aria-hidden="true" />
                <span>Save Draft</span>
              </button>

              <button
                type="button"
                onClick={handleCancelForm}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiX className="w-4 h-4" aria-hidden="true" />
                <span>Cancel</span>
              </button>

              <div ref={moreMenuRef} className="relative flex items-center">
                <button
                  type="button"
                  aria-label="More actions"
                  aria-expanded={moreMenuOpen}
                  onClick={() => setMoreMenuOpen((prev) => !prev)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer"
                >
                  <HiDotsHorizontal className="w-4 h-4" aria-hidden="true" />
                </button>

                {moreMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-44 rounded-lg border border-black bg-white py-1 shadow-xl z-40">
                    <button
                      type="button"
                      onClick={handleClearDraft}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
                    >
                      Clear Draft
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => router.push('/home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiHome className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                aria-label="Refresh quotations"
                title="Refresh"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiRefreshCw
                  className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <div className="relative w-52 sm:w-64">
                <FiSearch
                  className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-9 pr-7 py-1.5 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition cursor-pointer"
                  >
                    <FiX className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNewQuotation}
                className="inline-flex items-center gap-2 px-4 py-2 text-[15px] font-normal tracking-[-0.01em] leading-none rounded-lg border border-[#d8dce3] bg-white text-[#111315] hover:bg-gray-100 active:bg-gray-200 transition cursor-pointer whitespace-nowrap"
              >
                <FiPlus
                  className="w-[17px] h-[17px] text-[#1f2328] stroke-[1.75]"
                  aria-hidden="true"
                />
                <span>New Quotation</span>
              </button>

              {/* Filter Popover */}
              <div ref={filterRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setFilterOpen((prev) => !prev);
                    setListMenuOpen(false);
                    setColumnManagerOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border transition cursor-pointer whitespace-nowrap ${
                    activeFilterCount > 0
                      ? 'border-black bg-black text-white'
                      : 'border-gray-300 bg-white text-black hover:bg-gray-50'
                  }`}
                >
                  <FiFilter className="w-4 h-4" aria-hidden="true" />
                  <span>Filter</span>
                  {activeFilterCount > 0 && (
                    <span className="inline-flex items-center justify-center w-4 h-4 text-xs font-bold rounded-full bg-white text-black">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {filterOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-black bg-white p-4 shadow-xl z-30 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                        Status
                      </label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Draft">Draft</option>
                        <option value="Sent">Sent</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                        Sales Person
                      </label>
                      <select
                        value={salesPersonFilter}
                        onChange={(e) => setSalesPersonFilter(e.target.value)}
                        className="w-full px-3 py-2 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                      >
                        <option value="">All Sales Persons</option>
                        {salesPersonOptions.map((person) => (
                          <option key={person} value={person}>
                            {person}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1.5">
                        Quotation Date
                      </label>
                      <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="w-full px-3 py-2 text-sm text-black bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="text-gray-600 hover:text-black font-medium cursor-pointer"
                      >
                        Reset Filters
                      </button>
                      <button
                        type="button"
                        onClick={() => setFilterOpen(false)}
                        className="px-3 py-1 bg-black text-white font-semibold rounded-md hover:bg-gray-800 transition cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 3 Dots Menu */}
              <div ref={listMenuRef} className="relative">
                <button
                  type="button"
                  aria-label="Table options"
                  aria-expanded={listMenuOpen}
                  onClick={() => {
                    setListMenuOpen((prev) => {
                      const next = !prev;
                      if (!next) setColumnManagerOpen(false);
                      return next;
                    });
                    setFilterOpen(false);
                  }}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer"
                >
                  <HiDotsHorizontal className="w-4 h-4" aria-hidden="true" />
                </button>

                {listMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-black bg-white py-1.5 shadow-xl z-30">
                    <button
                      type="button"
                      onClick={handleToggleSelectionMode}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer flex items-center justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <FiCheckSquare className="w-4 h-4" aria-hidden="true" />
                        <span>Select Quotations</span>
                      </span>
                      {selectionMode && (
                        <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-black text-white">
                          ON
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setColumnManagerOpen((prev) => !prev)}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer flex items-center justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <FiColumns className="w-4 h-4" aria-hidden="true" />
                        <span>Arrange Columns</span>
                      </span>
                      <span className="text-xs text-gray-500">
                        {columnManagerOpen ? '▴' : '▾'}
                      </span>
                    </button>

                    {columnManagerOpen && (
                      <div className="mx-2 my-1.5 p-2.5 rounded-lg border border-gray-200 bg-gray-50 space-y-1.5 max-h-64 overflow-y-auto">
                        {columns.map((col, idx) => (
                          <div
                            key={col.key}
                            className="flex items-center justify-between gap-2 text-xs py-1 px-1.5 rounded bg-white border border-gray-100"
                          >
                            <label className="flex items-center gap-2 cursor-pointer select-none flex-1 truncate">
                              <input
                                type="checkbox"
                                checked={col.visible}
                                onChange={() => toggleColumnVisibility(col.key)}
                                className="h-3.5 w-3.5 rounded border-gray-300 accent-black cursor-pointer"
                              />
                              <span
                                className={
                                  col.visible
                                    ? 'font-medium text-black truncate'
                                    : 'text-gray-400 line-through truncate'
                                }
                              >
                                {col.label}
                              </span>
                            </label>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveColumn(idx, 'up')}
                                aria-label={`Move ${col.label} up`}
                                className="p-0.5 rounded hover:bg-gray-100 text-black disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <FiChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === columns.length - 1}
                                onClick={() => moveColumn(idx, 'down')}
                                aria-label={`Move ${col.label} down`}
                                className="p-0.5 rounded hover:bg-gray-100 text-black disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <FiChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => setColumns(DEFAULT_COLUMNS)}
                            className="text-[11px] font-semibold text-gray-600 hover:text-black cursor-pointer"
                          >
                            Reset Columns
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="my-1 border-t border-gray-100" />

                    <button
                      type="button"
                      onClick={() => {
                        setListMenuOpen(false);
                        setColumnManagerOpen(false);
                        handleRefresh();
                      }}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
                    >
                      Refresh List
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
                    >
                      {selectionMode && selectedKeys.length > 0
                        ? `Export Selected (${selectedKeys.length}) CSV`
                        : 'Export CSV'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setListMenuOpen(false);
                        setColumnManagerOpen(false);
                        handleResetFilters();
                      }}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-black hover:bg-gray-100 transition cursor-pointer"
                    >
                      Clear Search &amp; Filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ===================== FORM ===================== */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            onKeyDown={handleFormKeyDown}
            className="mb-8 p-4 md:p-6 space-y-8 bg-white overflow-visible"
          >
            {/* 4-Step Progress Bar */}
            <div className="overflow-x-auto overflow-y-visible pt-1 pb-2 px-1">
              <div className="min-w-[540px] flex items-start justify-between">
                {FORM_STEPS.map((step, idx) => {
                  const isCompleted = idx < activeStep;
                  const isCurrent = idx === activeStep;
                  const isLast = idx === FORM_STEPS.length - 1;

                  return (
                    <div
                      key={step.id}
                      className="flex-1 flex flex-col items-center relative"
                    >
                      {!isLast && (
                        <div
                          className={`absolute top-3.5 left-1/2 w-full h-[1.5px] ${
                            idx < activeStep ? 'bg-black' : 'bg-gray-200'
                          }`}
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`relative z-10 flex items-center justify-center rounded-full text-xs font-semibold transition cursor-pointer ${
                          isCompleted
                            ? 'w-7 h-7 bg-black text-white border-[1.5px] border-black'
                            : isCurrent
                            ? 'w-7 h-7 bg-white text-black border-[1.5px] border-black ring-2 ring-black/15'
                            : 'w-7 h-7 bg-white text-black border-[1.5px] border-black'
                        }`}
                        aria-current={isCurrent ? 'step' : undefined}
                      >
                        {isCompleted ? (
                          <span aria-hidden="true">✓</span>
                        ) : (
                          idx + 1
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`mt-1.5 px-1 text-center text-xs leading-tight text-black transition cursor-pointer ${
                          isCurrent ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {step.label}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 1: Basic Information */}
            {activeStep === 0 && (
              <div>
                <h3 className={sectionHeadingClass}>Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
                  <div>
                    <label className={labelClass}>
                      Reference No: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      readOnly={isRevisionMode}
                      disabled={isRevisionMode}
                      placeholder="AZQ-000"
                      maxLength={7}
                      value={
                        isRevisionMode
                          ? editingQuotation?.reference_no || form.reference_no
                          : form.reference_no
                      }
                      onChange={(e) => {
                        if (isRevisionMode) return;
                        setForm({
                          ...form,
                          reference_no: handleReferenceInputChange(
                            e.target.value
                          ),
                        });
                      }}
                      onBlur={(e) => {
                        if (isRevisionMode) return;
                        setForm({
                          ...form,
                          reference_no: formatReferenceNo(e.target.value),
                        });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Date: <RequiredStar />
                    </label>
                    <CustomDateInput
                      required
                      value={form.date}
                      onChange={(val) => setForm({ ...form, date: val })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Status:</label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Sent">Sent</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Expired">Expired</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Sales Person: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Sales Person"
                      value={form.sales_person}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          sales_person: capitalizeWords(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Prepared By: <RequiredStar />
                    </label>
                    <select
                      required
                      value={form.prepared_by}
                      onChange={(e) =>
                        setForm({ ...form, prepared_by: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">Select Prepared By</option>
                      <option value="Mr. Jamil">Mr. Jamil</option>
                      <option value="Mr. Haseeb">Mr. Haseeb</option>
                      <option value="Mr. Jabir">Mr. Jabir</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Client Information */}
            {activeStep === 1 && (
              <div>
                <h3 className={sectionHeadingClass}>Client Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                  <div>
                    <label className={labelClass}>
                      Client Name: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Client Name"
                      value={form.client}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          client: capitalizeWords(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Company: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Company Name"
                      value={form.company}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          company: capitalizeWords(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email:</label>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={form.customer_email}
                      onChange={(e) =>
                        setForm({ ...form, customer_email: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone:</label>
                    <input
                      type="text"
                      placeholder="0300-0000000"
                      value={form.customer_phone}
                      onChange={(e) =>
                        setForm({ ...form, customer_phone: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>Address:</label>
                    <textarea
                      rows={2}
                      placeholder="Enter Client Address"
                      value={form.address}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          address: capitalizeWords(e.target.value),
                        })
                      }
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Project Name: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Project Name"
                      value={form.project_name}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          project_name: capitalizeWords(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Subject: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Subject"
                      value={form.subject}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          subject: capitalizeWords(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Products / Items + Pricing Summary */}
            {activeStep === 2 && (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className={sectionHeadingClass}>Products / Items</h3>
                    <button
                      type="button"
                      onClick={addProduct}
                      aria-label="Add Item"
                      className="inline-flex items-center justify-center p-1 text-black hover:opacity-70 transition cursor-pointer"
                    >
                      <svg
                        className="w-6 h-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {form.products.map((product, index) => {
                      const gstChecked = product.gst_applicable !== false;

                      return (
                        <div
                          key={product.id}
                          className="grid grid-cols-12 gap-4 items-end border-b border-gray-100 pb-4"
                        >
                          <div className="col-span-12 md:col-span-3">
                            <label className={labelClass}>Description:</label>
                            <input
                              type="text"
                              value={product.description}
                              onChange={(e) =>
                                handleProductFieldChange(
                                  index,
                                  'description',
                                  capitalizeWords(e.target.value)
                                )
                              }
                              className={inputClass}
                              placeholder="Enter Item Description"
                            />
                          </div>
                          <div className="col-span-4 md:col-span-2">
                            <label className={labelClass}>Qty:</label>
                            <input
                              type="text"
                              inputMode="decimal"
                              placeholder="Enter Qty"
                              value={
                                productDisplays[product.id]?.quantity ??
                                (product.quantity === ''
                                  ? ''
                                  : String(product.quantity))
                              }
                              onChange={(e) =>
                                handleProductNumberChange(
                                  index,
                                  'quantity',
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            />
                          </div>
                          <div className="col-span-4 md:col-span-1">
                            <label className={labelClass}>Unit:</label>
                            <input
                              type="text"
                              placeholder="Unit"
                              value={product.unit}
                              onChange={(e) =>
                                handleProductFieldChange(
                                  index,
                                  'unit',
                                  capitalizeWords(e.target.value)
                                )
                              }
                              className={inputClass}
                            />
                          </div>
                          <div className="col-span-4 md:col-span-2">
                            <label className={labelClass}>Unit Price:</label>
                            <input
                              type="text"
                              inputMode="decimal"
                              placeholder="Enter Unit Price"
                              value={
                                productDisplays[product.id]?.unit_price ??
                                formatCommas(product.unit_price)
                              }
                              onChange={(e) =>
                                handleProductNumberChange(
                                  index,
                                  'unit_price',
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            />
                          </div>
                          <div className="col-span-4 md:col-span-1 pb-2">
                            <label className="inline-flex items-center gap-1.5 text-sm font-medium text-black cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={gstChecked}
                                onChange={(e) =>
                                  handleProductGstToggle(index, e.target.checked)
                                }
                                className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
                              />
                              <span>GST</span>
                            </label>
                          </div>
                          <div className="col-span-5 md:col-span-2">
                            <label className={labelClass}>Amount:</label>
                            <input
                              type="text"
                              readOnly
                              placeholder="0.00"
                              value={formatCommas(product.amount, 2)}
                              className={`${inputClass} text-black`}
                            />
                          </div>
                          <div className="col-span-3 md:col-span-1 flex justify-end pb-2">
                            <button
                              type="button"
                              onClick={() => removeProduct(index)}
                              aria-label="Remove Item"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Pricing Summary (Bottom Right) */}
                <div className="flex justify-end pt-2">
                  <div className="w-full sm:w-[26rem] bg-gray-50 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-base font-medium text-black shrink-0">
                        Subtotal
                      </label>
                      <input
                        type="text"
                        readOnly
                        placeholder="0.00"
                        value={formatCommas(form.subtotal, 2)}
                        className={`${inputClass} w-48 text-right py-1.5`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <label className="text-base font-medium text-black shrink-0">
                        Discount
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={discountDisplay}
                        onChange={(e) => handleDiscountInput(e.target.value)}
                        className={`${inputClass} w-48 text-right py-1.5`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <label
                          htmlFor="gst-percent-input"
                          className="text-base font-medium text-black"
                        >
                          GST (
                        </label>
                        <input
                          id="gst-percent-input"
                          type="text"
                          inputMode="decimal"
                          disabled={!isAnyProductGstEnabled}
                          placeholder="18"
                          value={gstPercentDisplay}
                          onChange={(e) =>
                            handleGstPercentInput(e.target.value)
                          }
                          aria-label="GST percentage after discount"
                          className={`${inputClass} w-12 text-center py-1`}
                        />
                        <span className="text-base font-medium text-black">
                          %)
                        </span>
                      </div>
                      <input
                        type="text"
                        readOnly
                        disabled={!isAnyProductGstEnabled}
                        placeholder="0.00"
                        value={formatCommas(
                          isAnyProductGstEnabled ? form.gst : 0,
                          2
                        )}
                        className={`${inputClass} w-48 text-right py-1.5`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1 border-t border-gray-200">
                      <label className="text-base font-bold text-black shrink-0">
                        Total Price
                      </label>
                      <input
                        type="text"
                        readOnly
                        placeholder="0.00"
                        value={formatCommas(form.total_price, 2)}
                        className={`${inputClass} w-48 text-right py-1.5 font-bold`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Terms & Conditions + Documents + Notes */}
            {activeStep === 3 && (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className={sectionHeadingClass}>
                      Terms &amp; Conditions
                    </h3>
                    <button
                      type="button"
                      onClick={addTerm}
                      aria-label="Add Term"
                      className="inline-flex items-center justify-center p-1 text-black hover:opacity-70 transition cursor-pointer"
                    >
                      <svg
                        className="w-6 h-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {form.terms_and_conditions.map((term, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <span
                          className={`${jetbrainsMono.className} text-sm font-bold text-gray-500 w-6`}
                        >
                          {index + 1}.
                        </span>
                        <input
                          type="text"
                          value={term}
                          onChange={(e) =>
                            handleTermChange(
                              index,
                              capitalizeWords(e.target.value)
                            )
                          }
                          placeholder={`Term ${index + 1}`}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeTerm(index)}
                          aria-label="Remove term"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer shrink-0"
                        >
                          <FiX className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quotation Documents & Client Documents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Quotation Documents */}
                  <div className="space-y-3 border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold uppercase tracking-wide text-black">
                        Quotation Documents
                      </h4>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-black bg-white text-black hover:bg-gray-100 transition cursor-pointer">
                        <span>
                          {uploadingDocKey === 'quotation_attachments'
                            ? 'Uploading...'
                            : 'Upload Files'}
                        </span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                          disabled={uploadingDocKey !== null}
                          onChange={(e) => {
                            handleMultiDocUpload(
                              'quotation_attachments',
                              e.target.files
                            );
                            e.target.value = '';
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {form.quotation_attachments.length > 0 ? (
                      <div className="space-y-2">
                        {form.quotation_attachments.map((doc, idx) =>
                          renderDocRow(
                            doc,
                            () =>
                              handleRemoveMultiDoc(
                                'quotation_attachments',
                                idx
                              ),
                            `${doc.url}-${idx}`
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">
                        No quotation files attached.
                      </p>
                    )}
                  </div>

                  {/* Client Documents */}
                  <div className="space-y-4 border border-gray-200 rounded-xl p-4">
                    <h4 className="text-sm font-bold uppercase tracking-wide text-black">
                      Client Documents
                    </h4>

                    {/* Client Drawings */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-black">
                          Client Drawings
                        </span>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer">
                          <span>
                            {uploadingDocKey === 'drawing_attachments'
                              ? 'Uploading...'
                              : 'Upload'}
                          </span>
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg"
                            disabled={uploadingDocKey !== null}
                            onChange={(e) => {
                              handleMultiDocUpload(
                                'drawing_attachments',
                                e.target.files
                              );
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {form.drawing_attachments.map((doc, idx) =>
                        renderDocRow(
                          doc,
                          () =>
                            handleRemoveMultiDoc('drawing_attachments', idx),
                          `${doc.url}-${idx}`
                        )
                      )}
                    </div>

                    {/* SLD Document */}
                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-black">
                          SLD Document
                        </span>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer">
                          <span>
                            {uploadingDocKey === 'sld_document'
                              ? 'Uploading...'
                              : 'Upload SLD'}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg"
                            disabled={uploadingDocKey !== null}
                            onChange={(e) => {
                              handleSldDocUpload(e.target.files);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {form.sld_document &&
                        renderDocRow(
                          form.sld_document,
                          () =>
                            setForm((prev) => ({
                              ...prev,
                              sld_document: null,
                            })),
                          form.sld_document.url
                        )}
                    </div>

                    {/* Other Client Documents */}
                    <div className="space-y-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-black">
                          Other Client Documents
                        </span>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer">
                          <span>
                            {uploadingDocKey === 'other_documents'
                              ? 'Uploading...'
                              : 'Upload'}
                          </span>
                          <input
                            type="file"
                            multiple
                            disabled={uploadingDocKey !== null}
                            onChange={(e) => {
                              handleMultiDocUpload(
                                'other_documents',
                                e.target.files
                              );
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {form.other_documents.map((doc, idx) =>
                        renderDocRow(
                          doc,
                          () => handleRemoveMultiDoc('other_documents', idx),
                          `${doc.url}-${idx}`
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Notes:</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        notes: capitalizeWords(e.target.value),
                      })
                    }
                    className={`${inputClass} resize-none`}
                    placeholder="Any additional notes..."
                  />
                </div>
              </div>
            )}

            {/* Step Navigation Buttons */}
            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={activeStep === 0 || loading}
                className="bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
              >
                &lt; Previous
              </button>

              {activeStep < FORM_STEPS.length - 1 ? (
                <button
                  key="next-step-btn"
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNextStep();
                  }}
                  disabled={loading}
                  className="bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                >
                  Next &gt;
                </button>
              ) : (
                <button
                  key="submit-quotation-btn"
                  type="submit"
                  disabled={loading || uploadingDocKey !== null}
                  className="inline-flex items-center gap-2 bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <span className="inline-block h-5 w-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {isRevisionMode
                        ? 'Create Revised Quotation >'
                        : editingQuotation
                        ? 'Update Quotation >'
                        : 'Create Quotation >'}
                    </span>
                  )}
                </button>
              )}
            </div>
          </form>
        )}

        {/* ===================== QUOTATIONS TABLE ===================== */}
        {!showForm && (
          <>
            {selectionMode && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black bg-gray-50 px-4 py-2.5 text-sm">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-black">
                    {selectedKeys.length} selected
                  </span>
                  {filteredQuotations.length > 0 && (
                    <button
                      type="button"
                      onClick={handleToggleSelectAll}
                      className="text-xs font-semibold underline text-black hover:opacity-70 cursor-pointer"
                    >
                      {allFilteredSelected ? 'Deselect All' : 'Select All'}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedKeys.length === 0 || bulkDeleting}
                    onClick={handleBulkDeleteSelected}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {bulkDeleting ? 'Deleting...' : 'Delete Selected'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSelectionMode}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-100 transition cursor-pointer"
                  >
                    <FiX className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Done</span>
                  </button>
                </div>
              </div>
            )}

            {filteredFamilies.length > 0 ? (
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                  <thead className="bg-gray-50 text-black font-semibold">
                    <tr>
                      {selectionMode && (
                        <th className="px-2.5 py-3 w-10 text-center">
                          <input
                            type="checkbox"
                            aria-label="Select all quotations"
                            checked={allFilteredSelected}
                            onChange={handleToggleSelectAll}
                            className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
                          />
                        </th>
                      )}
                      <th className="px-1 py-3 w-10" aria-label="Revisions" />
                      {visibleColumns.map((col) => renderHeaderCell(col))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white text-black">
                    {filteredFamilies.map((family, familyIndex) => {
                      // R0 always shows. R1 shows only when R0 is expanded,
                      // R2 only when R1 is expanded, and so on.
                      const rows: React.ReactNode[] = [];
                      for (let i = 0; i < family.length; i++) {
                        if (
                          i > 0 &&
                          !expandedKeys[getQuotationKey(family[i - 1])]
                        ) {
                          break;
                        }
                        rows.push(
                          renderQuotationRow(
                            family[i],
                            i,
                            familyIndex,
                            family[i + 1] || null
                          )
                        );
                      }
                      return (
                        <Fragment
                          key={`family-${getQuotationKey(family[0])}`}
                        >
                          {rows}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-2">
                  <Image
                    src="/no-image.png"
                    alt="No quotations"
                    fill
                    sizes="256px"
                    className="object-contain"
                    priority
                  />
                </div>
                <p className="text-lg font-semibold text-black text-center">
                  No quotations found
                </p>
                <p className="text-sm text-gray-500 text-center mt-1">
                  Click &quot;+ New Quotation&quot; to create one.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}