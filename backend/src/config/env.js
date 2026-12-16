import dotenv from 'dotenv';

dotenv.config();

const num = (v, d) => (v !== undefined && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : d);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: num(process.env.PORT, 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/library_rental',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  rentalDays: num(process.env.RENTAL_DAYS, 14),
  autoSeed: (process.env.AUTO_SEED || 'true') === 'true',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@library.test',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  demoEmail: process.env.DEMO_EMAIL || 'member@library.test',
  demoPassword: process.env.DEMO_PASSWORD || 'Member@12345',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: num(process.env.SMTP_PORT, 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'Library Rentals <no-reply@library.test>',
  },
};

if (env.nodeEnv === 'production' && env.jwtSecret === 'dev-only-secret-change-me') {
  throw new Error('JWT_SECRET must be set in production');
}
