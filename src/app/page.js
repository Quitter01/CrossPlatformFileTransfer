"use client";

import UploadComponent from '@/components/UploadComponent';
import FileListComponent from '@/components/FileListComponent';
import DeviceDiscovery from '@/components/DeviceDiscovery';
import AuthGuard from '@/components/AuthGuard';
import StorageWarning from '@/components/StorageWarning';

export default function Home() {
    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black">
            <StorageWarning />
            <AuthGuard>
                <div className="p-4 md:p-8">
                    <div className="max-w-6xl mx-auto space-y-8">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">File Transfer</h1>
                                <p className="text-zinc-500 mt-1">Share files securely across your local network</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="flex h-3 w-3 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Online</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Left Column: Upload & Discovery */}
                            <div className="space-y-8 lg:col-span-1">
                                <section>
                                    <h2 className="text-xl font-semibold mb-4 text-zinc-800 dark:text-zinc-200">Upload</h2>
                                    <UploadComponent />
                                </section>

                                <section>
                                    <DeviceDiscovery />
                                </section>
                            </div>

                            {/* Right Column: File List */}
                            <div className="lg:col-span-2">
                                <section className="h-full">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-200">Shared Files</h2>
                                        <button
                                            onClick={() => window.location.reload()}
                                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                        >
                                            Refresh
                                        </button>
                                    </div>
                                    <FileListComponent />
                                </section>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthGuard>
        </main>
    );
}
