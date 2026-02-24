import { useState } from 'react';
import { format } from 'date-fns';
import { ScanLine, Loader2 } from 'lucide-react';
import { CATEGORIES, getCategoryForItem } from '../../constants/itemCategories';

export default function ExpenseForm({ onAdd, onScanBill }) {
    const today = format(new Date(), 'yyyy-MM-dd');
    const [form, setForm] = useState({
        date: today,
        item: '',
        amount: '',
        category: '',
        notes: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleItemChange = (e) => {
        const item = e.target.value;
        const category = getCategoryForItem(item);
        setForm(f => ({ ...f, item, category }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.item.trim()) return setError('Item name is required.');
        if (!form.amount || parseFloat(form.amount) <= 0) return setError('Enter a valid amount.');
        if (!form.category) return setError('Please select a category.');

        setLoading(true);
        try {
            await onAdd({ ...form, amount: parseFloat(form.amount), imageUrl: '' });
            setForm({ date: today, item: '', amount: '', category: '', notes: '' });
        } catch {
            setError('Failed to save expense. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-gray-800">Add Expense</h3>
                <button
                    type="button"
                    onClick={onScanBill}
                    className="flex items-center gap-2 text-sm font-medium text-sidebar bg-accent/20 hover:bg-accent/30 px-3 py-1.5 rounded-xl transition-all duration-200"
                >
                    <ScanLine className="w-4 h-4" />
                    Scan Bill
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 text-sm rounded-xl px-3 py-2 mb-4">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                    <input
                        type="date"
                        value={form.date}
                        onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                        className="input-base"
                        required
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Item Name</label>
                    <input
                        type="text"
                        value={form.item}
                        onChange={handleItemChange}
                        placeholder="e.g. Tomatoes, Petrol…"
                        className="input-base"
                        required
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Amount (₹)</label>
                    <input
                        type="number"
                        value={form.amount}
                        onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                        placeholder="0.00"
                        min="0.01"
                        step="0.01"
                        className="input-base"
                        required
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                    <select
                        value={form.category}
                        onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                        className="input-base"
                        required
                    >
                        <option value="">Select category…</option>
                        {CATEGORIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Notes (optional)</label>
                    <input
                        type="text"
                        value={form.notes}
                        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        placeholder="Any notes…"
                        className="input-base"
                    />
                </div>

                <div className="flex items-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                        {loading ? 'Saving…' : 'Add Expense'}
                    </button>
                </div>
            </form>
        </div>
    );
}
