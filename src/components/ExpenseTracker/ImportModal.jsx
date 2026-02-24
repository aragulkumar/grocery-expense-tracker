import { useState, useRef, useCallback } from 'react';
import { X, Upload, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { parseCSV } from '../../utils/csvImport';
import { CATEGORIES } from '../../constants/itemCategories';

export default function ImportModal({ onImport, onClose }) {
    const [step, setStep] = useState('upload'); // upload | preview | importing | done
    const [dragOver, setDragOver] = useState(false);
    const [rows, setRows] = useState([]);
    const [skipped, setSkipped] = useState([]);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');
    const fileRef = useRef();

    const processFile = useCallback((file) => {
        if (!file.name.endsWith('.csv')) return setError('Please upload a .csv file.');
        setError('');
        const reader = new FileReader();
        reader.onload = e => {
            const { rows: parsed, skipped: sk } = parseCSV(e.target.result);
            if (parsed.length === 0 && sk.length > 0 && sk[0].reason?.includes('columns')) {
                return setError(sk[0].reason);
            }
            setRows(parsed.map((r, i) => ({ ...r, _id: i })));
            setSkipped(sk);
            setStep('preview');
        };
        reader.readAsText(file);
    }, []);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const handleImport = async () => {
        setStep('importing');
        setProgress(0);
        const total = rows.length;
        const chunks = [];
        for (let i = 0; i < total; i += 5) chunks.push(rows.slice(i, i + 5));

        let done = 0;
        for (const chunk of chunks) {
            await onImport(chunk);
            done += chunk.length;
            setProgress(Math.round((done / total) * 100));
        }
        setStep('done');
    };

    const updateRow = (id, field, value) => {
        setRows(prev => prev.map(r => r._id === id ? { ...r, [field]: value } : r));
    };

    return (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bg-white rounded-3xl w-full max-w-3xl shadow-xl fade-in p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-serif text-xl text-sidebar">Import CSV</h3>
                    <button onClick={onClose} className="btn-icon text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm rounded-xl px-3 py-2 mb-4">{error}</div>
                )}

                {step === 'upload' && (
                    <>
                        {/* Format guide */}
                        <div className="bg-gray-50 rounded-2xl p-4 mb-4 text-xs text-gray-600">
                            <p className="font-semibold text-gray-700 mb-2">Expected CSV format:</p>
                            <code className="block bg-white rounded-xl p-3 text-gray-500 leading-relaxed">
                                Date,Item,Category,Amount,Notes<br />
                                23-02-2026,Petrol,Commute,500,Monthly fill<br />
                                22-02-2026,Mango,Fitness,89.25,
                            </code>
                            <p className="mt-2 text-gray-500">Auto-detects: item/description/name, amount/price/cost, date, category, notes</p>
                        </div>

                        <div
                            onDrop={handleDrop}
                            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onClick={() => fileRef.current?.click()}
                            className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-200
                ${dragOver ? 'border-accent bg-accent/5' : 'border-gray-200 hover:border-accent hover:bg-gray-50'}`}
                        >
                            <Upload className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                            <p className="font-medium text-gray-700">Drop your CSV file here</p>
                            <p className="text-sm text-muted mt-1">or click to browse</p>
                            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => processFile(e.target.files[0])} />
                        </div>
                    </>
                )}

                {step === 'preview' && (
                    <>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-sm text-muted"><strong className="text-gray-800">{rows.length}</strong> rows ready to import</p>
                            {skipped.length > 0 && (
                                <p className="text-xs text-amber-600 flex items-center gap-1">
                                    <AlertTriangle className="w-3.5 h-3.5" /> {skipped.length} row{skipped.length > 1 ? 's' : ''} skipped
                                </p>
                            )}
                        </div>

                        {skipped.length > 0 && (
                            <div className="bg-amber-50 rounded-xl p-3 mb-3 text-xs text-amber-700 space-y-1">
                                {skipped.map((s, i) => (
                                    <p key={i}>{s.line ? `Line ${s.line}` : ''}{s.item ? ` (${s.item})` : ''}: {s.reason}</p>
                                ))}
                            </div>
                        )}

                        <div className="overflow-x-auto rounded-2xl border border-gray-100 mb-4">
                            <table className="w-full min-w-[640px]">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="table-header px-3 py-2.5 text-left">Date</th>
                                        <th className="table-header px-3 py-2.5 text-left">Item</th>
                                        <th className="table-header px-3 py-2.5 text-left">Category</th>
                                        <th className="table-header px-3 py-2.5 text-right">Amount</th>
                                        <th className="table-header px-3 py-2.5 text-left">Notes</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {rows.map(row => (
                                        <tr key={row._id} className="hover:bg-gray-50/50">
                                            <td className="px-3 py-2 text-xs text-gray-600">{row.date}</td>
                                            <td className="px-3 py-2">
                                                <input
                                                    className="input-base text-xs py-1"
                                                    value={row.item}
                                                    onChange={e => updateRow(row._id, 'item', e.target.value)}
                                                />
                                            </td>
                                            <td className="px-3 py-2">
                                                <select
                                                    className="input-base text-xs py-1"
                                                    value={row.category}
                                                    onChange={e => updateRow(row._id, 'category', e.target.value)}
                                                >
                                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                            </td>
                                            <td className="px-3 py-2 text-right">
                                                <input
                                                    className="input-base text-xs py-1 text-right w-24"
                                                    type="number"
                                                    value={row.amount}
                                                    onChange={e => updateRow(row._id, 'amount', parseFloat(e.target.value))}
                                                />
                                            </td>
                                            <td className="px-3 py-2 text-xs text-gray-500">{row.notes || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => setStep('upload')} className="btn-secondary">Back</button>
                            <button onClick={handleImport} className="btn-primary flex-1">
                                Import {rows.length} Expense{rows.length !== 1 ? 's' : ''}
                            </button>
                        </div>
                    </>
                )}

                {step === 'importing' && (
                    <div className="text-center py-10">
                        <Loader2 className="w-10 h-10 text-accent animate-spin mx-auto mb-4" />
                        <p className="font-medium text-gray-700 mb-4">Importing expenses…</p>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div className="progress-bar" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="text-sm text-muted mt-2">{progress}% complete</p>
                    </div>
                )}

                {step === 'done' && (
                    <div className="text-center py-12">
                        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <p className="font-semibold text-gray-800 text-lg">Import complete!</p>
                        <p className="text-sm text-muted mt-1 mb-6">{rows.length} expense{rows.length !== 1 ? 's' : ''} added successfully</p>
                        <button onClick={onClose} className="btn-primary">Done</button>
                    </div>
                )}
            </div>
        </div>
    );
}
