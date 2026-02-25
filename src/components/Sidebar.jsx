import { useState } from 'react';
import {
    ShoppingCart,
    LayoutDashboard,
    Receipt,
    Settings,
    LogOut,
    Menu,
    X,
    Sun,
    Moon,
} from 'lucide-react';

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activeTab, onTabChange, onLogout, userName, isDark, onToggleTheme }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    const NavContent = () => (
        <>
            {/* Logo */}
            <div className="px-4 py-6 border-b border-sidebar-light">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent rounded-2xl flex items-center justify-center flex-shrink-0">
                        <ShoppingCart className="w-5 h-5 text-sidebar" />
                    </div>
                    <div>
                        <h1 className="font-serif text-white text-base leading-tight">Grocery</h1>
                        <p className="text-xs text-gray-400">Expense Tracker</p>
                    </div>
                </div>
            </div>

            {/* User greeting */}
            <div className="px-4 py-4">
                <p className="text-xs text-gray-500">Welcome back,</p>
                <p className="text-sm font-medium text-white truncate">{userName || 'User'}</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1">
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => { onTabChange(id); setMobileOpen(false); }}
                        className={`sidebar-nav-item w-full ${activeTab === id ? 'active' : ''}`}
                    >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        {label}
                    </button>
                ))}
            </nav>

            {/* Theme toggle + Logout */}
            <div className="px-3 pb-6 pt-4 border-t border-sidebar-light space-y-1">
                {/* Dark / Light mode toggle */}
                <button
                    onClick={onToggleTheme}
                    className="sidebar-nav-item w-full text-gray-300 hover:text-white"
                >
                    {isDark ? (
                        <Sun className="w-4 h-4 flex-shrink-0 text-accent" />
                    ) : (
                        <Moon className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    )}
                    {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>

                {/* Sign out */}
                <button
                    onClick={onLogout}
                    className="sidebar-nav-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                    <LogOut className="w-4 h-4 flex-shrink-0" />
                    Sign Out
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="hidden lg:flex flex-col w-60 bg-sidebar fixed top-0 left-0 h-full z-40">
                <NavContent />
            </aside>

            {/* Mobile top bar */}
            <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-sidebar px-4 py-3 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-accent rounded-xl flex items-center justify-center">
                        <ShoppingCart className="w-4 h-4 text-sidebar" />
                    </div>
                    <span className="font-serif text-white text-base">Grocery Tracker</span>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={onToggleTheme}
                        className="p-2 rounded-xl text-gray-400 hover:text-accent hover:bg-sidebar-light"
                        title={isDark ? 'Light Mode' : 'Dark Mode'}
                    >
                        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-sidebar-light"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                </div>
            </header>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                    <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                    <aside className="w-64 bg-sidebar flex flex-col slide-in">
                        <div className="flex justify-end px-4 pt-4">
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-sidebar-light"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <NavContent />
                    </aside>
                </div>
            )}
        </>
    );
}
