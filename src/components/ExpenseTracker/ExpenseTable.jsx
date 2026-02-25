import { useState, useMemo } from 'react';
import { Search, Download, Pencil, Trash2, ExternalLink, Upload, ChevronUp, ChevronDown } from 'lucide-react';
import { CATEGORIES } from '../../constants/itemCategories';
import { exportToCSV } from '../../utils/csvExport';

const MONTHS = [
    { value: '', label: 'All Months' },
    { value: '1', label: 'January' }, { value: '2', label: 'February' },
    { value: '3', label: 'March' }, { value: '4', label: 'April' },
    { value: '5', label: 'May' }, { value: '6', label: 'June' },
    { value: '7', label: 'July' }, { value: '8', label: 'August' },
    { value: '9', label: 'September' }, { value: '10', label: 'October' },
    { value: '11', label: 'November' }, { value: '12', label: 'December' },
];

export default function ExpenseTable({ expenses, onEdit, onDelete, onImport }) {
    const [search, setSearch] = useState('');
    const [monthFilter, setMonthFilter] = useState(String(new Date().getMonth() + 1));
    const [categoryFilter, setCategoryFilter] = useState('');
    const [sortField, setSortField] = useState('date');
    const [sortDir, setSortDir] = useState('desc');
    const [deletingId, setDeletingId] = useState(null);

    const filtered = useMemo(() => {
        let list = [...expenses];
        if (search) list = list.filter(e => e.item?.toLowerCase().includes(search.toLowerCase()));
        if (monthFilter) list = list.filter(e => String(e.month) === monthFilter);
        if (categoryFilter) list = list.filter(e => e.category === categoryFilter);
        list.sort((a, b) => {
            let va, vb;
            if (sortField === 'date') {
                va = `${a.year}${String(a.month).padStart(2, '0')}${String(a.day).padStart(2, '0')}`;
                vb = `${b.year}${String(b.month).padStart(2, '0')}${String(b.day).padStart(2, '0')}`;
            } else if (sortField === 'amount') { va = a.amount; vb = b.amount; }
            else { va = a[sortField] || ''; vb = b[sortField] || ''; }
            if (va < vb) return sortDir === 'asc' ? -1 : 1;
            if (va > vb) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });
        return list;
    }, [expenses, search, monthFilter, categoryFilter, sortField, sortDir]);

    const totalAmount = useMemo(() => filtered.reduce((s, e) => s + (e.amount || 0), 0), [filtered]);

    const toggleSort = (field) => {
        if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('desc'); }
    };
    const SortIcon = ({ field }) => sortField !== field ? null :
        sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this expense?')) return;
        setDeletingId(id);
        await onDelete(id);
        setDeletingId(null);
    };

    return (
        <div className="card">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>All Expenses</h3>
                <div className="flex gap-2">
                    <button onClick={onImport}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl transition-all"
                        style={{ backgroundColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
                        <Upload className="w-3.5 h-3.5" />Import CSV
                    </button>
                    <button onClick={() => exportToCSV(filtered)}
                        className="flex items-center gap-1.5 text-xs font-medium text-sidebar dark:text-sidebar bg-accent/20 hover:bg-accent/30 px-3 py-2 rounded-xl transition-all">
                        <Download className="w-3.5 h-3.5" />Export CSV
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted-color)' }} />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search item…" className="input-base pl-9" />
                </div>
                <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)} className="input-base">
                    {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="input-base">
                    <option value="">All Categories</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: 'var(--border-color)' }}>
                <table className="w-full min-w-[640px]">
                    <thead style={{ backgroundColor: 'var(--table-header-bg)' }}>
                        <tr>
                            <th className="table-header px-4 py-3 text-left cursor-pointer select-none" onClick={() => toggleSort('date')}>
                                <span className="flex items-center gap-1">Date<SortIcon field="date" /></span>
                            </th>
                            <th className="table-header px-4 py-3 text-left cursor-pointer select-none" onClick={() => toggleSort('item')}>
                                <span className="flex items-center gap-1">Item<SortIcon field="item" /></span>
                            </th>
                            <th className="table-header px-4 py-3 text-left">Category</th>
                            <th className="table-header px-4 py-3 text-right cursor-pointer select-none" onClick={() => toggleSort('amount')}>
                                <span className="flex items-center gap-1 justify-end">Amount<SortIcon field="amount" /></span>
                            </th>
                            <th className="table-header px-4 py-3 text-center">Bill</th>
                            <th className="table-header px-4 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-12 text-center text-sm" style={{ color: 'var(--text-muted-color)' }}>
                                    No expenses found. Try adjusting the filters.
                                </td>
                            </tr>
                        ) : filtered.map(exp => (
                            <tr key={exp.id} className="transition-colors"
                                style={{ borderTop: '1px solid var(--border-color)' }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--table-hover-bg)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}>
                                <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: 'var(--text-muted-color)' }}>{exp.date}</td>
                                <td className="px-4 py-3">
                                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{exp.item}</p>
                                    {exp.notes && <p className="text-xs" style={{ color: 'var(--text-muted-color)' }}>{exp.notes}</p>}
                                </td>
                                <td className="px-4 py-3">
                                    <span className="text-xs font-medium px-2 py-1 rounded-lg"
                                        style={{ backgroundColor: 'var(--border-color)', color: 'var(--text-muted-color)' }}>
                                        {exp.category}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-sm font-semibold text-right whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                                    ₹{exp.amount?.toLocaleString('en-IN')}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {exp.imageUrl ? (
                                        <a href={exp.imageUrl} target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-xs text-blue-500 hover:text-blue-400">
                                            <ExternalLink className="w-3.5 h-3.5" />View
                                        </a>
                                    ) : <span className="text-xs" style={{ color: 'var(--border-color)' }}>—</span>}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                        <button onClick={() => onEdit(exp)} className="btn-icon" style={{ color: 'var(--text-muted-color)' }}
                                            onMouseEnter={e => e.currentTarget.style.color = '#3b82f6'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted-color)'}>
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleDelete(exp.id)} disabled={deletingId === exp.id}
                                            className="btn-icon" style={{ color: 'var(--text-muted-color)' }}
                                            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted-color)'}>
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mt-4 pt-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <p className="text-sm" style={{ color: 'var(--text-muted-color)' }}>{filtered.length} record{filtered.length !== 1 ? 's' : ''}</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Total: ₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </p>
            </div>
        </div>
    );
}
