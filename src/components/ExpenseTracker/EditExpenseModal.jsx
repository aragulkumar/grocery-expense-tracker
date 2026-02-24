import { useState, useRef } from 'react';
import { X, Loader2, Upload, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../../constants/itemCategories';
import { uploadToCloudinary } from '../../utils/cloudinary';

export default function EditExpenseModal({ expense, onSave, onClose }) {
    const [form, setForm] = useState({
        item: expense.item || '',
        amount: expense.amount || '',
        date: expense.date
            ? (() => {
                const parts = expense.date.split('-');
                if (parts.length === 3) {
                    const monthMap = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
                    return `${parts[2]}-${monthMap[parts[1]] || '01'}-${parts[0].padStart(2, '0')}`;
                }
                return '';
            })()
            : '',
        category: expense.category || '',
        notes: expense.notes || '',
        imageUrl: expense.imageUrl || '',
    });
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const fileRef = useRef();

    const handleImageUpload = async (file) => {
        if (!file) return;
        setUploading(true);
        setError('');
        try {
            const url = await uploadToCloudinary(file);
            setForm(f => ({ ...f, imageUrl: url }));
        } catch {
            setError('Image upload failed. Check your Cloudinary config.');
        } finally {
            setUploading(false);
        }
    };

    const handleSave = async () => {
        if (!form.item.trim()) return setError('Item name required.');
        if (parseFloat(form.amount) <= 0 || isNaN(parseFloat(form.amount))) return setError('Valid amount required.');
        setSaving(true);
        try {
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const dateObj = new Date(form.date);
            const day = dateObj.getDate();
            const month = dateObj.getMonth() + 1;
            const year = dateObj.getFullYear();
            const dateStr = `${day}-${monthNames[month - 1]}-${year}`;

            await onSave(expense.id, {
                item: form.item,
                amount: parseFloat(form.amount),
                category: form.category,
                notes: form.notes,
                date: dateStr,
                day, month, year,
                imageUrl: form.imageUrl,
            });
            onClose();
        } catch {
            setError('Failed to save. Please try again.');
            setSaving(false);
        }
    };

    return (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-xl fade-in p-6">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-serif text-xl text-sidebar">Edit Expense</h3>
                    <button onClick={onClose} className="btn-icon text-gray-400 hover:text-gray-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm rounded-xl px-3 py-2 mb-4">{error}</div>
                )}

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="input-base" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Amount (₹)</label>
                            <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} step="0.01" className="input-base" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Item Name</label>
                        <input type="text" value={form.item} onChange={e => setForm(f => ({ ...f, item: e.target.value }))} className="input-base" />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                        <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-base">
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                        <input type="text" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional…" className="input-base" />
                    </div>

                    {/* Bill image */}
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-2">Bill Image</label>
                        {form.imageUrl ? (
                            <div className="flex items-center gap-3">
                                <img src={form.imageUrl} alt="Bill" className="w-16 h-16 object-cover rounded-xl border border-gray-200" />
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => fileRef.current?.click()}
                                        disabled={uploading}
                                        className="flex items-center gap-1.5 text-xs btn-secondary"
                                    >
                                        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                        Replace
                                    </button>
                                    <button
                                        onClick={() => setForm(f => ({ ...f, imageUrl: '' }))}
                                        className="flex items-center gap-1.5 text-xs btn-danger"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => fileRef.current?.click()}
                                disabled={uploading}
                                className="flex items-center gap-2 w-full border-2 border-dashed border-gray-200 hover:border-accent rounded-2xl py-4 px-4 text-sm text-muted hover:text-sidebar transition-all duration-200"
                            >
                                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                {uploading ? 'Uploading…' : 'Attach bill image'}
                            </button>
                        )}
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => handleImageUpload(e.target.files[0])}
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                    <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                        {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}
