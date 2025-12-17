"use client";

import { useState, useEffect } from 'react';
import { Lock, ArrowRight } from 'lucide-react';

export default function AuthGuard({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');

    // Check if session is already valid (safe localStorage check)
    useEffect(() => {
        try {
            const token = localStorage.getItem('file-transfer-session');
            if (token === 'session-valid') {
                setIsAuthenticated(true);
            }
        } catch (e) {
            console.warn('LocalStorage access denied via AuthGuard check');
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const res = await fetch('/api/verify-pin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pin })
            });

            const data = await res.json();
            if (data.success) {
                setIsAuthenticated(true);
                try {
                    localStorage.setItem('file-transfer-session', 'session-valid');
                } catch (e) {
                    console.warn('LocalStorage access denied via AuthGuard set');
                }
            } else {
                setError(data.error || 'Invalid PIN');
            }
        } catch (err) {
            setError('Connection failed');
        }
    };

    if (isAuthenticated) {
        return <>{children}</>;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-8 border border-zinc-200 dark:border-zinc-800">
                <div className="text-center mb-6">
                    <div className="mx-auto w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                        <Lock className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Enter Session PIN</h2>
                    <p className="text-sm text-zinc-500 mt-2">Enter the PIN displayed on the host device to join.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        pattern="[0-9]*"
                        inputMode="numeric"
                        maxLength={4}
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        placeholder="0000"
                        className="w-full text-center text-3xl tracking-[1em] font-mono p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        autoFocus
                    />

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <button
                        type="submit"
                        className="w-full flex items-center justify-center py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                        Access Files <ArrowRight className="ml-2 h-4 w-4" />
                    </button>
                </form>
            </div>
        </div>
    );
}
