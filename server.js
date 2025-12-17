const express = require('express');
const next = require('next');
const { Server } = require('socket.io');
const { Server: TusServer } = require('@tus/server');
const { FileStore } = require('@tus/file-store');
const path = require('path');
const fs = require('fs');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const port = 3000;

// Generate Session PIN
let SESSION_PIN = Math.floor(1000 + Math.random() * 9000).toString();
console.log('-----------------------------------');
console.log(`SESSION PIN: ${SESSION_PIN}`);
console.log('-----------------------------------');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

app.prepare().then(() => {
    const server = express();
    server.use(express.json());

    // Debug logging middleware
    server.use((req, res, next) => {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
        next();
    });

    const httpServer = require('http').createServer(server);
    const io = new Server(httpServer);

    // Tus Server Setup
    const tusServer = new TusServer({
        path: '/uploads',
        datastore: new FileStore({
            directory: uploadDir,
        }),
    });

    // Handle TUS Uploads
    const uploadApp = express();
    uploadApp.all('*', (req, res) => {
        tusServer.handle(req, res);
    });
    server.use('/uploads', uploadApp);

    // Serve uploaded files statically
    server.use('/files', express.static(uploadDir));

    // Custom API routes for file listing
    server.get('/api/files', (req, res) => {
        fs.readdir(uploadDir, (err, files) => {
            if (err) return res.status(500).json({ error: 'Failed to list files' });

            const fileList = files.map(file => {
                const stats = fs.statSync(path.join(uploadDir, file));
                return {
                    name: file,
                    size: stats.size,
                    mtime: stats.mtime
                };
            }).filter(f => !f.name.endsWith('.info')); // Filter out TUS info files

            res.json(fileList);
        });
    });

    // Auth Endpoint
    server.post('/api/verify-pin', (req, res) => {
        const { pin } = req.body;
        if (pin === SESSION_PIN) {
            res.json({ success: true, token: 'session-valid' });
        } else {
            res.status(401).json({ success: false, error: 'Invalid PIN' });
        }
    });

    server.get('/api/session-info', (req, res) => {
        res.json({ pin: SESSION_PIN });
    });

    server.post('/api/regenerate-pin', (req, res) => {
        SESSION_PIN = Math.floor(1000 + Math.random() * 9000).toString();
        console.log(`NEW SESSION PIN: ${SESSION_PIN}`);
        res.json({ pin: SESSION_PIN });
    });

    server.get('/api/network-ip', (req, res) => {
        const { networkInterfaces } = require('os');
        const nets = networkInterfaces();
        let ip = 'localhost';

        for (const name of Object.keys(nets)) {
            for (const net of nets[name]) {
                // Skip internal and non-IPv4 addresses
                if (net.family === 'IPv4' && !net.internal) {
                    ip = net.address;
                    // We take the first external IPv4 we find
                    break;
                }
            }
            if (ip !== 'localhost') break;
        }
        res.json({ ip, port: 3000 });
    });

    // Socket.io
    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        socket.on('join-room', (roomId) => {
            socket.join(roomId);
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected');
        });
    });

    // Next.js handler
    server.all('*', (req, res) => {
        return handle(req, res);
    });

    httpServer.listen(port, (err) => {
        if (err) throw err;
        console.log(`> Ready on http://localhost:${port}`);

        // Get local IP
        const { networkInterfaces } = require('os');
        const nets = networkInterfaces();
        const results = {};
        for (const name of Object.keys(nets)) {
            for (const net of nets[name]) {
                if (net.family === 'IPv4' && !net.internal) {
                    if (!results[name]) {
                        results[name] = [];
                    }
                    results[name].push(net.address);
                    console.log(`> Local Network share: http://${net.address}:${port}`);
                }
            }
        }
    });
});
