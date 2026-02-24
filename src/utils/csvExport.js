import { format } from 'date-fns';

/**
 * Export an array of expense objects to a CSV file download.
 * @param {Array} expenses
 */
export function exportToCSV(expenses) {
    if (!expenses.length) return;

    const headers = ['Date', 'Item', 'Category', 'Amount', 'Notes', 'Bill Image URL'];
    const rows = expenses.map(e => [
        e.date || '',
        `"${(e.item || '').replace(/"/g, '""')}"`,
        e.category || '',
        e.amount ?? '',
        `"${(e.notes || '').replace(/"/g, '""')}"`,
        e.imageUrl || '',
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(r => r.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}
