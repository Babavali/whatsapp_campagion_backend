require('dotenv').config();

const env = process.env.ENV || 'qa';
const port = process.env.PORT || '8008';
const notifications = process.env.MONGO_URL_NOTIFICATIONS;
const radian_qa = process.env.MONGO_URL_RADIAN_QA;

export interface DatabaseConfig {
  notifications: string;
}
export interface Config {
  env: string;
  port: string;
  notifications: string;
  radian_qa: string;
}

const config: Config = Object.assign({});
config.env = env;
config.port= port;
config.notifications = notifications;
config.radian_qa = radian_qa;

export default () => config;
