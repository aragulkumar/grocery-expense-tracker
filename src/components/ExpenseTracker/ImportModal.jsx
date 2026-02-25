import { useState, useRef, useCallback } from 'react';
import { X, Upload, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { parseCSV } from '../../utils/csvImport';
import { CATEGORIES } from '../../constants/itemCategories';
import { format } from 'date-fns';

const today = format(new Date(), 'yyyy-MM-dd');
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CHUNK_SIZE = 50;

export default function ImportModal({ onImport, onClose }) {
    const [stage, setStage] = useState('upload');
    const [dragging, setDragging] = useState(false);
    const [rows, setRows] = useState([]);
    const [skipped, setSkipped] = useState([]);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [imported, setImported] = useState(0);
    const fileRef = useRef();

    const handleFile = useCallback(async (file) => {
        if (!file.name.endsWith('.csv')) { setError('Please upload a .csv file.'); return; }
        setError('');
        try {
            const text = await file.text();
            const { rows: parsed, skipped: skip } = parseCSV(text);
            setRows(parsed.map(r => ({ ...r, category: r.category || 'Food and Grocery', date: r.date || today })));
            setSkipped(skip);
            setStage('preview');
        } catch { setError('Failed to parse CSV. Please check the file format.'); }
    }, []);

    const handleDrop = useCallback(e => {
        e.preventDefault(); setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    }, [handleFile]);

    const updateRow = (idx, field, value) => setRows(prev => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));
    const removeRow = (idx) => setRows(prev => prev.filter((_, i) => i !== idx));

    const handleImport = async () => {
        const valid = rows.filter(r => r.item?.trim() && parseFloat(r.amount) > 0);
        if (!valid.length) { setError('No valid rows to import.'); return; }
        setStage('importing'); setProgress(0);
        const toSave = valid.map(r => {
            const d = new Date(r.date || today);
            return { ...r, amount: parseFloat(r.amount), day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear(), date: `${d.getDate()}-${monthNames[d.getMonth()]}-${d.getFullYear()}`, imageUrl: '' };
        });
        let done = 0;
        for (let i = 0; i < toSave.length; i += CHUNK_SIZE) {
            await onImport(toSave.slice(i, i + CHUNK_SIZE));
            done += Math.min(CHUNK_SIZE, toSave.length - i);
            setProgress(Math.round((done / toSave.length) * 100));
            setImported(done);
        }
        setStage('done');
    };

    return (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="rounded-3xl w-full max-w-3xl shadow-xl fade-in overflow-hidden"
                style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                {/* Header */}
                <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <h3 className="font-serif text-lg text-sidebar dark:text-white">Import CSV</h3>
                    <button onClick={onClose} className="btn-icon" style={{ color: 'var(--text-muted-color)' }}><X className="w-5 h-5" /></button>
                </div>

                <div className="p-6">
                    {/* Upload stage */}
                    {stage === 'upload' && (
                        <div className="space-y-4">
                            {/* Format guide */}
                            <div className="rounded-2xl p-4 text-xs" style={{ backgroundColor: 'var(--table-header-bg)', border: '1px solid var(--border-color)' }}>
                                <p className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Expected CSV columns:</p>
                                <p style={{ color: 'var(--text-muted-color)' }}>date, item, amount, category, notes (any order). Date formats: DD-Mon-YYYY, DD/MM/YYYY, YYYY-MM-DD</p>
                            </div>
                            {error && <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-xl px-3 py-2">{error}</div>}
                            <div
                                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileRef.current?.click()}
                                className="border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 py-14 cursor-pointer transition-all"
                                style={{ borderColor: dragging ? '#f5c842' : 'var(--border-color)', backgroundColor: dragging ? 'rgba(245,200,66,0.05)' : '' }}>
                                <Upload className="w-10 h-10 text-accent" />
                                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Drop CSV file here or click to browse</p>
                                <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
                            </div>
                        </div>
                    )}

                    {/* Preview stage */}
                    {stage === 'preview' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{rows.length} rows ready to import</p>
                                {skipped.length > 0 && (
                                    <div className="flex items-center gap-1.5 text-xs text-amber-500">
                                        <AlertCircle className="w-3.5 h-3.5" />{skipped.length} row(s) skipped
                                    </div>
                                )}
                            </div>
                            {error && <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-xl px-3 py-2">{error}</div>}

                            <div className="max-h-64 overflow-y-auto rounded-2xl border" style={{ borderColor: 'var(--border-color)' }}>
                                <table className="w-full min-w-[600px] text-xs">
                                    <thead style={{ backgroundColor: 'var(--table-header-bg)' }}>
                                        <tr>
                                            {['Date', 'Item', 'Amount', 'Category', ''].map(h => (
                                                <th key={h} className="table-header px-3 py-2 text-left">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, idx) => (
                                            <tr key={idx} style={{ borderTop: '1px solid var(--border-color)' }}>
                                                <td className="px-2 py-1.5"><input type="date" value={row.date} onChange={e => updateRow(idx, 'date', e.target.value)} className="input-base py-1 text-xs w-32" /></td>
                                                <td className="px-2 py-1.5"><input value={row.item || ''} onChange={e => updateRow(idx, 'item', e.target.value)} className="input-base py-1 text-xs w-28" /></td>
                                                <td className="px-2 py-1.5"><input type="number" value={row.amount || ''} onChange={e => updateRow(idx, 'amount', e.target.value)} className="input-base py-1 text-xs w-20" /></td>
                                                <td className="px-2 py-1.5">
                                                    <select value={row.category} onChange={e => updateRow(idx, 'category', e.target.value)} className="input-base py-1 text-xs w-36">
                                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-2 py-1.5">
                                                    <button onClick={() => removeRow(idx)} className="text-red-400 hover:text-red-600"><X className="w-3.5 h-3.5" /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                                <button onClick={handleImport} className="btn-primary flex-1">Import {rows.length} Rows</button>
                            </div>
                        </div>
                    )}

                    {/* Importing */}
                    {stage === 'importing' && (
                        <div className="py-12 space-y-5">
                            <div className="flex items-center gap-3">
                                <Loader2 className="w-6 h-6 text-accent animate-spin flex-shrink-0" />
                                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Importing {imported} rows…</p>
                            </div>
                            <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-color)' }}>
                                <div className="progress-bar" style={{ width: `${progress}%` }} />
                            </div>
                        </div>
                    )}

                    {/* Done */}
                    {stage === 'done' && (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                            <CheckCircle2 className="w-14 h-14 text-green-500" />
                            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{imported} expenses imported!</p>
                            <button onClick={onClose} className="btn-primary px-8">Done</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
