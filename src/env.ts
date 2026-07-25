import {devEnv} from "@/generated/envDev.ts";

let NODE_ENV: string;
try {
  NODE_ENV = process.env.NODE_ENV || 'NODE_ENV env missing during production build';
} catch (e) {
  NODE_ENV = devEnv.NODE_ENV;
}

let APP_HOST: string;
try {
  APP_HOST = process.env.APP_HOST || 'APP_HOST env missing during production build';
} catch (e) {
  APP_HOST = devEnv.APP_HOST;
}

let OAUTH_CLIENT_ID: string;
try {
  OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID || 'OAUTH_CLIENT_ID env missing during production build';
} catch (e) {
  OAUTH_CLIENT_ID = devEnv.OAUTH_CLIENT_ID;
}

export const env = {
  NODE_ENV,
  APP_HOST,
  OAUTH_CLIENT_ID,
};
