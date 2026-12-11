// Shared edge logic for edwardops.com, used by both
//   - src/worker.js            (Cloudflare Workers + static assets, current setup)
//   - functions/_middleware.js (Cloudflare Pages Functions)
// When the site is requested from a terminal (curl, wget, httpie, xh) it returns
// a plain-text business card instead of HTML, and it redirects www to the apex.

const G = "\x1b[32m", C = "\x1b[36m", B = "\x1b[1m", D = "\x1b[2m", R = "\x1b[0m";

const W = 62; // inner width of the box
const row = (label, text, color = "") => {
  // label === null -> no label column (full-width line)
  const col = label === null ? "" : label.padEnd(9);
  const pad = " ".repeat(Math.max(0, W - 2 - (col + text).length));
  const lab = label ? `${D}${col}${R}` : col;
  return `${G}  │${R}  ${lab}${color}${text}${R}${pad}${G}│${R}`;
};
const line = (l, r) => `${G}  ${l}${"─".repeat(W)}${r}${R}`;

function card(host) {
  return [
    "",
    line("┌", "┐"),
    row(null, "Eduard Blbulyan", B),
    row(null, "DevOps & Cloud Engineer · Yerevan, Armenia", C),
    line("├", "┤"),
    row("now", "Systems Engineer @ Synergy International Systems"),
    row("", "Co-Founder & CTO @ Icarus Tech"),
    row("stack", "Kubernetes · Helm · ArgoCD · AWS · Ansible"),
    row("", "Jenkins · Prometheus · Grafana · ELK · Linux"),
    line("├", "┤"),
    row("email", "eduardblbulyan@gmail.com"),
    row("linkedin", "linkedin.com/in/edward-blbulyan-a700492a0"),
    row("github", "github.com/eduardblbulyan"),
    row("telegram", "t.me/edblbulyan"),
    row("web", `https://${host}`),
    line("└", "┘"),
    "",
    `  ${D}cv:${R} curl -LO https://${host}/assets/CV_Eduard_Blbulyan.pdf`,
    "",
    "",
  ].join("\n");
}

const CLI = /^(curl|wget|httpie|xh)\//i;

/**
 * @param {Request} request
 * @param {() => Promise<Response>} next  serves the static site
 */
export async function handle(request, next) {
  const url = new URL(request.url);

  // www.edwardops.com -> edwardops.com (single canonical host)
  if (url.hostname.startsWith("www.")) {
    url.hostname = url.hostname.slice(4);
    return Response.redirect(url.toString(), 301);
  }

  const ua = request.headers.get("user-agent") || "";
  if (CLI.test(ua) && (url.pathname === "/" || url.pathname === "/card")) {
    return new Response(card(url.host), {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=300",
        "vary": "User-Agent",
      },
    });
  }
  return next();
}
