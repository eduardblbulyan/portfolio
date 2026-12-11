// Cloudflare Workers entry (Workers + static assets). The logic lives in ./edge.js;
// everything that isn't the curl card or the www redirect is served from ./public.
import { handle } from "./edge.js";

export default {
  fetch: (request, env) => handle(request, () => env.ASSETS.fetch(request)),
};
