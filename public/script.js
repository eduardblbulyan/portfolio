// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------------------------------------------------------------- terminal */
const out = document.getElementById("term-out");
const form = document.getElementById("term-form");
const input = document.getElementById("term-input");
const body = document.getElementById("term");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const k = (s) => `<span class="t-key">${s}</span>`;
const ok = (s) => `<span class="t-ok">${s}</span>`;
const dim = (s) => `<span class="t-dim">${s}</span>`;
const link = (href, text, ext = true) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
const pad = (s, n) => String(s).padEnd(n);

const LINKS = {
  email: "mailto:eduardblbulyan@gmail.com",
  telegram: "https://t.me/edblbulyan",
  linkedin: "https://www.linkedin.com/in/edward-blbulyan-a700492a0/",
  github: "https://github.com/eduardblbulyan",
  cv: "/assets/CV_Eduard_Blbulyan.pdf",
  icarus: "https://icarusteam.space",
};
const FILES = {
  "about.md": "about", "services.tf": "services", "experience.yaml": "experience", "stack.yaml": "stack",
  "contact.sh": "contact",
};
const DIRS = ["about", "services", "experience", "stack", "contact"];

// age in kubectl style, derived from dates in the CV
function age(since) {
  const d = Math.max(0, Math.floor((Date.now() - new Date(since)) / 864e5));
  return d < 730 ? `${d}d` : `${Math.floor(d / 365)}y${d % 365}d`;
}
// stable fake pod hash
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).slice(-5).padStart(5, "x"); };

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const INFRA = "2025-11-01", BACKEND = "2024-02-01";
const PODS = [
  ["kubernetes", "containers", INFRA], ["helm", "containers", INFRA], ["argocd", "gitops", INFRA],
  ["jenkins", "ci-cd", INFRA], ["github-actions", "ci-cd", INFRA], ["ansible", "config", INFRA],
  ["puppet", "config", INFRA], ["vault", "security", INFRA], ["prometheus", "observability", INFRA],
  ["grafana", "observability", INFRA], ["elk", "observability", INFRA], ["proxmox", "virt", INFRA],
  ["vsphere", "virt", INFRA], ["aws", "cloud", INFRA], ["linux", "systems", BACKEND], ["nginx", "systems", INFRA],
  ["python", "backend", BACKEND], ["django", "backend", BACKEND], ["fastapi", "backend", BACKEND],
  ["postgresql", "data", BACKEND], ["redis", "data", BACKEND], ["rabbitmq", "data", BACKEND],
];

