import { parse, isValid } from 'date-fns';
import { getCategoryForItem } from '../constants/itemCategories';

const DATE_FORMATS = ['dd-MM-yyyy', 'yyyy-MM-dd', 'MM/dd/yyyy', 'd-MMM-yyyy', 'dd/MM/yyyy'];

function parseDate(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    for (const fmt of DATE_FORMATS) {
        const parsed = parse(trimmed, fmt, new Date());
        if (isValid(parsed)) return parsed;
    }
    // Try native Date as fallback
    const d = new Date(trimmed);
    if (isValid(d)) return d;
    return null;
}

function findColumn(headers, candidates) {
    for (const c of candidates) {
        const idx = headers.findIndex(h => h.toLowerCase().trim() === c.toLowerCase());
        if (idx !== -1) return idx;
    }
    return -1;
}

/**
 * Parse CSV text into expense rows.
 * @param {string} text - Raw CSV file content
 * @returns {{ rows: Array, skipped: Array }}
 */
export function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return { rows: [], skipped: [] };

    const headers = lines[0].split(',');

    const itemIdx = findColumn(headers, ['item', 'description', 'name', 'particulars']);
    const amountIdx = findColumn(headers, ['amount', 'amt', 'price', 'cost', 'total']);
    const dateIdx = findColumn(headers, ['date']);
    const categoryIdx = findColumn(headers, ['category', 'cat']);
    const notesIdx = findColumn(headers, ['notes', 'note', 'remarks']);

    if (itemIdx === -1 || amountIdx === -1) {
        return {
            rows: [],
            skipped: [{ reason: 'Could not detect required columns (item, amount) in CSV header.' }],
        };
    }

    const rows = [];
    const skipped = [];

    for (let i = 1; i < lines.length; i++) {
        // Handle quoted commas in CSV
        const cols = lines[i].match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$|^(?=,))/g) || lines[i].split(',');
        const get = idx => (idx >= 0 && idx < cols.length ? cols[idx].replace(/^"|"$/g, '').trim() : '');

        const item = get(itemIdx);
        const rawAmount = get(amountIdx);
        const amount = parseFloat(rawAmount);

        if (!item) {
            skipped.push({ line: i + 1, reason: 'Empty item name' });
            continue;
        }
        if (isNaN(amount) || amount <= 0) {
            skipped.push({ line: i + 1, item, reason: `Invalid amount: "${rawAmount}"` });
            continue;
        }

        const dateObj = parseDate(get(dateIdx));
        const today = new Date();
        const effectiveDate = dateObj || today;

        const day = effectiveDate.getDate();
        const month = effectiveDate.getMonth() + 1;
        const year = effectiveDate.getFullYear();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const dateStr = `${day}-${monthNames[month - 1]}-${year}`;

        const category = get(categoryIdx) || getCategoryForItem(item) || 'Food and Grocery';
        const notes = get(notesIdx);

        rows.push({ item, amount, date: dateStr, day, month, year, category, notes, imageUrl: '' });
    }

    return { rows, skipped };
}
