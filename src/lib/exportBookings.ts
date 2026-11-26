import writeXlsxFile from 'write-excel-file/browser';
import type { BookingRecord, BookingStatus } from '../data/wkData.ts';

export function formatBookingStatusLabel(status: BookingStatus): string {
  switch (status) {
    case 'pending':
      return 'New';
    case 'confirmed':
      return 'Confirmed';
    case 'dispatched':
      return 'Dispatched';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return String(status);
  }
}

function formatTimestampValue(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    try {
      const date = (value as { toDate: () => Date }).toDate();
      return date.toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }
  return '';
}

interface ExportBookingRow {
  reference: string;
  status: string;
  priority: string;
  service: string;
  bookingDate: string;
  arrivalWindow: string;
  customerName: string;
  phone: string;
  email: string;
  postcode: string;
  address: string;
  notes: string;
  propertySummary: string;
  etaMinutes: string;
  etaWindow: string;
  etaOrigin: string;
  etaDistance: string;
  engineerNote: string;
  dispatchedAt: string;
  createdAt: string;
}

const EXPORT_COLUMNS: Array<{
  key: keyof ExportBookingRow;
  header: string;
  width: number;
}> = [
  { key: 'reference', header: 'Booking Reference', width: 18 },
  { key: 'status', header: 'Status', width: 14 },
  { key: 'priority', header: 'Priority', width: 16 },
  { key: 'service', header: 'Service', width: 34 },
  { key: 'bookingDate', header: 'Booking Date', width: 14 },
  { key: 'arrivalWindow', header: 'Arrival Window', width: 22 },
  { key: 'customerName', header: 'Customer Name', width: 22 },
  { key: 'phone', header: 'Phone', width: 18 },
  { key: 'email', header: 'Email', width: 28 },
  { key: 'postcode', header: 'Postcode', width: 12 },
  { key: 'address', header: 'Address', width: 30 },
  { key: 'notes', header: 'Customer Job Notes', width: 36 },
  { key: 'propertySummary', header: 'Property / Boiler Details', width: 28 },
  { key: 'etaMinutes', header: 'Live ETA (Mins)', width: 16 },
  { key: 'etaWindow', header: 'ETA Window', width: 24 },
  { key: 'etaOrigin', header: 'Dispatch Origin', width: 24 },
  { key: 'etaDistance', header: 'Route Distance', width: 16 },
  { key: 'engineerNote', header: 'Engineer Note', width: 30 },
  { key: 'dispatchedAt', header: 'Dispatched At', width: 22 },
  { key: 'createdAt', header: 'Created At', width: 20 },
];

function mapBookingToExportRow(booking: BookingRecord): ExportBookingRow {
  return {
    reference: booking.reference || '',
    status: formatBookingStatusLabel(booking.status),
    priority: booking.isUrgent ? 'Urgent 2-Hour' : 'Standard',
    service: booking.serviceName || '',
    bookingDate: booking.date || '',
    arrivalWindow: booking.slotLabel || '',
    customerName: booking.customerName || '',
    phone: booking.phone || '',
    email: booking.email || '',
    postcode: booking.postcode || '',
    address: booking.addressLine || '',
    notes: booking.notes || '',
    propertySummary: booking.propertySummary || '',
    etaMinutes: typeof booking.etaMinutes === 'number' ? String(booking.etaMinutes) : '',
    etaWindow: booking.etaWindow || '',
    etaOrigin: booking.etaOrigin || '',
    etaDistance: booking.etaDistanceText || '',
    engineerNote: booking.engineerNote || '',
    dispatchedAt: booking.dispatchedAt ? formatTimestampValue(booking.dispatchedAt) : '',
    createdAt: formatTimestampValue(booking.createdAt),
  };
}

function getDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Escapes CSV cell values and neutralizes spreadsheet formula prefixes (=, +, -, @).
 */
function escapeCsvCell(rawValue: string): string {
  const trimmedStart = rawValue.replace(/^[\t\r\n]+/, '');
  const safeValue = /^[=+\-@]/.test(trimmedStart) ? `'${rawValue}` : rawValue;
  if (/[",\r\n]/.test(safeValue)) {
    return `"${safeValue.replace(/"/g, '""')}"`;
  }
  return safeValue;
}

export function exportBookingsToCsv(bookings: BookingRecord[]): void {
  const rows = bookings.map(mapBookingToExportRow);
  const headerLine = EXPORT_COLUMNS.map((c) => escapeCsvCell(c.header)).join(',');
  const dataLines = rows.map((row) =>
    EXPORT_COLUMNS.map((col) => escapeCsvCell(row[col.key])).join(',')
  );

  // Prefix UTF-8 BOM so Excel opens £, en-dashes, and UK characters cleanly
  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `WK-Heating-Bookings-${getDateStamp()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function exportBookingsToExcel(bookings: BookingRecord[]): Promise<void> {
  const rows = bookings.map(mapBookingToExportRow);
  const columns = EXPORT_COLUMNS.map((col) => ({
    width: col.width,
    header: {
      value: col.header,
      type: String,
      backgroundColor: '#090B0F',
      color: '#FFFFFF',
      fontWeight: 'bold' as const,
    },
    cell: (row: ExportBookingRow) => ({
      value: row[col.key],
      type: String,
    }),
  }));

  await writeXlsxFile(rows, {
    sheet: 'WK Bookings',
    columns,
  }).toFile(`WK-Heating-Bookings-${getDateStamp()}.xlsx`);
}
