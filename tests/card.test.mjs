import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/_middleware.js";

const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
const call = (ua, path = "/") =>
  onRequest({
    request: new Request(`https://example.com${path}`, { headers: { "user-agent": ua } }),
    next: async () => new Response("<html>", { headers: { "content-type": "text/html" } }),
  });

for (const ua of ["curl/8.5.0", "Wget/1.21", "HTTPie/3.2.2", "xh/0.20"]) {
  test(`${ua} gets the plain-text card`, async () => {
    const res = await call(ua);
    assert.match(res.headers.get("content-type"), /^text\/plain/);
    const text = strip(await res.text());
    assert.match(text, /Eduard Blbulyan/);
    assert.match(text, /https:\/\/example\.com/);
  });
}

test("browsers get the HTML page", async () => {
  const res = await call("Mozilla/5.0 (X11; Linux x86_64) Chrome/130");
  assert.equal(await res.text(), "<html>");
});

test("curl on other paths passes through (e.g. CV download)", async () => {
  const res = await call("curl/8.5.0", "/assets/CV_Eduard_Blbulyan.pdf");
  assert.equal(await res.text(), "<html>");
});

test("card box lines all have the same visible width", async () => {
  const text = strip(await (await call("curl/8.5.0")).text());
  const widths = new Set(text.split("\n").filter((l) => /[│┌├└]/.test(l)).map((l) => [...l].length));
  assert.equal(widths.size, 1, `uneven box lines: ${[...widths]}`);
});

test("www redirects to the apex domain, keeping path and query", async () => {
  const res = await onRequest({
    request: new Request("https://www.edwardops.com/assets/x.pdf?a=1"),
    next: async () => new Response("<html>"),
  });
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://edwardops.com/assets/x.pdf?a=1");
});

test("worker entry: curl gets the card, browsers get static assets", async () => {
  const { default: worker } = await import("../src/worker.js");
  const env = { ASSETS: { fetch: async () => new Response("<html>") } };
  const cli = await worker.fetch(new Request("https://edwardops.com/", { headers: { "user-agent": "curl/8.5.0" } }), env);
  assert.match(cli.headers.get("content-type"), /^text\/plain/);
  const web = await worker.fetch(new Request("https://edwardops.com/", { headers: { "user-agent": "Mozilla/5.0" } }), env);
  assert.equal(await web.text(), "<html>");
});
