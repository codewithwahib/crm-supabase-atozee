'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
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
} from 'react-icons/fi';
import { HiDotsHorizontal } from 'react-icons/hi';
import { uploadFiles } from '@/lib/upload';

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
  variable: '--font-dm-sans',
});

// ====================== STYLES ======================
const labelClass = 'block text-base font-medium text-black mb-1.5';
const inputClass = `${jetbrainsMono.className} wo-bold-caret w-full bg-transparent border-0 border-b border-gray-300 px-0 py-3 text-base text-black caret-black placeholder-gray-400 focus:outline-none focus:border-black focus:ring-0 transition disabled:opacity-40 disabled:cursor-not-allowed`;
const stepHeadingClass =
  'text-xl font-bold text-black mb-6 uppercase tracking-wide';

const RequiredStar = () => <span className="text-red-600">*</span>;

const JOB_REF_REGEX = /^[A-Z]{3}-\d{3}$/;
const MOBILE_REGEX = /^\d{4}-\d{7}$|^\d{11}$/;
const DRAFT_STORAGE_KEY = 'work_order_form_draft_v1';

const toTitleCaseLive = (raw: string): string => {
  return raw.replace(/(^|\s+)([a-zA-Z])/g, (_, prefix: string, letter: string) => {
    return `${prefix}${letter.toUpperCase()}`;
  });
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
  const parts = iso.split('-').map(Number);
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
  placeholder = '10 December 2026',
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
          className="absolute right-0 py-2 text-black hover:opacity-70 transition"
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
          {/* Month & Year Header */}
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-black hover:bg-black hover:text-white transition text-sm font-semibold"
              aria-label="Previous month"
            >
              ‹
            </button>
            <div className={`${jetbrainsMono.className} text-sm font-bold text-black`}>
              {MONTHS[viewMonth]} {viewYear}
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-black hover:bg-black hover:text-white transition text-sm font-semibold"
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          {/* Weekday Headers */}
          <div
            className={`${jetbrainsMono.className} grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-500 mb-1.5`}
          >
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div
            className={`${jetbrainsMono.className} grid grid-cols-7 gap-1 text-center text-xs`}
          >
            {cells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }
              const isSelected = value === cell.iso;
              const isToday = todayIso === cell.iso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso!);
                    setOpen(false);
                  }}
                  className={`h-8 rounded-lg font-medium transition flex items-center justify-center ${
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

          {/* Footer Actions */}
          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100 text-xs">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className="text-gray-500 hover:text-black font-medium"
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
              className="text-black font-bold hover:underline"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const formatMobileInput = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length > 4) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return digits;
};

const formatJobReferenceInput = (raw: string): string => {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const letters = cleaned.replace(/[^A-Z]/g, '').slice(0, 3);
  const digits = cleaned.replace(/[^0-9]/g, '').slice(0, 3);

  if (!digits && raw.endsWith('-') && letters.length === 3) {
    return `${letters}-`;
  }
  if (digits.length > 0) {
    return `${letters}-${digits}`;
  }
  return letters;
};

const STEPS = [
  'Basic Information',
  'Client Information',
  'Purchase Order Details',
  'Products / Items',
  'Terms & Delivery',
  'Scanned Documents',
  'Additional Details',
] as const;

// ====================== TYPES ======================
interface Product {
  id: string;
  description: string;
  quantity: number | '';
  unit: string;
  unit_price: number | '';
  amount: number | '';
}

interface DocumentFile {
  name: string;
  url: string;
  size: number;
  type: string;
}

interface WorkOrder {
  id?: string;
  work_order_number: string;
  client_name: string;
  job_reference: string;
  date: string;
  delivery_date: string;
  products: Product[];
  current_status: string;
  customer_name: string;
  sales_person: string;
  mobile_no: string;
  phone_no: string;
  email: string;
  po_number: string;
  po_date: string;
  po_value: number | '';
  sales_delivery_date: string;
  shop_drawing_approval: boolean;
  shop_drawing_approval_date: string;
  expected_completion_date: string;
  special_instructions: string;
  payment_type: string;
  payment_type_other: string;
  prices_include_gst: boolean;
  gst_percentage: number | '';
  delivery_method: string;
  delivery_method_other: string;
  warranty_period: string;
  authorized_by: string;
  subtotal: number | '';
  total_gst: number | '';
  grand_total: number | '';
  ship_to: string;
  payment_terms: string;
  delivery_terms: string;
  customer_po_copy: DocumentFile[];
  approved_shop_drawing: DocumentFile[];
  technical_specifications: DocumentFile[];
  quotation_with_final_price: DocumentFile[];
  component_list: DocumentFile[];
  created_at?: string;
}

interface ToastState {
  id: number;
  text: string;
  type: 'success' | 'error';
}

type TableColumnKey =
  | 'sno'
  | 'work_order_number'
  | 'client_name'
  | 'po_number'
  | 'job_reference'
  | 'date'
  | 'delivery_date'
  | 'sales_person'
  | 'grand_total'
  | 'actions';

interface TableColumnConfig {
  key: TableColumnKey;
  label: string;
  visible: boolean;
}

const DEFAULT_COLUMNS: TableColumnConfig[] = [
  { key: 'sno', label: 'S.No', visible: true },
  { key: 'work_order_number', label: 'Work Order No', visible: true },
  { key: 'client_name', label: 'Client Name', visible: true },
  { key: 'po_number', label: 'PO Number', visible: true },
  { key: 'job_reference', label: 'Job Ref No', visible: true },
  { key: 'date', label: 'Date', visible: true },
  { key: 'delivery_date', label: 'Delivery Date', visible: true },
  { key: 'sales_person', label: 'Sales Person', visible: true },
  { key: 'grand_total', label: 'Grand Total', visible: true },
  { key: 'actions', label: 'Actions', visible: true },
];

const emptyProduct = (): Product => ({
  id: crypto.randomUUID(),
  description: '',
  quantity: '',
  unit: 'Nos',
  unit_price: '',
  amount: '',
});

const initialForm: WorkOrder = {
  work_order_number: '',
  client_name: '',
  job_reference: '',
  date: new Date().toISOString().slice(0, 10),
  delivery_date: '',
  products: [emptyProduct()],
  current_status: 'mechanical',
  customer_name: '',
  sales_person: '',
  mobile_no: '',
  phone_no: '',
  email: '',
  po_number: '',
  po_date: new Date().toISOString().slice(0, 10),
  po_value: '',
  sales_delivery_date: '',
  shop_drawing_approval: false,
  shop_drawing_approval_date: '',
  expected_completion_date: '',
  special_instructions: '',
  payment_type: 'beforeDelivery',
  payment_type_other: '',
  prices_include_gst: false,
  gst_percentage: 18,
  delivery_method: 'company',
  delivery_method_other: '',
  warranty_period: '1year',
  authorized_by: '',
  subtotal: '',
  total_gst: '',
  grand_total: '',
  ship_to: '',
  payment_terms: '',
  delivery_terms: '',
  customer_po_copy: [],
  approved_shop_drawing: [],
  technical_specifications: [],
  quotation_with_final_price: [],
  component_list: [],
};

const normalizeUploadedDocs = (
  rawResult: unknown,
  fallbackFiles: FileList | File[]
): DocumentFile[] => {
  const fileArray = Array.from(fallbackFiles);
  const sourceList: unknown[] = Array.isArray(rawResult)
    ? rawResult
    : rawResult && typeof rawResult === 'object'
    ? Array.isArray((rawResult as { data?: unknown[] }).data)
      ? (rawResult as { data: unknown[] }).data
      : Array.isArray((rawResult as { files?: unknown[] }).files)
      ? (rawResult as { files: unknown[] }).files
      : Array.isArray((rawResult as { urls?: unknown[] }).urls)
      ? (rawResult as { urls: unknown[] }).urls
      : []
    : [];

  return sourceList
    .map((item, idx) => {
      const file = fileArray[idx];
      if (typeof item === 'string') {
        return {
          name: file?.name || `document-${idx + 1}`,
          url: item,
          size: file?.size || 0,
          type: file?.type || 'application/octet-stream',
        };
      }

      const obj = (item && typeof item === 'object' ? item : {}) as Record<
        string,
        unknown
      >;

      return {
        name: String(
          obj.name || obj.fileName || file?.name || `document-${idx + 1}`
        ),
        url: String(
          obj.url || obj.publicUrl || obj.secure_url || obj.path || ''
        ),
        size: Number(obj.size ?? file?.size ?? 0),
        type: String(
          obj.type || obj.mimeType || file?.type || 'application/octet-stream'
        ),
      };
    })
    .filter((doc) => Boolean(doc.url));
};

export default function WorkOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [form, setForm] = useState<WorkOrder>(initialForm);
  const [poValueDisplay, setPoValueDisplay] = useState<string>('');
  const [productDisplays, setProductDisplays] = useState<
    Record<string, { quantity?: string; unit_price?: string }>
  >({});
  const [gstDisplay, setGstDisplay] = useState<string>('18');
  const [totalGstDisplay, setTotalGstDisplay] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [dragOverField, setDragOverField] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [columnManagerOpen, setColumnManagerOpen] = useState(false);
  const [columns, setColumns] = useState<TableColumnConfig[]>(DEFAULT_COLUMNS);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedOrderKeys, setSelectedOrderKeys] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [salesPersonFilter, setSalesPersonFilter] = useState('');
  const [deliveryDateFilter, setDeliveryDateFilter] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [qrModalOrder, setQrModalOrder] = useState<WorkOrder | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const listMenuRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const isGlobalBusy =
    pageLoading || loading || refreshing || bulkDeleting || Boolean(uploading);

  const busyLabel = useMemo(() => {
    if (pageLoading) return 'Loading Work Orders...';
    if (loading)
      return editingOrder ? 'Updating Work Order...' : 'Creating Work Order...';
    if (bulkDeleting)
      return `Deleting ${selectedOrderKeys.length} Work Order(s)...`;
    if (uploading) return 'Uploading Document...';
    if (refreshing) return 'Refreshing Work Orders...';
    return 'Processing...';
  }, [
    pageLoading,
    loading,
    editingOrder,
    bulkDeleting,
    selectedOrderKeys.length,
    uploading,
    refreshing,
  ]);

  const getOrderKey = (order: WorkOrder): string =>
    String(order.id || order.work_order_number || '');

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
  const fetchOrders = async (isInitial = false) => {
    if (isInitial) setPageLoading(true);
    try {
      const res = await fetch('/api/work-orders');
      const data = await res.json();
      if (data.success) setOrders(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      if (isInitial) setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchOrders(false);
      showToast('Work orders refreshed', 'success');
    } finally {
      setRefreshing(false);
    }
  };

  // ====================== SEARCH & FILTER ======================
  const salesPersonOptions = useMemo(() => {
    const names = new Set<string>();
    orders.forEach((o) => {
      if (o.sales_person && o.sales_person.trim()) {
        names.add(o.sales_person.trim());
      }
    });
    return Array.from(names).sort();
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch =
        !q ||
        (order.work_order_number || '').toLowerCase().includes(q) ||
        (order.client_name || '').toLowerCase().includes(q) ||
        (order.po_number || '').toLowerCase().includes(q) ||
        (order.job_reference || '').toLowerCase().includes(q) ||
        (order.sales_person || '').toLowerCase().includes(q);

      const matchesSales =
        !salesPersonFilter ||
        (order.sales_person || '').toLowerCase() ===
          salesPersonFilter.toLowerCase();

      const orderDeliveryIso = (
        order.delivery_date ||
        order.sales_delivery_date ||
        ''
      ).slice(0, 10);
      const matchesDelivery =
        !deliveryDateFilter || orderDeliveryIso === deliveryDateFilter;

      return matchesSearch && matchesSales && matchesDelivery;
    });
  }, [orders, searchQuery, salesPersonFilter, deliveryDateFilter]);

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
      if (prev) {
        setSelectedOrderKeys([]);
      }
      return !prev;
    });
  };

  const allFilteredSelected =
    filteredOrders.length > 0 &&
    filteredOrders.every((o) => selectedOrderKeys.includes(getOrderKey(o)));

  const handleToggleSelectAll = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredOrders.map(getOrderKey));
      setSelectedOrderKeys((prev) => prev.filter((k) => !filteredSet.has(k)));
    } else {
      const merged = new Set([
        ...selectedOrderKeys,
        ...filteredOrders.map(getOrderKey),
      ]);
      setSelectedOrderKeys(Array.from(merged));
    }
  };

  const handleToggleSelectOrder = (key: string) => {
    setSelectedOrderKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleBulkDeleteSelected = async () => {
    if (selectedOrderKeys.length === 0) return;
    const targets = orders.filter((o) =>
      selectedOrderKeys.includes(getOrderKey(o))
    );
    if (targets.length === 0) return;

    setBulkDeleting(true);
    const deletedKeys: string[] = [];
    let failedCount = 0;

    try {
      for (const order of targets) {
        const key = getOrderKey(order);
        const queryParam = order.id
          ? `id=${encodeURIComponent(order.id)}`
          : `work_order_number=${encodeURIComponent(order.work_order_number)}`;

        const res = await fetch(`/api/work-orders?${queryParam}`, {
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
        setOrders((prev) => prev.filter((o) => !deletedSet.has(getOrderKey(o))));
        setSelectedOrderKeys((prev) => prev.filter((k) => !deletedSet.has(k)));
        if (qrModalOrder && deletedSet.has(getOrderKey(qrModalOrder))) {
          setQrModalOrder(null);
        }
      }

      if (failedCount === 0) {
        showToast(
          `${deletedKeys.length} Work Order(s) deleted successfully!`,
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
      showToast('Something went wrong while deleting selected orders', 'error');
    } finally {
      setBulkDeleting(false);
    }
  };

  const activeFilterCount =
    (salesPersonFilter ? 1 : 0) + (deliveryDateFilter ? 1 : 0);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSalesPersonFilter('');
    setDeliveryDateFilter('');
    setFilterOpen(false);
  };

  const handleExportCsv = () => {
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    const sourceRows =
      selectionMode && selectedOrderKeys.length > 0
        ? filteredOrders.filter((o) =>
            selectedOrderKeys.includes(getOrderKey(o))
          )
        : filteredOrders;

    const headers = [
      'S.No',
      'Work Order No',
      'Client Name',
      'PO Number',
      'Job Ref No',
      'Date',
      'Delivery Date',
      'Sales Person',
      'Grand Total',
    ];
    const rows = sourceRows.map((order, idx) => [
      String(idx + 1),
      order.work_order_number || '',
      order.client_name || '',
      order.po_number || '',
      order.job_reference || '',
      order.date ? order.date.slice(0, 10) : '',
      (order.delivery_date || order.sales_delivery_date || '').slice(0, 10),
      order.sales_person || '',
      String(order.grand_total ?? ''),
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
    link.setAttribute('download', 'work-orders.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Work orders exported to CSV', 'success');
  };

  const handleViewOrder = (order: WorkOrder) => {
    setListMenuOpen(false);
    const viewWindow = window.open('', '_blank');
    if (!viewWindow) {
      showToast('Please allow pop-ups to open the view page', 'error');
      return;
    }

    const logoUrl = `${window.location.origin}/logo.png`;

    const deliveryDateStr =
      order.delivery_date || order.sales_delivery_date
        ? formatDateDayMonthYear(
            order.delivery_date || order.sales_delivery_date
          )
        : '-';

    const paymentTypeStr =
      order.payment_type === 'other'
        ? order.payment_type_other || '-'
        : order.payment_type || '-';

    const deliveryMethodStr =
      order.delivery_method === 'other'
        ? order.delivery_method_other || '-'
        : order.delivery_method || '-';

    const productsRowsHtml =
      Array.isArray(order.products) && order.products.length > 0
        ? order.products
            .map(
              (item, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(item.description)}</td>
                <td>${escapeHtml(item.quantity)}</td>
                <td>${escapeHtml(item.unit)}</td>
                <td class="text-right">${escapeHtml(
                  formatCommas(Number(item.unit_price || 0), 2)
                )}</td>
                <td class="text-right">${escapeHtml(
                  formatCommas(Number(item.amount || 0), 2)
                )}</td>
              </tr>
            `
            )
            .join('')
        : '';

    const itemsSectionHtml = productsRowsHtml
      ? `
        <div class="section">
          <h3>Items</h3>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Unit</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${productsRowsHtml}
            </tbody>
          </table>
        </div>
      `
      : '';

    const gstRowHtml = order.prices_include_gst
      ? `
        <div class="summary-row">
          <span class="label">GST (${escapeHtml(order.gst_percentage || 0)}%)</span>
          <span class="value">${escapeHtml(
            formatCommas(Number(order.total_gst || 0), 2)
          )}</span>
        </div>
      `
      : '';

    const specialInstructionsHtml = order.special_instructions
      ? `
        <div class="full-span">
          <span class="label block">Special Instructions</span>
          <span class="value">${escapeHtml(order.special_instructions)}</span>
        </div>
      `
      : '';

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>View Work Order - ${escapeHtml(order.work_order_number || '')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * {
      box-sizing: border-box;
      font-family: 'DM Sans', sans-serif;
    }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      color: #000000;
      background: #ffffff;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      line-height: 1.4;
    }
    body {
      padding: 24px;
    }
    .container {
      max-width: 800px;
      min-height: calc(100vh - 48px);
      margin: 0 auto;
      display: flex;
      flex-direction: column;
    }
    .content {
      flex: 1 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #000000;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .header-left img {
      max-height: 54px;
      width: auto;
      object-fit: contain;
      display: block;
    }
    .header-right {
      text-align: right;
    }
    .header-right h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.4px;
    }
    .header-right .wo-num {
      margin: 4px 0 0 0;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 32px;
      row-gap: 8px;
      font-size: 13px;
    }
    .field {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 4px;
    }
    .full-span {
      grid-column: span 2;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 4px;
    }
    .label {
      color: #4b5563;
      font-weight: 500;
    }
    .block {
      display: block;
      margin-bottom: 2px;
    }
    .value {
      font-weight: 600;
      text-align: right;
    }
    .full-span .value {
      text-align: left;
      display: block;
    }
    .section {
      margin-top: 20px;
    }
    .section h3 {
      margin: 0 0 8px 0;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      border: 1px solid #9ca3af;
    }
    th, td {
      padding: 6px 8px;
      border: 1px solid #9ca3af;
      text-align: left;
    }
    th {
      background-color: #f3f4f6;
      font-weight: 700;
    }
    .text-right {
      text-align: right;
    }
    .summary-wrap {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
    .summary-box {
      width: 280px;
      font-size: 13px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 6px;
    }
    .summary-total {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      border-top: 1px solid #000000;
      padding-top: 6px;
      font-weight: 700;
      font-size: 14px;
    }
    .footer {
      margin-top: auto;
      padding-top: 24px;
      border-top: 1px solid #9ca3af;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #374151;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="content">
      <div class="header">
        <div class="header-left">
          <img src="${escapeHtml(logoUrl)}" alt="Logo" />
        </div>
        <div class="header-right">
          <h1>WORK ORDER</h1>
          <p class="wo-num">${escapeHtml(order.work_order_number || '')}</p>
        </div>
      </div>

      <div class="grid">
        <div class="field">
          <span class="label">Date</span>
          <span class="value">${escapeHtml(
            formatDateDayMonthYear(order.date) || '-'
          )}</span>
        </div>
        <div class="field">
          <span class="label">Job Reference</span>
          <span class="value">${escapeHtml(order.job_reference || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Client Name</span>
          <span class="value">${escapeHtml(order.client_name || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Customer Name</span>
          <span class="value">${escapeHtml(order.customer_name || '-')}</span>
        </div>
        <div class="field">
          <span class="label">PO Number</span>
          <span class="value">${escapeHtml(order.po_number || '-')}</span>
        </div>
        <div class="field">
          <span class="label">PO Date</span>
          <span class="value">${escapeHtml(
            order.po_date ? formatDateDayMonthYear(order.po_date) : '-'
          )}</span>
        </div>
        <div class="field">
          <span class="label">Sales Person</span>
          <span class="value">${escapeHtml(order.sales_person || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Delivery Date</span>
          <span class="value">${escapeHtml(deliveryDateStr)}</span>
        </div>
        <div class="field">
          <span class="label">Mobile No</span>
          <span class="value">${escapeHtml(order.mobile_no || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Phone No</span>
          <span class="value">${escapeHtml(order.phone_no || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Email</span>
          <span class="value">${escapeHtml(order.email || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Expected Completion</span>
          <span class="value">${escapeHtml(
            order.expected_completion_date
              ? formatDateDayMonthYear(order.expected_completion_date)
              : '-'
          )}</span>
        </div>
      </div>

      ${itemsSectionHtml}

      <div class="summary-wrap">
        <div class="summary-box">
          <div class="summary-row">
            <span class="label">Subtotal</span>
            <span class="value">${escapeHtml(
              formatCommas(Number(order.subtotal || 0), 2)
            )}</span>
          </div>
          ${gstRowHtml}
          <div class="summary-total">
            <span>Grand Total</span>
            <span>${escapeHtml(
              formatCommas(Number(order.grand_total || 0), 2)
            )}</span>
          </div>
        </div>
      </div>

      <div class="grid" style="margin-top: 20px;">
        <div class="full-span">
          <span class="label block">Ship To</span>
          <span class="value">${escapeHtml(order.ship_to || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Payment Type</span>
          <span class="value">${escapeHtml(paymentTypeStr)}</span>
        </div>
        <div class="field">
          <span class="label">Delivery Method</span>
          <span class="value">${escapeHtml(deliveryMethodStr)}</span>
        </div>
        <div class="field">
          <span class="label">Warranty Period</span>
          <span class="value">${escapeHtml(order.warranty_period || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Payment Terms</span>
          <span class="value">${escapeHtml(order.payment_terms || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Delivery Terms</span>
          <span class="value">${escapeHtml(order.delivery_terms || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Authorized By</span>
          <span class="value">${escapeHtml(order.authorized_by || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Shop Drawing Approved</span>
          <span class="value">${order.shop_drawing_approval ? 'Yes' : 'No'}</span>
        </div>
        <div class="field">
          <span class="label">Approval Date</span>
          <span class="value">${escapeHtml(
            order.shop_drawing_approval_date
              ? formatDateDayMonthYear(order.shop_drawing_approval_date)
              : '-'
          )}</span>
        </div>
        ${specialInstructionsHtml}
      </div>
    </div>

    <div class="footer">
      <span>Printed on ${escapeHtml(
        formatDateDayMonthYear(new Date().toISOString().slice(0, 10))
      )}</span>
      <span>Authorized Signature: ____________________</span>
    </div>
  </div>
</body>
</html>`;

    viewWindow.document.open();
    viewWindow.document.write(htmlContent);
    viewWindow.document.close();
  };

  const handleEditOrder = (order: WorkOrder) => {
    setEditingOrder(order);
    setForm({
      ...initialForm,
      ...order,
      products:
        Array.isArray(order.products) && order.products.length > 0
          ? order.products
          : [emptyProduct()],
      customer_po_copy: order.customer_po_copy || [],
      approved_shop_drawing: order.approved_shop_drawing || [],
      technical_specifications: order.technical_specifications || [],
      quotation_with_final_price: order.quotation_with_final_price || [],
      component_list: order.component_list || [],
    });
    setPoValueDisplay(
      order.po_value !== '' && order.po_value !== undefined
        ? formatCommas(order.po_value)
        : ''
    );
    setProductDisplays({});
    setGstDisplay(
      order.gst_percentage !== '' && order.gst_percentage !== undefined
        ? formatCommas(order.gst_percentage)
        : '18'
    );
    setTotalGstDisplay(
      order.total_gst !== '' && order.total_gst !== undefined
        ? formatCommas(order.total_gst, 2)
        : ''
    );
    setCurrentStep(0);
    setToast(null);
    setShowForm(true);
    setMoreMenuOpen(false);
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    setFilterOpen(false);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setMoreMenuOpen(false);
    setCurrentStep(0);
    setToast(null);
    setEditingOrder(null);
    setForm(initialForm);
    setPoValueDisplay('');
    setProductDisplays({});
    setGstDisplay('18');
    setTotalGstDisplay('');
  };

  const handleNewWorkOrder = () => {
    setEditingOrder(null);
    setShowForm(true);
    setMoreMenuOpen(false);
    setListMenuOpen(false);
    setColumnManagerOpen(false);
    setFilterOpen(false);
    setCurrentStep(0);
    setToast(null);
    loadSavedDraft();
  };

  const buildQrText = (order: WorkOrder): string => {
    const stripUrlsAndLocalhost = (text: string): string => {
      return text
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/\blocalhost(?::\d+)?\S*/gi, '')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
    };

    const cleanVal = (val: unknown): string => {
      if (val === null || val === undefined) return '-';
      const cleaned = stripUrlsAndLocalhost(String(val));
      return cleaned || '-';
    };

    const deliveryDateStr =
      order.delivery_date || order.sales_delivery_date
        ? formatDateDayMonthYear(
            order.delivery_date || order.sales_delivery_date
          )
        : '-';

    const paymentTypeStr =
      order.payment_type === 'other'
        ? cleanVal(order.payment_type_other)
        : cleanVal(order.payment_type);

    const deliveryMethodStr =
      order.delivery_method === 'other'
        ? cleanVal(order.delivery_method_other)
        : cleanVal(order.delivery_method);

    const itemsText =
      Array.isArray(order.products) && order.products.length > 0
        ? order.products
            .map(
              (item, idx) =>
                `${idx + 1}. ${cleanVal(item.description)} | Qty: ${
                  item.quantity ?? '-'
                } ${cleanVal(item.unit)} | Price: ${formatCommas(
                  Number(item.unit_price || 0),
                  2
                )} | Amt: ${formatCommas(Number(item.amount || 0), 2)}`
            )
            .join('\n')
        : '-';

    const specialInstClean = order.special_instructions
      ? stripUrlsAndLocalhost(order.special_instructions)
      : '';

    return [
      `WORK ORDER: ${cleanVal(order.work_order_number)}`,
      `Date: ${order.date ? formatDateDayMonthYear(order.date) : '-'}`,
      `Job Ref: ${cleanVal(order.job_reference)}`,
      `Client: ${cleanVal(order.client_name)}`,
      `Customer: ${cleanVal(order.customer_name)}`,
      `Sales Person: ${cleanVal(order.sales_person)}`,
      `Mobile: ${cleanVal(order.mobile_no)}`,
      `Phone: ${cleanVal(order.phone_no)}`,
      `Email: ${cleanVal(order.email)}`,
      `PO Number: ${cleanVal(order.po_number)}`,
      `PO Date: ${order.po_date ? formatDateDayMonthYear(order.po_date) : '-'}`,
      `Delivery Date: ${deliveryDateStr}`,
      `Expected Completion: ${
        order.expected_completion_date
          ? formatDateDayMonthYear(order.expected_completion_date)
          : '-'
      }`,
      `Items:\n${itemsText}`,
      `Subtotal: ${formatCommas(Number(order.subtotal || 0), 2)}`,
      ...(order.prices_include_gst
        ? [
            `GST (${order.gst_percentage || 0}%): ${formatCommas(
              Number(order.total_gst || 0),
              2
            )}`,
          ]
        : []),
      `Grand Total: ${formatCommas(Number(order.grand_total || 0), 2)}`,
      `Payment Type: ${paymentTypeStr}`,
      `Delivery Method: ${deliveryMethodStr}`,
      `Warranty: ${cleanVal(order.warranty_period)}`,
      `Ship To: ${cleanVal(order.ship_to)}`,
      `Payment Terms: ${cleanVal(order.payment_terms)}`,
      `Delivery Terms: ${cleanVal(order.delivery_terms)}`,
      `Authorized By: ${cleanVal(order.authorized_by)}`,
      ...(specialInstClean ? [`Special Instructions: ${specialInstClean}`] : []),
    ].join('\n');
  };

  const handleQrCode = (order: WorkOrder) => {
    setListMenuOpen(false);
    setQrModalOrder(order);
  };

  const handlePrintOrder = (order: WorkOrder) => {
    setListMenuOpen(false);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Please allow pop-ups to open the print page', 'error');
      return;
    }

    const logoUrl = `${window.location.origin}/logo.png`;

    const deliveryDateStr =
      order.delivery_date || order.sales_delivery_date
        ? formatDateDayMonthYear(
            order.delivery_date || order.sales_delivery_date
          )
        : '-';

    const paymentTypeStr =
      order.payment_type === 'other'
        ? order.payment_type_other || '-'
        : order.payment_type || '-';

    const deliveryMethodStr =
      order.delivery_method === 'other'
        ? order.delivery_method_other || '-'
        : order.delivery_method || '-';

    const productsRowsHtml =
      Array.isArray(order.products) && order.products.length > 0
        ? order.products
            .map(
              (item, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(item.description)}</td>
                <td>${escapeHtml(item.quantity)}</td>
                <td>${escapeHtml(item.unit)}</td>
                <td class="text-right">${escapeHtml(
                  formatCommas(Number(item.unit_price || 0), 2)
                )}</td>
                <td class="text-right">${escapeHtml(
                  formatCommas(Number(item.amount || 0), 2)
                )}</td>
              </tr>
            `
            )
            .join('')
        : '';

    const itemsSectionHtml = productsRowsHtml
      ? `
        <div class="section">
          <h3>Items</h3>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Unit</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${productsRowsHtml}
            </tbody>
          </table>
        </div>
      `
      : '';

    const gstRowHtml = order.prices_include_gst
      ? `
        <div class="summary-row">
          <span class="label">GST (${escapeHtml(order.gst_percentage || 0)}%)</span>
          <span class="value">${escapeHtml(
            formatCommas(Number(order.total_gst || 0), 2)
          )}</span>
        </div>
      `
      : '';

    const specialInstructionsHtml = order.special_instructions
      ? `
        <div class="full-span">
          <span class="label block">Special Instructions</span>
          <span class="value">${escapeHtml(order.special_instructions)}</span>
        </div>
      `
      : '';

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Work Order - ${escapeHtml(order.work_order_number || '')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * {
      box-sizing: border-box;
      font-family: 'DM Sans', sans-serif;
    }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      color: #000000;
      background: #ffffff;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      line-height: 1.4;
    }
    body {
      padding: 24px;
    }
    .toolbar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #d1d5db;
    }
    .btn {
      padding: 6px 14px;
      font-size: 13px;
      font-family: 'DM Sans', sans-serif;
      font-weight: 500;
      border: 1px solid #000000;
      border-radius: 6px;
      cursor: pointer;
      background: #ffffff;
      color: #000000;
    }
    .btn-primary {
      background: #000000;
      color: #ffffff;
    }
    .container {
      max-width: 800px;
      min-height: calc(100vh - 48px);
      margin: 0 auto;
      display: flex;
      flex-direction: column;
    }
    .content {
      flex: 1 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #000000;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .header-left img {
      max-height: 54px;
      width: auto;
      object-fit: contain;
      display: block;
    }
    .header-right {
      text-align: right;
    }
    .header-right h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.4px;
    }
    .header-right .wo-num {
      margin: 4px 0 0 0;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 32px;
      row-gap: 8px;
      font-size: 13px;
    }
    .field {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 4px;
    }
    .full-span {
      grid-column: span 2;
      border-bottom: 1px solid #d1d5db;
      padding-bottom: 4px;
    }
    .label {
      color: #4b5563;
      font-weight: 500;
    }
    .block {
      display: block;
      margin-bottom: 2px;
    }
    .value {
      font-weight: 600;
      text-align: right;
    }
    .full-span .value {
      text-align: left;
      display: block;
    }
    .section {
      margin-top: 20px;
    }
    .section h3 {
      margin: 0 0 8px 0;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      border: 1px solid #9ca3af;
    }
    th, td {
      padding: 6px 8px;
      border: 1px solid #9ca3af;
      text-align: left;
    }
    th {
      background-color: #f3f4f6;
      font-weight: 700;
    }
    .text-right {
      text-align: right;
    }
    .summary-wrap {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
    .summary-box {
      width: 280px;
      font-size: 13px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 6px;
    }
    .summary-total {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      border-top: 1px solid #000000;
      padding-top: 6px;
      font-weight: 700;
      font-size: 14px;
    }
    .footer {
      margin-top: auto;
      padding-top: 24px;
      border-top: 1px solid #9ca3af;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #374151;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    @page {
      margin: 12mm;
    }
    @media print {
      body {
        padding: 0;
      }
      .container {
        min-height: calc(100vh - 24mm);
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="content">
      <div class="toolbar no-print">
        <button type="button" class="btn" onclick="window.close()">Close</button>
        <button type="button" class="btn btn-primary" onclick="window.print()">Print</button>
      </div>

      <div class="header">
        <div class="header-left">
          <img src="${escapeHtml(logoUrl)}" alt="Logo" />
        </div>
        <div class="header-right">
          <h1>WORK ORDER</h1>
          <p class="wo-num">${escapeHtml(order.work_order_number || '')}</p>
        </div>
      </div>

      <div class="grid">
        <div class="field">
          <span class="label">Date</span>
          <span class="value">${escapeHtml(
            formatDateDayMonthYear(order.date) || '-'
          )}</span>
        </div>
        <div class="field">
          <span class="label">Job Reference</span>
          <span class="value">${escapeHtml(order.job_reference || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Client Name</span>
          <span class="value">${escapeHtml(order.client_name || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Customer Name</span>
          <span class="value">${escapeHtml(order.customer_name || '-')}</span>
        </div>
        <div class="field">
          <span class="label">PO Number</span>
          <span class="value">${escapeHtml(order.po_number || '-')}</span>
        </div>
        <div class="field">
          <span class="label">PO Date</span>
          <span class="value">${escapeHtml(
            order.po_date ? formatDateDayMonthYear(order.po_date) : '-'
          )}</span>
        </div>
        <div class="field">
          <span class="label">Sales Person</span>
          <span class="value">${escapeHtml(order.sales_person || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Delivery Date</span>
          <span class="value">${escapeHtml(deliveryDateStr)}</span>
        </div>
        <div class="field">
          <span class="label">Mobile No</span>
          <span class="value">${escapeHtml(order.mobile_no || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Phone No</span>
          <span class="value">${escapeHtml(order.phone_no || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Email</span>
          <span class="value">${escapeHtml(order.email || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Expected Completion</span>
          <span class="value">${escapeHtml(
            order.expected_completion_date
              ? formatDateDayMonthYear(order.expected_completion_date)
              : '-'
          )}</span>
        </div>
      </div>

      ${itemsSectionHtml}

      <div class="summary-wrap">
        <div class="summary-box">
          <div class="summary-row">
            <span class="label">Subtotal</span>
            <span class="value">${escapeHtml(
              formatCommas(Number(order.subtotal || 0), 2)
            )}</span>
          </div>
          ${gstRowHtml}
          <div class="summary-total">
            <span>Grand Total</span>
            <span>${escapeHtml(
              formatCommas(Number(order.grand_total || 0), 2)
            )}</span>
          </div>
        </div>
      </div>

      <div class="grid" style="margin-top: 20px;">
        <div class="full-span">
          <span class="label block">Ship To</span>
          <span class="value">${escapeHtml(order.ship_to || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Payment Type</span>
          <span class="value">${escapeHtml(paymentTypeStr)}</span>
        </div>
        <div class="field">
          <span class="label">Delivery Method</span>
          <span class="value">${escapeHtml(deliveryMethodStr)}</span>
        </div>
        <div class="field">
          <span class="label">Warranty Period</span>
          <span class="value">${escapeHtml(order.warranty_period || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Payment Terms</span>
          <span class="value">${escapeHtml(order.payment_terms || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Delivery Terms</span>
          <span class="value">${escapeHtml(order.delivery_terms || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Authorized By</span>
          <span class="value">${escapeHtml(order.authorized_by || '-')}</span>
        </div>
        <div class="field">
          <span class="label">Shop Drawing Approved</span>
          <span class="value">${order.shop_drawing_approval ? 'Yes' : 'No'}</span>
        </div>
        <div class="field">
          <span class="label">Approval Date</span>
          <span class="value">${escapeHtml(
            order.shop_drawing_approval_date
              ? formatDateDayMonthYear(order.shop_drawing_approval_date)
              : '-'
          )}</span>
        </div>
        ${specialInstructionsHtml}
      </div>
    </div>

    <div class="footer">
      <span>Printed on ${escapeHtml(
        formatDateDayMonthYear(new Date().toISOString().slice(0, 10))
      )}</span>
      <span>Authorized Signature: ____________________</span>
    </div>
  </div>
  <script>
    window.onload = function () {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleDeleteOrder = async (order: WorkOrder) => {
    const orderKey = getOrderKey(order);
    if (!orderKey) return;

    setDeletingId(orderKey);
    try {
      const queryParam = order.id
        ? `id=${encodeURIComponent(order.id)}`
        : `work_order_number=${encodeURIComponent(order.work_order_number)}`;

      const res = await fetch(`/api/work-orders?${queryParam}`, {
        method: 'DELETE',
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (!res.ok || data.success === false) {
          showToast(data.error || 'Failed to delete work order', 'error');
          return;
        }
      } else if (!res.ok) {
        showToast('Failed to delete work order', 'error');
        return;
      }

      setOrders((prev) => prev.filter((item) => getOrderKey(item) !== orderKey));
      setSelectedOrderKeys((prev) => prev.filter((k) => k !== orderKey));
      if (qrModalOrder && getOrderKey(qrModalOrder) === orderKey) {
        setQrModalOrder(null);
      }
      showToast('Work Order deleted successfully!', 'success');
    } catch (err) {
      console.error('Delete error:', err);
      showToast('Something went wrong while deleting', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // ====================== DRAFT ======================
  const loadSavedDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        form?: WorkOrder;
        currentStep?: number;
        poValueDisplay?: string;
        productDisplays?: Record<string, { quantity?: string; unit_price?: string }>;
        gstDisplay?: string;
        totalGstDisplay?: string;
      };
      if (!parsed.form) return;

      setForm({
        ...initialForm,
        ...parsed.form,
        products:
          Array.isArray(parsed.form.products) && parsed.form.products.length > 0
            ? parsed.form.products
            : [emptyProduct()],
      });
      setCurrentStep(
        typeof parsed.currentStep === 'number' &&
          parsed.currentStep >= 0 &&
          parsed.currentStep < STEPS.length
          ? parsed.currentStep
          : 0
      );
      setPoValueDisplay(
        parsed.poValueDisplay ??
          (parsed.form.po_value !== '' && parsed.form.po_value !== undefined
            ? formatCommas(parsed.form.po_value)
            : '')
      );
      setProductDisplays(parsed.productDisplays ?? {});
      setGstDisplay(
        parsed.gstDisplay ??
          (parsed.form.gst_percentage !== '' &&
          parsed.form.gst_percentage !== undefined
            ? formatCommas(parsed.form.gst_percentage)
            : '18')
      );
      setTotalGstDisplay(
        parsed.totalGstDisplay ??
          (parsed.form.total_gst !== '' && parsed.form.total_gst !== undefined
            ? formatCommas(parsed.form.total_gst, 2)
            : '')
      );
    } catch (err) {
      console.error('Failed to load draft:', err);
    }
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          form,
          currentStep,
          poValueDisplay,
          productDisplays,
          gstDisplay,
          totalGstDisplay,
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

  // ====================== VALIDATION ======================
  const validateStep = (stepIndex: number): string | null => {
    if (stepIndex === 0) {
      if (!form.work_order_number.trim()) return 'Work Order Number is required';
      if (!form.date) return 'Date is required';
      if (!form.job_reference.trim()) return 'Job Reference is required';
      if (!JOB_REF_REGEX.test(form.job_reference.trim()))
        return 'Job Reference must follow the AZQ-000 format (3 capital letters, hyphen, 3 digits)';
      if (!form.sales_person.trim()) return 'Sales Person is required';
    }

    if (stepIndex === 1) {
      if (!form.client_name.trim()) return 'Client Name is required';
      if (!form.customer_name.trim()) return 'Customer Name is required';
      if (!form.mobile_no.trim()) return 'Mobile No is required';
      if (!MOBILE_REGEX.test(form.mobile_no.trim()))
        return 'Mobile No must be 11 digits (e.g. 0300-0000000)';
      if (!form.phone_no.trim()) return 'Phone No is required';
      if (!form.email.trim()) return 'Email is required';
    }

    if (stepIndex === 2) {
      if (!form.po_number.trim()) return 'PO Number is required';
      if (!form.po_date) return 'PO Date is required';
      if (
        form.po_value === '' ||
        Number(form.po_value) <= 0 ||
        Number.isNaN(Number(form.po_value))
      )
        return 'PO Value is required and must be greater than 0';
      if (!form.sales_delivery_date) return 'Sales Delivery Date is required';
      if (!form.expected_completion_date)
        return 'Expected Completion Date is required';
      if (!form.delivery_date) return 'Delivery Date is required';
    }

    if (stepIndex === 3) {
      if (!form.products.length) return 'At least one product/item is required';
      for (let i = 0; i < form.products.length; i++) {
        const p = form.products[i];
        if (!p.description.trim())
          return `Item #${i + 1}: Description is required`;
        if (p.quantity === '' || Number(p.quantity) <= 0)
          return `Item #${i + 1}: Qty must be greater than 0`;
        if (!p.unit.trim()) return `Item #${i + 1}: Unit is required`;
        if (p.unit_price === '' || Number(p.unit_price) < 0)
          return `Item #${i + 1}: Unit Price is required`;
      }
    }

    if (stepIndex === 4) {
      if (!form.payment_type) return 'Payment Type is required';
      if (form.payment_type === 'other' && !form.payment_type_other.trim())
        return 'Please specify other payment type details';
      if (!form.delivery_method) return 'Delivery Method is required';
      if (
        form.delivery_method === 'other' &&
        !form.delivery_method_other.trim()
      )
        return 'Please specify other delivery method details';
      if (!form.warranty_period) return 'Warranty Period is required';
      if (!form.ship_to.trim()) return 'Ship To is required';
      if (!form.payment_terms.trim()) return 'Payment Terms is required';
      if (!form.delivery_terms.trim()) return 'Delivery Terms is required';
      if (!form.authorized_by.trim()) return 'Authorized By is required';
    }

    if (stepIndex === 5) {
      if (!form.customer_po_copy || form.customer_po_copy.length === 0)
        return 'Customer PO Copy is required';
    }

    return null;
  };

  const validateAllSteps = (): { step: number; error: string } | null => {
    for (let i = 0; i < STEPS.length; i++) {
      const err = validateStep(i);
      if (err) return { step: i, error: err };
    }
    return null;
  };

  // ====================== STEP NAVIGATION ======================
  const goToStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < STEPS.length) {
      setToast(null);
      setCurrentStep(stepIndex);
    }
  };

  const handleNextStep = () => {
    const err = validateStep(currentStep);
    if (err) {
      showToast(err, 'error');
      return;
    }
    setToast(null);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    setToast(null);
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // ====================== CALCULATIONS ======================
  const calculateTotals = (
    products: Product[],
    gstPercentage: number | '',
    pricesIncludeGst: boolean
  ) => {
    const hasAnyAmount = products.some(
      (p) => p.amount !== '' && p.amount !== null && p.amount !== undefined
    );
    const subtotalNum = products.reduce(
      (sum, p) => sum + (Number(p.amount) || 0),
      0
    );

    if (!hasAnyAmount && subtotalNum === 0) {
      setTotalGstDisplay('');
      return {
        subtotal: '' as const,
        total_gst: '' as const,
        grand_total: '' as const,
      };
    }

    if (!pricesIncludeGst) {
      setTotalGstDisplay('');
      return {
        subtotal: +subtotalNum.toFixed(2),
        total_gst: '' as const,
        grand_total: +subtotalNum.toFixed(2),
      };
    }

    const gstRate = Number(gstPercentage) || 0;
    const totalGstNum = +((subtotalNum * gstRate) / 100).toFixed(2);
    const grandTotalNum = +(subtotalNum + totalGstNum).toFixed(2);
    setTotalGstDisplay(formatCommas(totalGstNum, 2));

    return {
      subtotal: +subtotalNum.toFixed(2),
      total_gst: totalGstNum,
      grand_total: grandTotalNum,
    };
  };

  const sanitizeDecimalInput = (raw: string): string => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    return parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
  };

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

    const totals = calculateTotals(
      updated,
      form.gst_percentage,
      form.prices_include_gst
    );
    setForm({ ...form, products: updated, ...totals });
  };

  const handleProductDescriptionChange = (index: number, value: string) => {
    const updated = [...form.products];
    updated[index] = { ...updated[index], description: toTitleCaseLive(value) };
    setForm({ ...form, products: updated });
  };

  const handleProductUnitChange = (index: number, value: string) => {
    const updated = [...form.products];
    updated[index] = { ...updated[index], unit: toTitleCaseLive(value) };
    setForm({ ...form, products: updated });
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
    const totals = calculateTotals(
      updated,
      form.gst_percentage,
      form.prices_include_gst
    );
    setForm({ ...form, products: updated, ...totals });
  };

  const handleGstInput = (rawInput: string) => {
    const sanitized = sanitizeDecimalInput(rawInput);
    const formatted = formatCommas(sanitized);
    setGstDisplay(formatted);
    const parsedGst: number | '' =
      sanitized === '' ? '' : parseCommaNumber(sanitized);
    const totals = calculateTotals(
      form.products,
      parsedGst,
      form.prices_include_gst
    );
    setForm({ ...form, gst_percentage: parsedGst, ...totals });
  };

  const handleTotalGstInput = (rawInput: string) => {
    const sanitized = sanitizeDecimalInput(rawInput);
    setTotalGstDisplay(formatCommas(sanitized));
    const parsedTotalGst: number | '' =
      sanitized === '' ? '' : parseCommaNumber(sanitized);
    const subtotalNum = Number(form.subtotal) || 0;
    const gstNum = Number(parsedTotalGst) || 0;
    const hasSubtotal = form.subtotal !== '' && form.subtotal !== undefined;

    setForm({
      ...form,
      total_gst: parsedTotalGst,
      grand_total:
        hasSubtotal || parsedTotalGst !== ''
          ? +(subtotalNum + gstNum).toFixed(2)
          : '',
    });
  };

  const handleIncludeGstChange = (checked: boolean) => {
    const totals = calculateTotals(form.products, form.gst_percentage, checked);
    setForm({ ...form, prices_include_gst: checked, ...totals });
  };

  // ====================== FILE UPLOAD ======================
  const processFileSelection = async (
    files: FileList | File[],
    field: keyof WorkOrder
  ) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setToast(null);
    setUploading(field);
    try {
      const rawUploaded = await uploadFiles(fileArray, `work-orders/${field}`);
      const uploaded = normalizeUploadedDocs(rawUploaded, fileArray);

      if (uploaded.length === 0) {
        showToast(
          'File upload failed: uploadFiles did not return valid file URLs.',
          'error'
        );
        return;
      }

      setForm((prev) => ({
        ...prev,
        [field]: [...((prev[field] as DocumentFile[]) || []), ...uploaded],
      }));
    } catch (err) {
      console.error('Upload error:', err);
      const errMsg =
        err instanceof Error ? err.message : 'Unknown error while uploading file';
      showToast(`File upload failed: ${errMsg}`, 'error');
    } finally {
      setUploading(null);
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof WorkOrder
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await processFileSelection(files, field);
    e.target.value = '';
  };

  const removeDocument = (field: keyof WorkOrder, index: number) => {
    setForm((prev) => ({
      ...prev,
      [field]: ((prev[field] as DocumentFile[]) || []).filter((_, i) => i !== index),
    }));
  };

  // ====================== SUBMIT ======================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep < STEPS.length - 1) {
      handleNextStep();
      return;
    }

    const validation = validateAllSteps();
    if (validation) {
      setCurrentStep(validation.step);
      showToast(validation.error, 'error');
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const dbPaymentType =
        form.payment_type === 'other' ? 'partialPayment' : form.payment_type;
      const dbDeliveryMethod =
        form.delivery_method === 'other'
          ? 'thirdParty'
          : form.delivery_method;

      const payload = {
        ...form,
        po_value: Number(form.po_value) || 0,
        gst_percentage: form.prices_include_gst
          ? Number(form.gst_percentage) || 0
          : 0,
        subtotal: Number(form.subtotal) || 0,
        total_gst: form.prices_include_gst ? Number(form.total_gst) || 0 : 0,
        grand_total: Number(form.grand_total) || 0,
        work_order_number: form.work_order_number.trim(),
        job_reference: form.job_reference.trim().toUpperCase(),
        payment_type: dbPaymentType,
        delivery_method: dbDeliveryMethod,
        payment_type_details:
          form.payment_type === 'other'
            ? form.payment_type_other.trim()
            : form.payment_type,
        delivery_method_details:
          form.delivery_method === 'other'
            ? form.delivery_method_other.trim()
            : form.delivery_method,
        current_status: form.current_status || 'mechanical',
        products: form.products.map((p) => ({
          ...p,
          quantity: Number(p.quantity) || 0,
          unit_price: Number(p.unit_price) || 0,
          amount: Number(p.amount) || 0,
        })),
        status_history: [
          {
            status: form.current_status || 'mechanical',
            date: new Date().toISOString(),
            note: editingOrder ? 'Updated' : 'Created',
          },
        ],
      };

      const isEdit = Boolean(editingOrder);
      const url =
        isEdit && editingOrder?.id
          ? `/api/work-orders?id=${encodeURIComponent(editingOrder.id)}`
          : '/api/work-orders';

      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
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
        showToast(
          isEdit
            ? 'Work Order updated successfully!'
            : 'Work Order created successfully!',
          'success'
        );
        setForm(initialForm);
        setPoValueDisplay('');
        setProductDisplays({});
        setGstDisplay('18');
        setTotalGstDisplay('');
        setCurrentStep(0);
        setShowForm(false);
        setEditingOrder(null);
        fetchOrders(false);
      } else {
        showToast(
          data.error ||
            (isEdit
              ? 'Failed to update work order'
              : 'Failed to create work order'),
          'error'
        );
      }
    } catch (err) {
      showToast('Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ====================== DOCUMENT UPLOAD COMPONENT ======================
  const DocumentUpload = ({
    label,
    field,
    required = false,
  }: {
    label: string;
    field: keyof WorkOrder;
    required?: boolean;
  }) => {
    const docs = (form[field] as DocumentFile[]) || [];
    const inputId = `doc-upload-${String(field)}`;
    const isDragging = dragOverField === field;

    return (
      <div>
        <label className={labelClass}>
          {label}: {required && <RequiredStar />}
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (uploading !== field) setDragOverField(String(field));
          }}
          onDragLeave={() => {
            if (dragOverField === field) setDragOverField(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverField(null);
            if (uploading !== field && e.dataTransfer.files?.length) {
              processFileSelection(e.dataTransfer.files, field);
            }
          }}
          className={`border border-dashed rounded-lg p-4 transition ${
            isDragging
              ? 'border-black bg-gray-100'
              : 'border-gray-300 bg-gray-50'
          }`}
        >
          <input
            id={inputId}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={(e) => handleFileUpload(e, field)}
            disabled={uploading === field}
            className="sr-only"
          />
          <label
            htmlFor={inputId}
            className={`flex flex-col items-center justify-center text-center py-2 cursor-pointer ${
              uploading === field ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            <span className="text-sm font-medium text-black">
              Drag and drop files here, or{' '}
              <span className="underline">browse</span>
            </span>
            <span className={`${jetbrainsMono.className} text-xs text-gray-500 mt-1`}>
              PDF, JPG, PNG, DOC, DOCX
            </span>
          </label>
          {uploading === field && (
            <p className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-2 text-center">
              <span className="inline-block h-3.5 w-3.5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              Uploading...
            </p>
          )}
          {docs.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {docs.map((doc, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between text-base bg-white px-3 py-1.5 rounded border border-gray-100"
                >
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-black hover:underline truncate max-w-[190px]"
                  >
                    <svg
                      className="w-4 h-4 shrink-0 text-black"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                    </svg>
                    <span className="truncate">{doc.name}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => removeDocument(field, i)}
                    aria-label="Delete document"
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-red-600 hover:bg-red-50 transition ml-2 shrink-0"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  // ====================== TABLE CELL RENDERER ======================
  const renderHeaderCell = (col: TableColumnConfig) => {
    switch (col.key) {
      case 'sno':
        return (
          <th key={col.key} className="px-2.5 py-3 w-14 text-center">
            {col.label}
          </th>
        );
      case 'grand_total':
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
    order: WorkOrder,
    index: number,
    isDeleting: boolean
  ) => {
    switch (col.key) {
      case 'sno':
        return (
          <td
            key={col.key}
            className="px-2.5 py-3 text-center font-medium text-gray-600"
          >
            {index + 1}
          </td>
        );
      case 'work_order_number':
        return (
          <td key={col.key} className="px-2.5 py-3 font-medium">
            {order.work_order_number}
          </td>
        );
      case 'client_name':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {order.client_name || '-'}
          </td>
        );
      case 'po_number':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {order.po_number || '-'}
          </td>
        );
      case 'job_reference':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {order.job_reference || '-'}
          </td>
        );
      case 'date':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {order.date ? formatDateDayMonthYear(order.date) : '-'}
          </td>
        );
      case 'delivery_date':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {order.delivery_date || order.sales_delivery_date
              ? formatDateDayMonthYear(
                  order.delivery_date || order.sales_delivery_date
                )
              : '-'}
          </td>
        );
      case 'sales_person':
        return (
          <td key={col.key} className="px-2.5 py-3">
            {order.sales_person || '-'}
          </td>
        );
      case 'grand_total':
        return (
          <td key={col.key} className="px-2.5 py-3 text-right font-semibold">
            {order.grand_total !== undefined &&
            order.grand_total !== null &&
            order.grand_total !== ''
              ? formatCommas(Number(order.grand_total), 2)
              : '-'}
          </td>
        );
      case 'actions':
        return (
          <td key={col.key} className="px-2.5 py-3">
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => handleViewOrder(order)}
                aria-label="View work order"
                title="View"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <FiEye className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleEditOrder(order)}
                aria-label="Edit work order"
                title="Edit"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <FiEdit className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleQrCode(order)}
                aria-label="View QR code"
                title="QR Code"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M21 21v.01M21 17v.01M17 21v.01" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => handlePrintOrder(order)}
                aria-label="Print work order"
                title="Print"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <FiPrinter className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={isDeleting || bulkDeleting}
                onClick={() => handleDeleteOrder(order)}
                aria-label="Delete work order"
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

  // ====================== RENDER ======================
  return (
<div className={`${manrope.className} ${dmSans.variable} min-h-screen bg-white text-black relative`}>      <style jsx global>{`
        @keyframes woBoldCaretBlink {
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

        @keyframes woTopProgressSlide {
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

        @keyframes woPulseRing {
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

        .wo-top-loader-bar {
          animation: woTopProgressSlide 1.35s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        .wo-pulse-ring {
          animation: woPulseRing 1.5s cubic-bezier(0.24, 0, 0.38, 1) infinite;
        }

        input.wo-bold-caret:focus,
        textarea.wo-bold-caret:focus,
        select.wo-bold-caret:focus {
          font-weight: 600;
          animation: woBoldCaretBlink 1s steps(1, end) infinite;
        }
      `}</style>

      {/* Top Animated Loading Bar */}
      {isGlobalBusy && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200 overflow-hidden pointer-events-none"
        >
          <div className="h-full w-1/2 bg-black wo-top-loader-bar" />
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
              <span className="absolute inset-0 rounded-full border-2 border-black wo-pulse-ring" />
              <span className="w-10 h-10 rounded-full border-[3px] border-gray-200 border-t-black animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-black tracking-wide">
                {busyLabel}
              </p>
              <div className="mt-2 h-1 w-36 rounded-full bg-gray-200 overflow-hidden mx-auto">
                <div className="h-full w-1/2 bg-black wo-top-loader-bar" />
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

      {/* QR Code Modal */}
      {qrModalOrder && (
        <div
          onClick={() => setQrModalOrder(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white p-2"
          >
            <button
              type="button"
              onClick={() => setQrModalOrder(null)}
              aria-label="Close QR modal"
              className="absolute top-2 right-2 z-10 inline-flex items-center justify-center w-8 h-8 text-black hover:opacity-70 transition cursor-pointer"
            >
              <FiX className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="relative w-64 h-64 bg-white flex items-center justify-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=320x320&ecc=H&margin=0&data=${encodeURIComponent(
                  buildQrText(qrModalOrder)
                )}`}
                alt={`QR Code for ${qrModalOrder.work_order_number || 'Work Order'}`}
                className="w-full h-full object-contain"
              />
              {/* Center Logo */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-14 h-14 bg-white p-1 flex items-center justify-center">
                  <img
                    src="/logo.png"
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-2 py-6 sm:px-3 lg:px-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-black">
              {showForm
                ? editingOrder
                  ? 'Edit Work Order'
                  : 'Add Work Order'
                : 'Work Orders'}
            </h1>
          </div>

          {showForm ? (
            <div className="flex items-center gap-2.5 ml-auto">
              {/* Home Button */}
              <button
                type="button"
                onClick={() => router.push('/home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiHome className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </button>

              {/* Back Button */}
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
            /* Top Right Single Line: Home + Back + Refresh + Search Bar + New Work Order + Filter + 3 Dots */
            <div className="flex items-center gap-2.5 ml-auto">
              {/* Home Button */}
              <button
                type="button"
                onClick={() => router.push('/home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiHome className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </button>

              {/* Back Button */}
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              {/* Refresh Button */}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                aria-label="Refresh work orders"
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
                onClick={handleNewWorkOrder}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-black hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
              >
                <FiPlus className="w-4 h-4" aria-hidden="true" />
                <span>New Work Order</span>
              </button>

              {/* Filter Dropdown */}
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
                        Delivery Date
                      </label>
                      <input
                        type="date"
                        value={deliveryDateFilter}
                        onChange={(e) => setDeliveryDateFilter(e.target.value)}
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
                        <span>Select Work Orders</span>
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
                      {selectionMode && selectedOrderKeys.length > 0
                        ? `Export Selected (${selectedOrderKeys.length}) CSV`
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
            className="mb-8 rounded-xl p-4 md:p-6 space-y-8 bg-white overflow-visible"
          >
            {/* 7-STEP PROGRESS BAR */}
            <div className="overflow-x-auto overflow-y-visible pt-1 pb-1 px-1">
              <div className="min-w-[660px] flex items-start justify-between">
                {STEPS.map((stepTitle, idx) => {
                  const isCompleted = idx < currentStep;
                  const isCurrent = idx === currentStep;
                  const isLast = idx === STEPS.length - 1;

                  return (
                    <div
                      key={stepTitle}
                      className="flex-1 flex flex-col items-center relative"
                    >
                      {/* Connector line to next step */}
                      {!isLast && (
                        <div
                          className={`absolute top-3.5 left-1/2 w-full h-[1.5px] ${
                            idx < currentStep ? 'bg-black' : 'bg-gray-200'
                          }`}
                        />
                      )}

                      {/* Step Circle */}
                      <button
                        type="button"
                        onClick={() => goToStep(idx)}
                        className={`relative z-10 flex items-center justify-center rounded-full text-xs font-semibold transition ${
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

                      {/* Step Label */}
                      <button
                        type="button"
                        onClick={() => goToStep(idx)}
                        className={`mt-1.5 px-1 text-center text-xs leading-tight text-black transition ${
                          isCurrent ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {stepTitle}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* STEP 1: Basic Information */}
            {currentStep === 0 && (
              <div>
                <h3 className={stepHeadingClass}>Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-6">
                  <div>
                    <label className={labelClass}>
                      Work Order Number: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Work Order Number"
                      value={form.work_order_number}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          work_order_number: toTitleCaseLive(e.target.value),
                        })
                      }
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
                    <label className={labelClass}>
                      Job Reference: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={7}
                      pattern="[A-Z]{3}-[0-9]{3}"
                      placeholder="AZQ-000"
                      value={form.job_reference}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          job_reference: formatJobReferenceInput(e.target.value),
                        })
                      }
                      className={`${inputClass} uppercase`}
                    />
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
                          sales_person: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Client Information */}
            {currentStep === 1 && (
              <div>
                <h3 className={stepHeadingClass}>Client Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                  <div>
                    <label className={labelClass}>
                      Client Name: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Client Name"
                      value={form.client_name}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          client_name: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Customer Name: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Customer Name"
                      value={form.customer_name}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          customer_name: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Mobile No: <RequiredStar />
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={12}
                      inputMode="numeric"
                      placeholder="0300-0000000"
                      value={form.mobile_no}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          mobile_no: formatMobileInput(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Phone No: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Phone No"
                      value={form.phone_no}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          phone_no: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Email: <RequiredStar />
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="Enter Email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Purchase Order Details */}
            {currentStep === 2 && (
              <div>
                <h3 className={stepHeadingClass}>Purchase Order Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-6">
                  <div>
                    <label className={labelClass}>
                      PO Number: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter PO Number"
                      value={form.po_number}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          po_number: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      PO Date: <RequiredStar />
                    </label>
                    <CustomDateInput
                      required
                      value={form.po_date}
                      onChange={(val) => setForm({ ...form, po_date: val })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      PO Value: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="decimal"
                      placeholder="Enter PO Value"
                      value={poValueDisplay}
                      onChange={(e) => {
                        const sanitized = sanitizeDecimalInput(e.target.value);
                        setPoValueDisplay(formatCommas(sanitized));
                        setForm({
                          ...form,
                          po_value:
                            sanitized === '' ? '' : parseCommaNumber(sanitized),
                        });
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Sales Delivery Date: <RequiredStar />
                    </label>
                    <CustomDateInput
                      required
                      value={form.sales_delivery_date}
                      onChange={(val) =>
                        setForm({ ...form, sales_delivery_date: val })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Expected Completion Date: <RequiredStar />
                    </label>
                    <CustomDateInput
                      required
                      value={form.expected_completion_date}
                      onChange={(val) =>
                        setForm({
                          ...form,
                          expected_completion_date: val,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Delivery Date: <RequiredStar />
                    </label>
                    <CustomDateInput
                      required
                      value={form.delivery_date}
                      onChange={(val) =>
                        setForm({ ...form, delivery_date: val })
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Products / Items + Pricing Summary */}
            {currentStep === 3 && (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className={stepHeadingClass}>Products / Items</h3>
                    <button
                      type="button"
                      onClick={addProduct}
                      aria-label="Add Item"
                      className="inline-flex items-center justify-center p-1 text-black hover:opacity-70 transition"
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
                    {form.products.map((product, index) => (
                      <div
                        key={product.id}
                        className="grid grid-cols-12 gap-4 items-end border-b border-gray-100 pb-4"
                      >
                        <div className="col-span-12 md:col-span-4">
                          <label className={labelClass}>
                            Description: <RequiredStar />
                          </label>
                          <input
                            type="text"
                            required
                            value={product.description}
                            onChange={(e) =>
                              handleProductDescriptionChange(
                                index,
                                e.target.value
                              )
                            }
                            className={inputClass}
                            placeholder="Enter Item Description"
                          />
                        </div>
                        <div className="col-span-4 md:col-span-2">
                          <label className={labelClass}>
                            Qty: <RequiredStar />
                          </label>
                          <input
                            type="text"
                            required
                            inputMode="decimal"
                            placeholder="Enter Qty"
                            value={
                              productDisplays[product.id]?.quantity ??
                              (product.quantity === '' ? '' : String(product.quantity))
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
                          <label className={labelClass}>
                            Unit: <RequiredStar />
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Enter Unit"
                            value={product.unit}
                            onChange={(e) =>
                              handleProductUnitChange(index, e.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="col-span-4 md:col-span-2">
                          <label className={labelClass}>
                            Unit Price: <RequiredStar />
                          </label>
                          <input
                            type="text"
                            required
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
                        <div className="col-span-6 md:col-span-2">
                          <label className={labelClass}>Amount:</label>
                          <input
                            type="text"
                            readOnly
                            placeholder="0.00"
                            value={formatCommas(product.amount, 2)}
                            className={`${inputClass} text-black`}
                          />
                        </div>
                        <div className="col-span-6 md:col-span-1 flex justify-end pb-2">
                          <button
                            type="button"
                            onClick={() => removeProduct(index)}
                            aria-label="Remove Item"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition"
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
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing Summary (Bottom Right) */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2">
                  <div className="flex items-center gap-2 pb-1">
                    <input
                      type="checkbox"
                      id="prices_include_gst"
                      checked={form.prices_include_gst}
                      onChange={(e) => handleIncludeGstChange(e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-black focus:ring-black accent-black"
                    />
                    <label
                      htmlFor="prices_include_gst"
                      className="text-base font-medium text-black"
                    >
                      Prices include GST
                    </label>
                  </div>

                  <div className="w-full sm:w-96 ml-auto bg-gray-50 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-base font-medium text-black shrink-0">
                        Subtotal
                      </label>
                      <input
                        type="text"
                        readOnly
                        placeholder="0.00"
                        value={formatCommas(form.subtotal, 2)}
                        className={`${inputClass} w-44 text-right py-1.5`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <label className="text-base font-medium text-black shrink-0">
                        GST
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        disabled={!form.prices_include_gst}
                        placeholder="Enter GST %"
                        value={form.prices_include_gst ? gstDisplay : ''}
                        onChange={(e) => handleGstInput(e.target.value)}
                        className={`${inputClass} w-44 text-right py-1.5`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <label className="text-base font-medium text-black shrink-0">
                        GST Amount
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        disabled={!form.prices_include_gst}
                        placeholder="0.00"
                        value={form.prices_include_gst ? totalGstDisplay : ''}
                        onChange={(e) => handleTotalGstInput(e.target.value)}
                        className={`${inputClass} w-44 text-right py-1.5`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1 border-t border-gray-200">
                      <label className="text-base font-bold text-black shrink-0">
                        Grand Total
                      </label>
                      <input
                        type="text"
                        readOnly
                        placeholder="0.00"
                        value={formatCommas(form.grand_total, 2)}
                        className={`${inputClass} w-44 text-right py-1.5 font-bold`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Terms & Delivery */}
            {currentStep === 4 && (
              <div>
                <h3 className={stepHeadingClass}>Terms & Delivery</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-6">
                  <div>
                    <label className={labelClass}>
                      Payment Type: <RequiredStar />
                    </label>
                    <select
                      required
                      value={form.payment_type}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          payment_type: e.target.value,
                          payment_type_other:
                            e.target.value === 'other'
                              ? form.payment_type_other
                              : '',
                        })
                      }
                      className={inputClass}
                    >
                      <option value="beforeDelivery">Before Delivery</option>
                      <option value="afterDelivery">After Delivery</option>
                      <option value="partialPayment">Partial Payment</option>
                      <option value="other">Other</option>
                    </select>
                    {form.payment_type === 'other' && (
                      <div className="mt-3">
                        <label className={labelClass}>
                          Other Payment Type Details: <RequiredStar />
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Enter Other Payment Type Details"
                          value={form.payment_type_other}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              payment_type_other: toTitleCaseLive(e.target.value),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      Delivery Method: <RequiredStar />
                    </label>
                    <select
                      required
                      value={form.delivery_method}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          delivery_method: e.target.value,
                          delivery_method_other:
                            e.target.value === 'other'
                              ? form.delivery_method_other
                              : '',
                        })
                      }
                      className={inputClass}
                    >
                      <option value="company">Company</option>
                      <option value="customer">Customer</option>
                      <option value="thirdParty">Third Party</option>
                      <option value="other">Other</option>
                    </select>
                    {form.delivery_method === 'other' && (
                      <div className="mt-3">
                        <label className={labelClass}>
                          Other Delivery Method Details: <RequiredStar />
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Enter Other Delivery Method Details"
                          value={form.delivery_method_other}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              delivery_method_other: toTitleCaseLive(
                                e.target.value
                              ),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      Warranty Period: <RequiredStar />
                    </label>
                    <select
                      required
                      value={form.warranty_period}
                      onChange={(e) =>
                        setForm({ ...form, warranty_period: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="1year">1 Year</option>
                      <option value="2years">2 Years</option>
                      <option value="5years">5 Years</option>
                      <option value="10years">10 Years</option>
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <label className={labelClass}>
                      Ship To: <RequiredStar />
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Enter Ship To Address"
                      value={form.ship_to}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          ship_to: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Payment Terms: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Payment Terms"
                      value={form.payment_terms}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          payment_terms: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Delivery Terms: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Delivery Terms"
                      value={form.delivery_terms}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          delivery_terms: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Authorized By: <RequiredStar />
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter Authorized By"
                      value={form.authorized_by}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          authorized_by: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: Scanned Documents */}
            {currentStep === 5 && (
              <div>
                <h3 className={stepHeadingClass}>Scanned Documents</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DocumentUpload
                    label="Customer PO Copy"
                    field="customer_po_copy"
                    required
                  />
                  <DocumentUpload
                    label="Approved Shop Drawing"
                    field="approved_shop_drawing"
                  />
                  <DocumentUpload
                    label="Technical Specifications"
                    field="technical_specifications"
                  />
                  <DocumentUpload
                    label="Quotation with Final Price"
                    field="quotation_with_final_price"
                  />
                  <DocumentUpload label="Component List" field="component_list" />
                </div>
              </div>
            )}

            {/* STEP 7: Additional Details */}
            {currentStep === 6 && (
              <div>
                <h3 className={stepHeadingClass}>Additional Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                  <div className="flex items-center gap-3 pt-6">
                    <input
                      type="checkbox"
                      id="shop_drawing_approval"
                      checked={form.shop_drawing_approval}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          shop_drawing_approval: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-black focus:ring-black accent-black"
                    />
                    <label
                      htmlFor="shop_drawing_approval"
                      className="text-base font-medium text-black"
                    >
                      Shop Drawing Approved
                    </label>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Shop Drawing Approval Date:
                    </label>
                    <CustomDateInput
                      value={form.shop_drawing_approval_date}
                      onChange={(val) =>
                        setForm({
                          ...form,
                          shop_drawing_approval_date: val,
                        })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>Special Instructions:</label>
                    <textarea
                      rows={3}
                      value={form.special_instructions}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          special_instructions: toTitleCaseLive(e.target.value),
                        })
                      }
                      className={`${inputClass} resize-none`}
                      placeholder="Enter Special Instructions"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={currentStep === 0 || loading}
                className="bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
              >
                &lt; Previous
              </button>

              {currentStep < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer"
                >
                  Next &gt;
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-transparent border-0 p-0 text-black text-lg font-semibold hover:opacity-70 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <span className="inline-block h-5 w-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {editingOrder ? 'Update Work Order >' : 'Create Work Order >'}
                    </span>
                  )}
                </button>
              )}
            </div>
          </form>
        )}

        {/* ===================== ORDERS TABLE ===================== */}
        {!showForm && (
          <>
            {selectionMode && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black bg-gray-50 px-4 py-2.5 text-sm">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-black">
                    {selectedOrderKeys.length} selected
                  </span>
                  {filteredOrders.length > 0 && (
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
                    disabled={selectedOrderKeys.length === 0 || bulkDeleting}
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

            {filteredOrders.length > 0 ? (
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                  <thead className="bg-gray-50 text-black font-semibold">
                    <tr>
                      {selectionMode && (
                        <th className="px-2.5 py-3 w-10 text-center">
                          <input
                            type="checkbox"
                            aria-label="Select all work orders"
                            checked={allFilteredSelected}
                            onChange={handleToggleSelectAll}
                            className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
                          />
                        </th>
                      )}
                      {visibleColumns.map((col) => renderHeaderCell(col))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white text-black">
                    {filteredOrders.map((order, index) => {
                      const orderKey = getOrderKey(order);
                      const isDeleting = deletingId === orderKey;
                      const isSelected = selectedOrderKeys.includes(orderKey);

                      return (
                        <tr
                          key={orderKey}
                          className={`hover:bg-gray-50 transition ${
                            isSelected ? 'bg-gray-50' : ''
                          }`}
                        >
                          {selectionMode && (
                            <td className="px-2.5 py-3 text-center">
                              <input
                                type="checkbox"
                                aria-label={`Select work order ${order.work_order_number}`}
                                checked={isSelected}
                                onChange={() => handleToggleSelectOrder(orderKey)}
                                className="h-4 w-4 rounded border-gray-300 accent-black cursor-pointer"
                              />
                            </td>
                          )}
                          {visibleColumns.map((col) =>
                            renderBodyCell(col, order, index, isDeleting)
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-2">
                  <Image
                    src="/no-image.png"
                    alt="No work orders"
                    fill
                    sizes="256px"
                    className="object-contain"
                    priority
                  />
                </div>
                <p className="text-lg font-semibold text-black text-center">
                  No work orders found
                </p>
                <p className="text-sm text-gray-500 text-center mt-1">
                  Click &quot;+ New Work Order&quot; to create one.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}