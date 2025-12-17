"use client";

import { useState, useRef, useEffect } from 'react';
import * as tus from 'tus-js-client';
import { UploadCloud, CheckCircle, Pause, Play, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { io } from 'socket.io-client';

export default function UploadComponent() {
    const [upload, setUpload] = useState(null);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('idle'); // idle, uploading, paused, success, error
    const [fileName, setFileName] = useState('');

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        startUpload(file);
    };

    const startUpload = (file) => {
        setFileName(file.name);
        setStatus('uploading');
        setProgress(0);

        // Check for localStorage access for TUS
        let canStore = false;
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                const x = '__storage_test__';
                window.localStorage.setItem(x, x);
                window.localStorage.removeItem(x);
                canStore = true;
            }
        } catch (e) { }

        const newUpload = new tus.Upload(file, {
            endpoint: '/uploads/',
            retryDelays: [0, 3000, 5000, 10000, 20000],
            // Disable URL storage if localStorage is blocked to prevent crash
            urlStorage: canStore ? undefined : null,
            metadata: {
                filename: file.name,
                filetype: file.type
            },
            onError: (error) => {
                console.log('Failed because: ' + error);
                setStatus('error');
            },
            onProgress: (bytesUploaded, bytesTotal) => {
                const percentage = (bytesUploaded / bytesTotal * 100).toFixed(2);
                setProgress(percentage);
            },
            onSuccess: () => {
                console.log('Download %s from %s', newUpload.file.name, newUpload.url);
                setStatus('success');
                // Notify others
                // socket.emit('file-uploaded') - we'll implement socket context later
            }
        });

        newUpload.findPreviousUploads().then((previousUploads) => {
            if (previousUploads.length) {
                newUpload.resumeFromPreviousUpload(previousUploads[0]);
            }
            newUpload.start();
        });

        setUpload(newUpload);
    };

    const handlePause = () => {
        if (upload) {
            upload.abort();
            setStatus('paused');
        }
    };

    const handleResume = () => {
        if (upload) {
            upload.start();
            setStatus('uploading');
        }
    };

    return (
        <div className="w-full max-w-md p-6 bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="text-center">
                <UploadCloud className="mx-auto h-12 w-12 text-zinc-400" />
                <h3 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Upload a file</h3>
                <p className="mt-1 text-sm text-zinc-500">Drag and drop or click to select</p>
            </div>

            <div className="mt-4">
                <label htmlFor="file-upload" className="cursor-pointer">
                    <div className="p-4 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors text-center text-sm text-zinc-600 dark:text-zinc-400">
                        Select File
                    </div>
                    <input id="file-upload" type="file" className="hidden" onChange={handleFileSelect} />
                </label>
            </div>

            {status !== 'idle' && (
                <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate max-w-[200px]">{fileName}</span>
                        <span className="text-xs text-zinc-500">{progress}%</span>
                    </div>

                    <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className={cn("h-full bg-blue-600 transition-all duration-300",
                                status === 'success' && "bg-green-500",
                                status === 'error' && "bg-red-500"
                            )}
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        {status === 'uploading' && (
                            <button onClick={handlePause} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full">
                                <Pause className="h-4 w-4" />
                            </button>
                        )}
                        {status === 'paused' && (
                            <button onClick={handleResume} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full">
                                <Play className="h-4 w-4" />
                            </button>
                        )}
                        {status === 'success' && (
                            <div className="flex items-center text-green-500 text-sm">
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Complete
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
