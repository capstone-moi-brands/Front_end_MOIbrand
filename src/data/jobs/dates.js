const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_PARSE_MAP = {
  jan: '01', januari: '01',
  feb: '02', februari: '02',
  mar: '03', maret: '03',
  apr: '04', april: '04',
  mei: '05', may: '05',
  jun: '06', juni: '06',
  jul: '07', juli: '07',
  agu: '08', ags: '08', agustus: '08', aug: '08',
  sep: '09', september: '09',
  okt: '10', oktober: '10', oct: '10',
  nov: '11', november: '11',
  des: '12', desember: '12', dec: '12',
};

function toLocalISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return toLocalISODate(new Date());
}

export function addDaysISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toLocalISODate(date);
}

export function formatIndoDate(isoStr) {
  if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return '';
  const [y, m, d] = isoStr.split('-');
  const monthIdx = Number(m) - 1;
  if (monthIdx < 0 || monthIdx > 11) return isoStr;
  return `${Number(d)} ${MONTH_SHORT_ID[monthIdx]} ${y}`;
}

export function parseIndoDateToISO(str) {
  if (!str) return '';
  const trimmed = String(str).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parts = trimmed.split(/\s+/);
  if (parts.length === 3) {
    const day = String(Number(parts[0])).padStart(2, '0');
    const month = MONTH_PARSE_MAP[parts[1].toLowerCase()];
    const year = parts[2];
    if (/^\d{2}$/.test(day) && month && /^\d{4}$/.test(year)) {
      return `${year}-${month}-${day}`;
    }
  }
  return '';
}

