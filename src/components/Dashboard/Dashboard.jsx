import { useMemo } from 'react';
import { format } from 'date-fns';
import { TrendingUp, ShoppingBasket, Receipt } from 'lucide-react';

const CATEGORY_COLORS = {
    'Food and Grocery': '#f5c842', 'Fitness': '#22c55e', 'Transport': '#3b82f6',
    'Commute': '#6366f1', 'Entertainment': '#a855f7', 'Shopping': '#ec4899',
    'Bills': '#f97316', 'Medical': '#ef4444', 'Education': '#14b8a6',
    'Grooming': '#8b5cf6', 'Travel': '#06b6d4', 'Other': '#94a3b8',
};

export default function Dashboard({ expenses }) {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const thisMonthExpenses = useMemo(() =>
        expenses.filter(e => e.month === currentMonth && e.year === currentYear),
        [expenses, currentMonth, currentYear]);

    const lastMonthExpenses = useMemo(() => {
        const last = currentMonth === 1 ? 12 : currentMonth - 1;
        const lastY = currentMonth === 1 ? currentYear - 1 : currentYear;
        return expenses.filter(e => e.month === last && e.year === lastY);
    }, [expenses, currentMonth, currentYear]);

    const thisMonthTotal = useMemo(() =>
        thisMonthExpenses.reduce((s, e) => s + (e.amount || 0), 0), [thisMonthExpenses]);
    const lastMonthTotal = useMemo(() =>
        lastMonthExpenses.reduce((s, e) => s + (e.amount || 0), 0), [lastMonthExpenses]);

    const monthChange = lastMonthTotal > 0
        ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal * 100).toFixed(1) : null;

    const categoryTotals = useMemo(() => {
        const map = {};
        thisMonthExpenses.forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
    }, [thisMonthExpenses]);

    const maxCatAmount = categoryTotals[0]?.[1] || 1;
    const recentExpenses = useMemo(() => expenses.slice(0, 5), [expenses]);

    const monthlyTrend = useMemo(() => {
        const months = [];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        for (let i = 5; i >= 0; i--) {
            let m = currentMonth - i; let y = currentYear;
            if (m <= 0) { m += 12; y -= 1; }
            const total = expenses.filter(e => e.month === m && e.year === y).reduce((s, e) => s + (e.amount || 0), 0);
            months.push({ label: monthNames[m - 1], total });
        }
        return months;
    }, [expenses, currentMonth, currentYear]);

    const maxTrend = Math.max(...monthlyTrend.map(m => m.total), 1);

    return (
        <div className="space-y-6 fade-in">
            <div>
                <h2 className="text-2xl font-serif text-sidebar dark:text-white">Dashboard</h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted-color)' }}>{format(now, 'MMMM yyyy')} overview</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted-color)' }}>This Month</p>
                            <p className="text-3xl font-bold text-sidebar dark:text-white mt-1">
                                ₹{thisMonthTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            </p>
                            {monthChange !== null && (
                                <p className={`text-xs mt-1 font-medium ${parseFloat(monthChange) > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                    {parseFloat(monthChange) > 0 ? '+' : ''}{monthChange}% vs last month
                                </p>
                            )}
                        </div>
                        <div className="w-10 h-10 bg-accent/15 rounded-2xl flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-accent-dark" />
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted-color)' }}>Transactions</p>
                            <p className="text-3xl font-bold text-sidebar dark:text-white mt-1">{thisMonthExpenses.length}</p>
                            <p className="text-xs mt-1" style={{ color: 'var(--text-muted-color)' }}>this month</p>
                        </div>
                        <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                            <Receipt className="w-5 h-5 text-blue-500" />
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted-color)' }}>Avg per Entry</p>
                            <p className="text-3xl font-bold text-sidebar dark:text-white mt-1">
                                ₹{thisMonthExpenses.length > 0 ? Math.round(thisMonthTotal / thisMonthExpenses.length).toLocaleString('en-IN') : 0}
                            </p>
                            <p className="text-xs mt-1" style={{ color: 'var(--text-muted-color)' }}>this month</p>
                        </div>
                        <div className="w-10 h-10 bg-green-50 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                            <ShoppingBasket className="w-5 h-5 text-green-500" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Breakdown + Monthly Trend */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Category Breakdown</h3>
                    {categoryTotals.length === 0 ? (
                        <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted-color)' }}>No expenses this month</p>
                    ) : (
                        <div className="space-y-3">
                            {categoryTotals.map(([cat, total]) => (
                                <div key={cat}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{cat}</span>
                                        <span style={{ color: 'var(--text-muted-color)' }}>₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                                    </div>
                                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-color)' }}>
                                        <div className="h-full rounded-full transition-all duration-700"
                                            style={{ width: `${(total / maxCatAmount) * 100}%`, backgroundColor: CATEGORY_COLORS[cat] || '#94a3b8' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="card">
                    <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>6-Month Trend</h3>
                    <div className="flex items-end gap-2 h-36">
                        {monthlyTrend.map(({ label, total }, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                <div className="w-full flex items-end justify-center" style={{ height: '100px' }}>
                                    <div className="w-full rounded-t-lg transition-all duration-700"
                                        style={{
                                            height: `${Math.max((total / maxTrend) * 100, total > 0 ? 4 : 0)}%`,
                                            backgroundColor: i === 5 ? '#f5c842' : 'var(--border-color)',
                                        }}
                                        title={`₹${total.toLocaleString('en-IN')}`}
                                    />
                                </div>
                                <span className="text-xs" style={{ color: 'var(--text-muted-color)' }}>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent expenses */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Expenses</h3>
                    <span className="text-xs" style={{ color: 'var(--text-muted-color)' }}>Last 5 entries</span>
                </div>
                {recentExpenses.length === 0 ? (
                    <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted-color)' }}>No expenses yet. Add your first expense!</p>
                ) : (
                    <div className="space-y-2">
                        {recentExpenses.map(exp => (
                            <div key={exp.id} className="flex items-center justify-between py-2.5 last:border-0"
                                style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                                        style={{ backgroundColor: (CATEGORY_COLORS[exp.category] || '#94a3b8') + '22' }}>
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#94a3b8' }} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{exp.item}</p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted-color)' }}>{exp.date} · {exp.category}</p>
                                    </div>
                                </div>
                                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                                    ₹{exp.amount?.toLocaleString('en-IN')}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
