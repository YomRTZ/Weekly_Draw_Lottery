import redis from 'redis';

const redisClient = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    password: process.env.REDIS_PASSWORD || undefined,
    socket: {
        connectTimeout: 10000,
        reconnectStrategy: (retries) => {
            if (retries > 10) {
                console.error('Redis max retries reached');
                return new Error('Redis connection failed');
            }
            return Math.min(retries * 100, 3000);
        }
    }
});

redisClient.on('error', (error) => {
    console.error('Redis Error:', error);
});

redisClient.on('connect', () => {
    console.log('Redis Connected');
});

redisClient.on('reconnecting', () => {
    console.log('Redis Reconnecting...');
});

redisClient.on('ready', () => {
    console.log('Redis Ready');
});

redisClient.on('end', () => {
    console.log('Redis Connection Ended');
});

export const connectRedis = async () => {
    try {
        await redisClient.connect();
        return redisClient;
    } catch (error) {
        console.error('Redis Connection Failed:', error);
        return null;
    }
};

export const disconnectRedis = async () => {
    try {
        await redisClient.quit();
    } catch (error) {
        console.error('Redis Disconnect Error:', error);
    }
};

export default redisClient;