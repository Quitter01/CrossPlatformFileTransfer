"use client";

import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone, Monitor, ShieldCheck, Copy, RefreshCw, Eye, EyeOff } from 'lucide-react';

export default function DeviceDiscovery() {
    const [ip, setIp] = useState('');
    const [port, setPort] = useState(3000);
    const [pin, setPin] = useState('....');
    const [showPin, setShowPin] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetchInfo();
    }, []);

    const fetchInfo = async () => {
        try {
            const [pinRes, ipRes] = await Promise.all([
                fetch('/api/session-info'),
                fetch('/api/network-ip')
            ]);

            const pinData = await pinRes.json();
            const ipData = await ipRes.json();

            setPin(pinData.pin);
            setIp(ipData.ip);
            setPort(ipData.port);
        } catch (e) {
            console.error(e);
        }
    };

    const regeneratePin = async () => {
        try {
            const res = await fetch('/api/regenerate-pin', { method: 'POST' });
            const data = await res.json();
            setPin(data.pin);
        } catch (e) {
            console.error("Failed to regenerate pin");
        }
    };

    const url = ip ? `http://${ip}:${port}` : '';

    const copyLink = () => {
        if (!url) return;
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Monitor className="mr-2 h-5 w-5 text-blue-500" />
                Connect Devices
            </h3>

            <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="bg-white p-2 rounded-lg border border-zinc-100 shadow-sm">
                    {url ? <QRCodeSVG value={url} size={150} /> : <div className="w-[150px] h-[150px] bg-zinc-100 animate-pulse" />}
                </div>

                <div className="flex-1 space-y-4 w-full">
                    <div>
                        <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Server URL (Local Network)</label>
                        <div className="flex items-center gap-2 mt-1">
                            <code className="flex-1 bg-zinc-100 dark:bg-zinc-800 p-3 rounded-lg text-sm font-mono break-all text-blue-600 dark:text-blue-400">
                                {url || 'Loading endpoint...'}
                            </code>
                            <button
                                onClick={copyLink}
                                className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-700"
                                title="Copy Link"
                            >
                                {copied ? <ShieldCheck className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                            </button>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">Use <b>http://</b> (not https) on other devices.</p>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Session PIN</label>
                        <div className="mt-1 flex items-center gap-2">
                            <div className="relative">
                                <div className={`text-2xl font-mono font-bold tracking-[0.2em] text-zinc-900 dark:text-zinc-100 min-w-[100px] ${!showPin ? 'blur-sm select-none' : ''}`}>
                                    {pin}
                                </div>
                            </div>

                            <button
                                onClick={() => setShowPin(!showPin)}
                                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                                title={showPin ? "Hide PIN" : "Show PIN"}
                            >
                                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>

                            <button
                                onClick={regeneratePin}
                                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                                title="Regenerate PIN"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