const COMMANDS = {
  help: () => [
    "available commands:",
    "",
    `  ${k(pad("neofetch", 22))}who I am, at a glance`,
    `  ${k(pad("kubectl get pods", 22))}my skills, running`,
    `  ${k(pad("kubectl get nodes", 22))}where I work / worked`,
    `  ${k(pad("docker ps -a", 22))}projects`,
    `  ${k(pad("terraform plan", 22))}services I offer`,
    `  ${k(pad("ls", 22))}files on this page`,
    `  ${k(pad("cd <section>", 22))}jump to a section, e.g. ${k("cd experience")}`,
    `  ${k(pad("cat <file>", 22))}open a file, e.g. ${k("cat stack.yaml")}`,
    `  ${k(pad("open <target>", 22))}cv | telegram | linkedin | github | email`,
    `  ${k(pad("contact", 22))}how to reach me`,
    `  ${k(pad("clear", 22))}clear the screen`,
    "",
    dim("tip: Tab completes, ↑/↓ browse history"),
  ],

  neofetch: () => {
    const art = [
      "   ______ ____ ",
      "  / ____// __ )",
      " / __/  / __  |",
      "/ /___ / /_/ / ",
      "\\____//_____/  ",
    ].join("\n");
    const info = [
      `${ok("eduard")}@${ok("edwardops.com")}`,
      dim("--------------------"),
      `${k("Role")}: DevOps &amp; Cloud Engineer`,
      `${k("Host")}: Synergy International Systems`,
      `${k("Also")}: Co-Founder &amp; CTO, Icarus Tech`,
      `${k("Location")}: Yerevan, Armenia (UTC+4)`,
      `${k("Uptime")}: ${age(BACKEND)} in tech`,
      `${k("Shell")}: bash, python`,
      `${k("Stack")}: k8s, argocd, ansible, prometheus`,
      `${k("Languages")}: hy, ru, en`,
      `${k("Contact")}: eduardblbulyan@gmail.com`,
    ].join("\n");
    const sw = ["#2a2d32", "#4a4f57", "#6f7680", "#9aa1aa", "#c3c8ce", "#e6e9ec", "#57e38f", "#9fb4c9"]
      .map((c) => `<i style="background:${c}"></i>`).join("");
    return [{ html: `<div class="neo"><pre>${esc(art)}</pre><div>${info}<div class="neo-swatch">${sw}</div></div></div>` }];
  },

  whoami: () => ["eduard — DevOps &amp; Cloud Engineer, Yerevan", dim("run 'neofetch' for the long version")],

  kubectl: (args) => {
    const [verb, what] = args;
    if (verb !== "get") return [`<span class="t-err">error: try 'kubectl get pods' or 'kubectl get nodes'</span>`];
    if (/^(pods?|po)$/.test(what || "")) {
      return [
        dim(`${pad("NAME", 26)}${pad("NAMESPACE", 15)}${pad("READY", 7)}${pad("STATUS", 10)}AGE`),
        ...PODS.map(([n, ns, since]) => `${pad(`${n}-${hash(n)}`, 26)}${pad(ns, 15)}${pad("1/1", 7)}${ok(pad("Running", 10))}${age(since)}`),
        "",
        dim(`${PODS.length} pods · 0 restarts · namespace: skills`),
      ];
    }
    if (/^(nodes?|no)$/.test(what || "")) {
      return [
        dim(`${pad("NAME", 18)}${pad("STATUS", 28)}${pad("ROLES", 26)}AGE`),
        `${pad("icarus-tech", 18)}${ok(pad("Ready", 28))}${pad("control-plane,cto", 26)}${age("2026-10-01")}`,
        `${pad("synergy-intl", 18)}${ok(pad("Ready", 28))}${pad("worker,systems-engineer", 26)}${age(INFRA)}`,
        `${pad("huddle-systems", 18)}${pad("Ready,SchedulingDisabled", 28)}${pad("backend-developer", 26)}drained 2025-07`,
        "",
        dim("details: cd experience"),
      ];
    }
    return [`<span class="t-err">error: the server doesn't have a resource type "${esc(what || "")}"</span>`];
  },

  docker: (args) => {
    if (args[0] !== "ps") return [`<span class="t-err">try 'docker ps -a'</span>`];
    const all = args.includes("-a");
    const rows = [
      ["7f3a91c2e0b4", "icarus/cad-editor", "Up, since 2026-10", "cad-viewer-editor"],
      ["c19e44d8a2f1", "synergy/product-rollouts", "Up, since 2025-11", "phm-indicata-ecase-auxilium"],
      ["e2b7d0a51c93", "cloudflare/pages", "Up, healthy", "edwardops.com"],
    ];
    if (all) rows.push(["4d8f2b6e9a07", "huddle/api:fastapi", "Exited (0) 2025-07", "huddle-mobile-backend"]);
    return [
      dim(`${pad("CONTAINER ID", 14)}${pad("IMAGE", 27)}${pad("STATUS", 21)}NAMES`),
      ...rows.map(([id, img, st, name]) => `${pad(id, 14)}${pad(img, 27)}${(st.startsWith("Up") ? ok : (x) => x)(pad(st, 21))}${name}`),
      ...(all ? [] : ["", dim("tip: docker ps -a shows exited containers too")]),
    ];
  },

  terraform: (args) => {
    if (args[0] !== "plan") return [`<span class="t-err">try 'terraform plan'</span>`];
    return [
      "Terraform will perform the following actions:",
      "",
      `  ${ok("+")} service.infrastructure_setup   ${dim("servers, networks, Proxmox/vSphere, cloud")}`,
      `  ${ok("+")} service.cicd_gitops            ${dim("Jenkins, GitHub Actions, ArgoCD")}`,
      `  ${ok("+")} service.kubernetes             ${dim("clusters, Helm, containerising apps")}`,
      `  ${ok("+")} service.monitoring_support     ${dim("Prometheus, Grafana, ELK, on-call")}`,
      "",
      `<b>Plan:</b> 4 to add, 0 to change, 0 to destroy.`,
      `apply → ${link(LINKS.telegram, "t.me/edblbulyan")} or ${link(LINKS.email, "email", false)}`,
    ];
  },

  ls: () => [Object.keys(FILES).map((f) => (f.endsWith("/") ? k(f) : f)).join("  ") + "  " + ok("CV_Eduard_Blbulyan.pdf")],

  cd: (args) => {
    const t = (args[0] || "~").replace(/\/$/, "");
    if (["~", "/", "..", "home"].includes(t)) { scrollTo("top"); return [dim("→ ~")]; }
    if (DIRS.includes(t)) { scrollTo(t); return [dim(`→ /${t}`)]; }
    return [`<span class="t-err">cd: no such directory: ${esc(t)}</span>`, dim(`try: ${DIRS.join(", ")}`)];
  },

  cat: (args) => {
    const f = args[0];
    if (!f) return [`<span class="t-err">usage: cat &lt;file&gt;</span>`, dim("run 'ls' to see files")];
    if (/^cv/i.test(f)) return COMMANDS.open(["cv"]);
    const id = FILES[f] || FILES[`${f}/`];
    if (!id) return [`<span class="t-err">cat: ${esc(f)}: No such file</span>`];
    scrollTo(id);
    return [dim(`→ scrolled to the ${id} section`)];
  },

  open: (args) => {
    const t = (args[0] || "").toLowerCase();
    if (t === "cv") { const a = document.createElement("a"); a.href = LINKS.cv; a.download = ""; a.click(); return ["downloading CV_Eduard_Blbulyan.pdf …"]; }
    if (LINKS[t]) { window.open(LINKS[t], t === "email" ? "_self" : "_blank", "noopener"); return [`opening ${t} …`]; }
    return [`<span class="t-err">open: unknown target '${esc(t)}'</span>`, dim("try: cv, telegram, linkedin, github, email")];
  },

  contact: () => [
    `${k(pad("email", 10))}${link(LINKS.email, "eduardblbulyan@gmail.com", false)}`,
    `${k(pad("telegram", 10))}${link(LINKS.telegram, "t.me/edblbulyan")}`,
    `${k(pad("linkedin", 10))}${link(LINKS.linkedin, "edward-blbulyan")}`,
    `${k(pad("github", 10))}${link(LINKS.github, "eduardblbulyan")}`,
    `${k(pad("cv", 10))}${link(LINKS.cv, "CV_Eduard_Blbulyan.pdf", false)}`,
  ],

  pwd: () => ["/home/eduard"],
  date: () => [new Date().toString()],
  echo: (args) => [esc(args.join(" "))],
  history: () => hist.map((h, i) => `${dim(String(i + 1).padStart(4))}  ${esc(h)}`),
  sudo: () => [`<span class="t-err">eduard is not in the sudoers file. This incident will be reported.</span>`],
  exit: () => ["logout", dim("…just kidding, you're still here.")],
  uptime: () => [`up ${age(BACKEND)}, load average: hiring · freelance · open-source`],
};
const ALIASES = { "?": "help", about: "whoami", "ll": "ls", "dir": "ls", "k": "kubectl", "cls": "clear" };
const COMPLETIONS = [
  "help", "neofetch", "whoami", "kubectl get pods", "kubectl get nodes", "docker ps -a", "terraform plan",
  "ls", "clear", "contact", "history", "pwd", "date", "uptime",
  ...DIRS.map((d) => `cd ${d}`), ...Object.keys(FILES).map((f) => `cat ${f}`),
  ...["cv", "telegram", "linkedin", "github", "email"].map((t) => `open ${t}`),
];

