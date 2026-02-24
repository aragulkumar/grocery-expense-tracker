import { LogOut, User, Shield, Info } from 'lucide-react';

export default function Settings({ user, onLogout }) {
    return (
        <div className="space-y-6 fade-in max-w-2xl">
            <div>
                <h2 className="text-2xl font-serif text-sidebar">Settings</h2>
                <p className="text-muted text-sm mt-0.5">Manage your account and preferences</p>
            </div>

            {/* Account card */}
            <div className="card">
                <div className="flex items-center gap-4 mb-5">
                    <div className="w-12 h-12 bg-accent/15 rounded-2xl flex items-center justify-center">
                        <User className="w-6 h-6 text-accent-dark" />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-800">Account</p>
                        <p className="text-sm text-muted">{user?.email}</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <Shield className="w-4 h-4 text-green-500" />
                            <div>
                                <p className="text-sm font-medium text-gray-700">Authentication</p>
                                <p className="text-xs text-muted">Firebase Email/Password</p>
                            </div>
                        </div>
                        <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded-lg font-medium">Active</span>
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <Info className="w-4 h-4 text-blue-500" />
                            <div>
                                <p className="text-sm font-medium text-gray-700">User ID</p>
                                <p className="text-xs text-muted font-mono truncate max-w-48">{user?.uid}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={onLogout}
                    className="mt-5 flex items-center gap-2 text-red-500 hover:text-red-700 text-sm font-medium bg-red-50 hover:bg-red-100 px-4 py-2.5 rounded-xl transition-all duration-200"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>

            {/* App info */}
            <div className="card">
                <p className="font-semibold text-gray-800 mb-3">About</p>
                <div className="space-y-2 text-sm text-muted">
                    <p>📦 <strong>Grocery Expense Tracker</strong> v1.0</p>
                    <p>⚡ Built with React + Vite + Tailwind CSS</p>
                    <p>🔥 Firebase Firestore & Authentication</p>
                    <p>☁️ Cloudinary for bill image storage</p>
                    <p>🤖 Google Gemini Vision AI for bill scanning</p>
                </div>
            </div>
        </div>
    );
}
