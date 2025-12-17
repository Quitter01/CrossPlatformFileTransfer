"use client";

import { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function StorageWarning() {
    const [showWarning, setShowWarning] = useState(false);

    useEffect(() => {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                const x = '__storage_test__';
                window.localStorage.setItem(x, x);
                window.localStorage.removeItem(x);
            }
        } catch (e) {
            // Storage is blocked
            setShowWarning(true);
        }
    }, []);

    if (!showWarning) return null;

    return (
        <div className="bg-amber-50 dark:bg-amber-900/30 border-b border-amber-200 dark:border-amber-800 p-4">
            <div className="max-w-6xl mx-auto flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div className="flex-1">
                    <h3 className="text-sm font-medium text-amber-800 dark:text-amber-200">
                        Storage Access Blocked
                    </h3>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                        Your browser is blocking LocalStorage (likely due to Incognito mode or privacy settings).
                        <br />
                        <strong>Impact:</strong> File uploads will still work, but you cannot resume them if you refresh the page.
                        To fix this, please disable "Block third-party cookies" or use standard browsing mode.
                    </p>
                </div>
                <button
                    onClick={() => setShowWarning(false)}
                    className="p-1 hover:bg-amber-100 dark:hover:bg-amber-800/50 rounded-lg text-amber-600 dark:text-amber-400"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}