function print(cmd, lines) {
  if (cmd !== null) {
    const c = document.createElement("div");
    c.className = "t-cmd";
    c.innerHTML = `<span class="g">eduard@edwardops</span>:<span class="b">~</span>$ ${esc(cmd)}`;
    out.appendChild(c);
  }
  lines.forEach((l) => {
    const d = document.createElement("div");
    d.className = "t-out";
    d.innerHTML = typeof l === "object" ? l.html : l;
    out.appendChild(d);
  });
  body.scrollTop = body.scrollHeight;
}

function run(raw) {
  const cmd = raw.trim();
  if (!cmd) return print("", []);
  const [name0, ...args] = cmd.split(/\s+/);
  const name = ALIASES[name0.toLowerCase()] || name0.toLowerCase();
  if (name === "clear") { out.innerHTML = ""; return; }
  const fn = COMMANDS[name];
  print(cmd, fn ? fn(args) : [`<span class="t-err">command not found: ${esc(name0)}</span> ${dim("— try 'help'")}`]);
}

const hist = [];
let hi = 0;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = input.value;
  if (v.trim()) hist.push(v.trim());
  hi = hist.length;
  input.value = "";
  run(v);
});
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
  else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
  else if (e.key === "Tab") {
    e.preventDefault();
    const v = input.value.replace(/^\s+/, "");
    if (!v) return;
    const m = COMPLETIONS.filter((c) => c.startsWith(v));
    if (m.length === 1) input.value = m[0];
    else if (m.length > 1) {
      let p = m[0];
      m.forEach((c) => { while (!c.startsWith(p)) p = p.slice(0, -1); });
      input.value = p;
      print(v, [m.join("   ")]);
    }
  }
});
body.addEventListener("click", () => { if (!window.getSelection().toString()) input.focus({ preventScroll: true }); });

// intro: run neofetch as if typed
(async function intro() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const typed = "neofetch";
  if (!reduce) {
    await new Promise((r) => setTimeout(r, 400));
    for (let i = 1; i <= typed.length; i++) { input.value = typed.slice(0, i); await new Promise((r) => setTimeout(r, 80)); }
    await new Promise((r) => setTimeout(r, 250));
  }
  input.value = "";
  print(typed, COMMANDS.neofetch());
  print(null, ["", `type ${k("help")} to see what else I can do.`]);
})();
