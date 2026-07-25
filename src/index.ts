import {env} from "@/env.ts";
import {serve} from "bun";
import index from "./index.html";

const port = (new URL(env.APP_HOST)).port || 3000;

const server = serve({
  port,
  routes: {
    // Serve index.html for root only to match GitHub pages behaviour
    "/": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: false,
  },
});

console.log(`Server running at ${server.url}`);
