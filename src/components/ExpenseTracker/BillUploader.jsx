import { useState, useRef, useCallback } from 'react';
import { X, Upload, Loader2, Edit3, CheckCircle2, ScanLine } from 'lucide-react';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { extractItemsFromBill } from '../../utils/gemini';
import { getCategoryForItem, CATEGORIES } from '../../constants/itemCategories';
import Tesseract from 'tesseract.js';
import { format } from 'date-fns';

const today = format(new Date(), 'yyyy-MM-dd');
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function BillUploader({ onItemsConfirmed, onClose }) {
    const [stage, setStage] = useState('upload'); // upload | processing | review | saving | done
    const [dragging, setDragging] = useState(false);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);
    const fileRef = useRef();

    const processFile = async (file) => {
        if (!file.type.startsWith('image/')) { setError('Please upload an image file.'); return; }
        setPreview(URL.createObjectURL(file));
        setStage('processing'); setError('');

        // Convert to base64
        const base64 = await new Promise((res, rej) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result.split(',')[1]);
            reader.onerror = rej;
            reader.readAsDataURL(file);
        });

        let extractedItems = [];
        let cloudUrl = '';

        try {
            const [cloudResult, geminiResult] = await Promise.allSettled([
                uploadToCloudinary(file),
                extractItemsFromBill(base64, file.type),
            ]);
            if (cloudResult.status === 'fulfilled') cloudUrl = cloudResult.value;
            if (geminiResult.status === 'fulfilled' && geminiResult.value?.length > 0) {
                extractedItems = geminiResult.value;
            }
        } catch { /* fall through to Tesseract */ }

        // Tesseract fallback
        if (extractedItems.length === 0) {
            try {
                const { data: { text } } = await Tesseract.recognize(file, 'eng');
                const lines = text.split('\n').filter(l => l.trim());
                lines.forEach(line => {
                    const match = line.match(/(.+?)\s+(\d+(?:\.\d{1,2})?)/);
                    if (match) {
                        const name = match[1].trim();
                        const amount = parseFloat(match[2]);
                        if (name && !isNaN(amount) && amount > 0) extractedItems.push({ item: name, amount });
                    }
                });
            } catch { setError('Could not extract items. Try a clearer image.'); }
        }

        if (extractedItems.length === 0) {
            setError('No items found. Please review manually or try another image.');
            extractedItems = [{ item: '', amount: '', category: 'Food and Grocery', date: today, imageUrl: cloudUrl }];
        }

        const dated = extractedItems.map(it => ({
            ...it,
            category: it.category || getCategoryForItem(it.item),
            date: today,
            imageUrl: cloudUrl,
        }));
        setItems(dated);
        setStage('review');
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault(); setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    }, []);

    const updateItem = (idx, field, value) => {
        setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: value } : it));
    };
    const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));
    const addItem = () => setItems(prev => [...prev, { item: '', amount: '', category: 'Food and Grocery', date: today, imageUrl: '' }]);

    const handleSave = async () => {
        const valid = items.filter(it => it.item.trim() && parseFloat(it.amount) > 0);
        if (valid.length === 0) { setError('Add at least one valid item.'); return; }
        setStage('saving');
        const toSave = valid.map(it => {
            const d = new Date(it.date || today);
            return { ...it, amount: parseFloat(it.amount), day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear(), date: `${d.getDate()}-${monthNames[d.getMonth()]}-${d.getFullYear()}` };
        });
        await onItemsConfirmed(toSave);
        setStage('done');
    };

    return (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="rounded-3xl w-full max-w-2xl shadow-xl fade-in overflow-hidden"
                style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                {/* Header */}
                <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <div className="flex items-center gap-2">
                        <ScanLine className="w-5 h-5 text-accent" />
                        <h3 className="font-serif text-lg text-sidebar dark:text-white">AI Bill Scanner</h3>
                    </div>
                    <button onClick={onClose} className="btn-icon" style={{ color: 'var(--text-muted-color)' }}><X className="w-5 h-5" /></button>
                </div>

                <div className="p-6">
                    {/* Upload stage */}
                    {stage === 'upload' && (
                        <div
                            onDragOver={e => { e.preventDefault(); setDragging(true); }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => fileRef.current?.click()}
                            className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 py-16 cursor-pointer transition-all ${dragging ? 'border-accent bg-accent/10' : ''}`}
                            style={{ borderColor: dragging ? '#f5c842' : 'var(--border-color)' }}>
                            <Upload className="w-10 h-10 text-accent" />
                            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Drop your bill image here or click to browse</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted-color)' }}>JPG, PNG, WEBP supported</p>
                            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && processFile(e.target.files[0])} />
                        </div>
                    )}

                    {/* Processing */}
                    {stage === 'processing' && (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                            <Loader2 className="w-12 h-12 text-accent animate-spin" />
                            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Scanning bill with AI…</p>
                            {preview && <img src={preview} alt="Bill preview" className="w-32 h-32 object-cover rounded-2xl opacity-50" />}
                        </div>
                    )}

                    {/* Review */}
                    {stage === 'review' && (
                        <div className="space-y-4">
                            {error && <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-xl px-3 py-2">{error}</div>}
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Review extracted items</p>
                                <button onClick={addItem} className="text-xs text-accent hover:underline">+ Add row</button>
                            </div>
                            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                                {items.map((it, idx) => (
                                    <div key={idx} className="grid grid-cols-12 gap-2 items-center p-2 rounded-2xl" style={{ backgroundColor: 'var(--table-header-bg)' }}>
                                        <div className="col-span-4">
                                            <input value={it.item} onChange={e => updateItem(idx, 'item', e.target.value)} placeholder="Item name" className="input-base text-xs py-1.5" />
                                        </div>
                                        <div className="col-span-2">
                                            <input type="number" value={it.amount} onChange={e => updateItem(idx, 'amount', e.target.value)} placeholder="₹" className="input-base text-xs py-1.5" />
                                        </div>
                                        <div className="col-span-3">
                                            <select value={it.category} onChange={e => updateItem(idx, 'category', e.target.value)} className="input-base text-xs py-1.5">
                                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                        </div>
                                        <div className="col-span-2">
                                            <input type="date" value={it.date} onChange={e => updateItem(idx, 'date', e.target.value)} className="input-base text-xs py-1.5" />
                                        </div>
                                        <div className="col-span-1 flex justify-center">
                                            <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                                <button onClick={handleSave} className="btn-primary flex-1 flex items-center justify-center gap-2">
                                    <Edit3 className="w-4 h-4" />Save {items.filter(i => i.item && i.amount).length} Items
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Saving */}
                    {stage === 'saving' && (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                            <Loader2 className="w-10 h-10 text-accent animate-spin" />
                            <p className="text-sm" style={{ color: 'var(--text-primary)' }}>Saving expenses…</p>
                        </div>
                    )}

                    {/* Done */}
                    {stage === 'done' && (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                            <CheckCircle2 className="w-14 h-14 text-green-500" />
                            <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Expenses saved!</p>
                            <button onClick={onClose} className="btn-primary px-8">Done</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
