// Cloudflare Pages Functions entry. The logic lives in src/edge.js.
import { handle } from "../src/edge.js";

export const onRequest = ({ request, next }) => handle(request, next);
