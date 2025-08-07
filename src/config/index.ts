require('dotenv').config();

const env = process.env.ENV || 'qa';
const port = process.env.PORT || '8008';
const notifications = process.env.MONGO_URL_NOTIFICATIONS;
const radian_qa = process.env.MONGO_URL_RADIAN_QA;

export interface DatabaseConfig {
  notifications: string;
}

export interface CorsConfig {
  origin: string[] | boolean;
  methods: string[];
  allowedHeaders: string[];
  credentials: boolean;
}

export interface Config {
  env: string;
  port: string;
  notifications: string;
  radian_qa: string;
  cors: CorsConfig;
}

const config: Config = Object.assign({});
config.env = env;
config.port = port;
config.notifications = notifications;
config.radian_qa = radian_qa;

// CORS Configuration
config.cors = {
  origin: env === 'prod' 
    ? ['https://your-frontend-domain.com'] // Replace with your actual frontend domain
    : true, // Allow all origins in development/qa
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
};

export default () => config;
