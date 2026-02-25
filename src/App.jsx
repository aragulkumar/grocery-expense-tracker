import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { useExpenses } from './hooks/useExpenses';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import ExpenseForm from './components/ExpenseTracker/ExpenseForm';
import ExpenseTable from './components/ExpenseTracker/ExpenseTable';
import EditExpenseModal from './components/ExpenseTracker/EditExpenseModal';
import BillUploader from './components/ExpenseTracker/BillUploader';
import ImportModal from './components/ExpenseTracker/ImportModal';
import Settings from './components/Settings/Settings';

export default function App() {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const { expenses, loading, addExpense, addExpenses, updateExpense, deleteExpense } = useExpenses(user);

    const [activeTab, setActiveTab] = useState('dashboard');
    const [editingExpense, setEditingExpense] = useState(null);
    const [showBillUploader, setShowBillUploader] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);

    // Loading while session resolves
    if (user === undefined) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 text-accent animate-spin" />
                    <p className="text-sm" style={{ color: 'var(--text-muted-color)' }}>Loading…</p>
                </div>
            </div>
        );
    }

    if (user === null) return <LoginScreen />;

    return (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
            <Sidebar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onLogout={logout}
                userName={user.email}
                isDark={isDark}
                onToggleTheme={toggleTheme}
            />

            <main className="lg:ml-60 pt-16 lg:pt-0">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 text-accent animate-spin" />
                        </div>
                    ) : (
                        <>
                            {activeTab === 'dashboard' && <Dashboard expenses={expenses} />}

                            {activeTab === 'expenses' && (
                                <div className="space-y-6 fade-in">
                                    <div>
                                        <h2 className="text-2xl font-serif text-sidebar dark:text-white">Expense Tracker</h2>
                                        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted-color)' }}>Add and manage your daily expenses</p>
                                    </div>
                                    <ExpenseForm onAdd={addExpense} onScanBill={() => setShowBillUploader(true)} />
                                    <ExpenseTable
                                        expenses={expenses}
                                        onEdit={setEditingExpense}
                                        onDelete={deleteExpense}
                                        onImport={() => setShowImportModal(true)}
                                    />
                                </div>
                            )}

                            {activeTab === 'settings' && <Settings user={user} onLogout={logout} />}
                        </>
                    )}
                </div>
            </main>

            {editingExpense && (
                <EditExpenseModal expense={editingExpense} onSave={updateExpense} onClose={() => setEditingExpense(null)} />
            )}
            {showBillUploader && (
                <BillUploader onItemsConfirmed={async (items) => { await addExpenses(items); }} onClose={() => setShowBillUploader(false)} />
            )}
            {showImportModal && (
                <ImportModal onImport={addExpenses} onClose={() => setShowImportModal(false)} />
            )}
        </div>
    );
}
