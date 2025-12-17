"use client";

import { useState, useEffect } from 'react';
import { File, Download, Loader2 } from 'lucide-react';

export default function FileListComponent() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFiles = async () => {
        try {
            const res = await fetch('/api/files');
            if (res.ok) {
                const data = await res.json();
                setFiles(data);
            }
        } catch (error) {
            console.error("Failed to fetch files", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
        // Poll every 5 seconds for new files
        const interval = setInterval(fetchFiles, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-zinc-400" /></div>;
    }

    if (files.length === 0) {
        return (
            <div className="text-center p-8 text-zinc-500 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                No files shared yet.
            </div>
        );
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((file) => (
                <div key={file.name} className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:shadow-md transition-shadow">
                    <div className="flex items-center min-w-0">
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg mr-3">
                            <File className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="truncate">
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{file.name}</p>
                            <p className="text-xs text-zinc-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                    </div>
                    <a
                        href={`/files/${file.name}`}
                        download
                        className="p-2 text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        <Download className="h-5 w-5" />
                    </a>
                </div>
            ))}
        </div>
    );
}
