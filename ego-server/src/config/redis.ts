import Redis from 'ioredis';
import config from './index';

const redisClient = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password || undefined,
  db: config.redis.db,
  retryStrategy: (times: number) => {
    if (times > 3) {
      console.error('❌ Redis connection failed');
      return null;
    }
    return Math.min(times * 200, 2000);
  },
  lazyConnect: true
});

redisClient.on('connect', () => {
  console.log('✅ Redis connected successfully');
});

redisClient.on('error', (err) => {
  console.error('❌ Redis error:', err);
});

export default redisClient;