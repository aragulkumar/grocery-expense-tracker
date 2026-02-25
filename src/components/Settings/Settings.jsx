import { LogOut, Shield, User, Info } from 'lucide-react';

export default function Settings({ user, onLogout }) {
    return (
        <div className="space-y-6 fade-in">
            <div>
                <h2 className="text-2xl font-serif text-sidebar dark:text-white">Settings</h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted-color)' }}>Manage your account preferences</p>
            </div>

            {/* Account info */}
            <div className="card space-y-4">
                <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-accent" />
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Account</h3>
                </div>

                {[
                    { label: 'Email', value: user?.email },
                    { label: 'User ID', value: user?.uid, mono: true },
                ].map(({ label, value, mono }) => (
                    <div key={label} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 pb-4"
                        style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <span className="w-24 text-xs font-medium" style={{ color: 'var(--text-muted-color)' }}>{label}</span>
                        <span className={`text-sm flex-1 break-all ${mono ? 'font-mono text-xs' : ''}`} style={{ color: 'var(--text-primary)' }}>
                            {value || '—'}
                        </span>
                    </div>
                ))}
            </div>

            {/* Auth status */}
            <div className="card">
                <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-green-500" />
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Security</h3>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm" style={{ color: 'var(--text-primary)' }}>Authenticated via Firebase</span>
                </div>
            </div>

            {/* App info */}
            <div className="card">
                <div className="flex items-center gap-2 mb-4">
                    <Info className="w-4 h-4 text-accent" />
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>About</h3>
                </div>
                <div className="space-y-2 text-sm" style={{ color: 'var(--text-muted-color)' }}>
                    <p>Grocery Expense Tracker v1.0</p>
                    <p>Built with React, Firebase, Cloudinary &amp; Gemini AI</p>
                </div>
            </div>

            {/* Sign out */}
            <button onClick={onLogout} className="flex items-center gap-2 btn-danger px-6 py-3">
                <LogOut className="w-4 h-4" />Sign Out
            </button>
        </div>
    );
}
