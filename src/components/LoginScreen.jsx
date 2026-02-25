import { useState } from 'react';
import { ShoppingCart, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function LoginScreen() {
    const { login, authError } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try { await login(email, password); } catch { /* error via authError */ }
        finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: 'var(--background)' }}>
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-sidebar/5 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md relative fade-in">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-sidebar rounded-3xl mb-4 shadow-lg">
                        <ShoppingCart className="w-8 h-8 text-accent" />
                    </div>
                    <h1 className="text-3xl font-serif text-sidebar dark:text-white mb-1">Grocery Tracker</h1>
                    <p className="text-sm" style={{ color: 'var(--text-muted-color)' }}>Track every rupee, effortlessly</p>
                </div>

                {/* Login form */}
                <div className="card shadow-card-hover">
                    <h2 className="text-xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>Sign in to your account</h2>

                    {authError && (
                        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm rounded-2xl px-4 py-3 mb-5">
                            {authError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Email</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                                className="input-base" placeholder="you@example.com" required autoFocus />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>Password</label>
                            <div className="relative">
                                <input type={showPassword ? 'text' : 'password'} value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="input-base pr-12" placeholder="••••••••" required />
                                <button type="button" onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                                    style={{ color: 'var(--text-muted-color)' }}>
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={loading}
                            className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
                            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Signing in…</> : 'Sign In'}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted-color)' }}>
                    Secure login powered by Firebase Authentication
                </p>
            </div>
        </div>
    );
}
