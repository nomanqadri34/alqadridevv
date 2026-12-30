import dns from 'node:dns';
import mongoose from 'mongoose';

// Some local setups give Node a loopback DNS server that refuses SRV lookups, which "mongodb+srv://" needs.
// The callback and promise resolvers can hold different servers (the driver uses the promise one), so fix both.
function useWorkingDns() {
    if (process.env.NODE_ENV !== 'development') return;
    for (const resolver of [dns, dns.promises]) {
        if (resolver.getServers().every((ip) => ip === '127.0.0.1' || ip === '::1')) {
            resolver.setServers(['1.1.1.1', '8.8.8.8']);
        }
    }
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error(
        'Please define the MONGODB_URI environment variable inside .env.local'
    );
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        useWorkingDns();
        const opts = {
            bufferCommands: false,
        };

        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
