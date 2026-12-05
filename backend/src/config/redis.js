const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
       host: 'redis-17715.c275.us-east-1-4.ec2.cloud.redislabs.com',
        port: 17715
    },
    // Optional: auto-reconnect strategy
    reconnectStrategy: retries => {
        console.log(`Redis reconnect attempt #${retries}`);
        return Math.min(retries * 50, 2000); // exponential backoff
    }
});

// Error listener
redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
});

// Connected listener
redisClient.on('connect', () => {
    console.log('Redis connected!');
});

// Connect immediately
(async () => {
    try {
        await redisClient.connect();
    } catch (err) {
        console.error('Redis initial connection failed:', err);
    }
})();

// Keep connection alive with periodic ping
setInterval(async () => {
    try {
        await redisClient.ping();
        // console.log('Redis ping successful'); // optional
    } catch (err) {
        console.error('Redis ping failed:', err);
    }
}, 5 * 60 * 1000); // every 5 minutes

module.exports = redisClient;
