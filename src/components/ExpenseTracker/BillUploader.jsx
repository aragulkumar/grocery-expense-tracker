import { useState, useRef, useCallback } from 'react';
import { X, Upload, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { extractItemsFromBill } from '../../utils/gemini';
import { CATEGORIES, getCategoryForItem } from '../../constants/itemCategories';

const GROCERY_KEYWORDS = ['total', 'subtotal', 'sub total', 'grand total', 'gst', 'tax', 'cgst', 'sgst',
    'thank you', 'thanks', 'bill', 'invoice', 'receipt', 'cash', 'change', 'balance', 'paid'];

function isItemNameLine(line) {
    return !/\d{3,}/.test(line);
}

function extractAmount(line) {
    const matches = line.match(/[\d,]+\.?\d*/g);
    if (!matches) return null;
    const last = parseFloat(matches[matches.length - 1].replace(',', ''));
    return isNaN(last) ? null : last;
}

function tesseractFallbackParse(text) {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const items = [];
    let pendingName = null;

    for (const line of lines) {
        const lower = line.toLowerCase();
        if (GROCERY_KEYWORDS.some(k => lower.includes(k))) { pendingName = null; continue; }

        if (isItemNameLine(line)) {
            pendingName = line;
        } else if (pendingName) {
            const amount = extractAmount(line);
            if (amount) {
                items.push({
                    item: pendingName,
                    amount,
                    category: getCategoryForItem(pendingName) || 'Food and Grocery',
                });
            }
            pendingName = null;
        }
    }
    return items;
}

export default function BillUploader({ onItemsConfirmed, onClose }) {
    const [step, setStep] = useState('upload'); // upload | scanning | review | done
    const [dragOver, setDragOver] = useState(false);
    const [items, setItems] = useState([]);
    const [imageUrl, setImageUrl] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const fileRef = useRef();

    const processFile = useCallback(async (file) => {
        if (!file.type.startsWith('image/')) return setError('Please upload an image file.');
        setError('');
        setStep('scanning');

        try {
            // Convert to base64
            const base64 = await new Promise((res, rej) => {
                const reader = new FileReader();
                reader.onload = e => res(e.target.result.split(',')[1]);
                reader.onerror = rej;
                reader.readAsDataURL(file);
            });

            // Upload to Cloudinary and call Gemini in parallel
            const [cloudUrl, geminiItems] = await Promise.allSettled([
                uploadToCloudinary(file),
                extractItemsFromBill(base64, file.type),
            ]);

            if (cloudUrl.status === 'fulfilled') setImageUrl(cloudUrl.value);

            let extractedItems = [];
            if (geminiItems.status === 'fulfilled' && geminiItems.value.length > 0) {
                extractedItems = geminiItems.value.map(it => ({
                    item: it.item,
                    amount: it.amount,
                    category: getCategoryForItem(it.item) || 'Food and Grocery',
                    imageUrl: cloudUrl.status === 'fulfilled' ? cloudUrl.value : '',
                }));
            } else {
                // Fallback to Tesseract OCR
                const { createWorker } = await import('tesseract.js');
                const worker = await createWorker('eng');
                const { data: { text } } = await worker.recognize(file);
                await worker.terminate();
                const parsed = tesseractFallbackParse(text);
                extractedItems = parsed.map(it => ({
                    ...it,
                    imageUrl: cloudUrl.status === 'fulfilled' ? cloudUrl.value : '',
                }));
            }

            if (extractedItems.length === 0) {
                setError('Could not extract items. Try a clearer image.');
                setStep('upload');
                return;
            }

            setItems(extractedItems.map((it, i) => ({ ...it, id: i })));
            setStep('review');
        } catch (err) {
            setError('Processing failed: ' + err.message);
            setStep('upload');
        }
    }, []);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const handleConfirm = async () => {
        setSaving(true);
        const today = new Date();
        const day = today.getDate();
        const month = today.getMonth() + 1;
        const year = today.getFullYear();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const dateStr = `${day}-${monthNames[month - 1]}-${year}`;

        const expenses = items.map(it => ({
            item: it.item,
            amount: parseFloat(it.amount) || 0,
            category: it.category || 'Food and Grocery',
            notes: '',
            date: dateStr,
            day, month, year,
            imageUrl: it.imageUrl || imageUrl || '',
        }));

        await onItemsConfirmed(expenses);
        setStep('done');
        setSaving(false);
    };

    return (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-xl fade-in p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-serif text-xl text-sidebar">AI Bill Scanner</h3>
                    <button onClick={onClose} className="btn-icon text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm rounded-xl px-3 py-2 mb-4">{error}</div>
                )}

                {step === 'upload' && (
                    <div
                        onDrop={handleDrop}
                        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onClick={() => fileRef.current?.click()}
                        className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-200
              ${dragOver ? 'border-accent bg-accent/5' : 'border-gray-200 hover:border-accent hover:bg-gray-50'}`}
                    >
                        <Upload className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="font-medium text-gray-700">Drop your bill image here</p>
                        <p className="text-sm text-muted mt-1">or click to browse — JPG, PNG, WEBP</p>
                        <p className="text-xs text-muted mt-3">AI will extract items automatically · Falls back to OCR if needed</p>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => processFile(e.target.files[0])} />
                    </div>
                )}

                {step === 'scanning' && (
                    <div className="text-center py-16">
                        <Loader2 className="w-12 h-12 text-accent animate-spin mx-auto mb-4" />
                        <p className="font-medium text-gray-700">Analysing your bill…</p>
                        <p className="text-sm text-muted mt-1">Uploading image & extracting items with AI</p>
                    </div>
                )}

                {step === 'review' && (
                    <>
                        <p className="text-sm text-muted mb-4">{items.length} item{items.length !== 1 ? 's' : ''} found. Review and edit before saving.</p>
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1 mb-4">
                            {items.map((item, i) => (
                                <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-2.5 bg-gray-50 rounded-2xl">
                                    <input
                                        className="col-span-5 input-base bg-white text-sm py-1.5"
                                        value={item.item}
                                        onChange={e => setItems(prev => prev.map((it, j) => j === i ? { ...it, item: e.target.value } : it))}
                                        placeholder="Item name"
                                    />
                                    <input
                                        className="col-span-2 input-base bg-white text-sm py-1.5 text-right"
                                        type="number"
                                        value={item.amount}
                                        onChange={e => setItems(prev => prev.map((it, j) => j === i ? { ...it, amount: e.target.value } : it))}
                                        step="0.01"
                                    />
                                    <select
                                        className="col-span-4 input-base bg-white text-sm py-1.5"
                                        value={item.category}
                                        onChange={e => setItems(prev => prev.map((it, j) => j === i ? { ...it, category: e.target.value } : it))}
                                    >
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <button onClick={() => setItems(prev => prev.filter((_, j) => j !== i))} className="col-span-1 btn-icon text-red-400">×</button>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setStep('upload')} className="btn-secondary flex-1">Re-scan</button>
                            <button onClick={handleConfirm} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
                                {saving ? 'Saving…' : `Save ${items.length} Items`}
                            </button>
                        </div>
                    </>
                )}

                {step === 'done' && (
                    <div className="text-center py-12">
                        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <p className="font-semibold text-gray-800 text-lg">Bill imported!</p>
                        <p className="text-sm text-muted mt-1 mb-6">{items.length} expenses added to your tracker</p>
                        <button onClick={onClose} className="btn-primary">Done</button>
                    </div>
                )}
            </div>
        </div>
    );
}
