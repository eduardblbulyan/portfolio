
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
  "about.md": "about", "services.tf": "services", "experience.yaml": "experience",
  "stack.yaml": "stack", "contact.sh": "contact",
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

const CAREER = "2021-09-01";   // first role in the CV (backend)
const PODS = [
  ["azure", "cloud"], ["aws", "cloud"], ["gcp", "cloud"], ["hetzner", "cloud"],
  ["kubernetes", "platform"], ["rancher-rke2", "platform"], ["istio", "platform"], ["velero", "platform"],
  ["terraform", "iac"], ["opentofu", "iac"], ["packer", "iac"], ["ansible", "iac"],
  ["github-actions", "cicd"], ["gitlab-ci", "cicd"], ["azure-devops", "cicd"], ["argocd", "gitops"], ["flux", "gitops"],
  ["vault-openbao", "devsecops"], ["kyverno", "devsecops"], ["falco", "devsecops"], ["trivy", "devsecops"],
  ["cosign", "devsecops"], ["wazuh", "devsecops"], ["keycloak", "devsecops"],
  ["lgtm-stack", "observability"], ["elk", "observability"], ["opentelemetry", "observability"], ["victoriametrics", "observability"],
  ["cilium", "network"], ["envoy", "network"], ["coraza-waf", "network"], ["wireguard", "network"],
  ["cloudnative-pg", "data"], ["patroni", "data"], ["ceph", "data"], ["minio", "data"], ["kafka", "data"],
  ["dvc", "mlops"], ["cuda", "mlops"], ["rag", "mlops"], ["mcp", "mlops"],
  ["python", "dev"], ["go", "dev"], ["bash", "dev"],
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
      `${k("Role")}: Cloud Architect · DevOps Engineer`,
      `${k("Host")}: Volo Global`,
      `${k("Also")}: Co-Founder, Icarus Tech`,
      `${k("Location")}: Yerevan, Armenia (UTC+4)`,
      `${k("Uptime")}: ${age(CAREER)} in tech`,
      `${k("Clouds")}: azure, aws, gcp, hetzner, oci`,
      `${k("Domains")}: cloud, platform, iac, cicd,`,
      `         devsecops, observability, mlops`,
      `${k("Shell")}: bash, python, go`,
      `${k("Achievement")}: DevOps Architect @ KodeKloud`,
      `${k("Hobby")}: 3000+ h in Factorio`,
      `${k("Languages")}: hy, ru, en`,
      `${k("Contact")}: eduardblbulyan@gmail.com`,
    ].join("\n");
    const sw = ["#2a2d32", "#4a4f57", "#6f7680", "#9aa1aa", "#c3c8ce", "#e6e9ec", "#57e38f", "#9fb4c9"]
      .map((c) => `<i style="background:${c}"></i>`).join("");
    return [{ html: `<div class="neo"><pre>${esc(art)}</pre><div>${info}<div class="neo-swatch">${sw}</div></div></div>` }];
  },

  whoami: () => ["eduard — Cloud Architect &amp; DevOps Engineer, Yerevan", dim("run 'neofetch' for the long version")],

  kubectl: (args) => {
    const [verb, what] = args;
    if (verb !== "get") return [`<span class="t-err">error: try 'kubectl get pods' or 'kubectl get nodes'</span>`];
    if (/^(pods?|po)$/.test(what || "")) {
      return [
        dim(`${pad("NAMESPACE", 15)}${pad("NAME", 26)}${pad("READY", 7)}${pad("STATUS", 10)}RESTARTS`),
        ...PODS.map(([n, ns]) => `${pad(ns, 15)}${pad(`${n}-${hash(n)}`, 26)}${pad("1/1", 7)}${ok(pad("Running", 10))}0`),
        "",
        dim(`${PODS.length} pods across ${new Set(PODS.map((p) => p[1])).size} namespaces · full list: cd stack`),
      ];
    }
    if (/^(nodes?|no)$/.test(what || "")) {
      return [
        dim(`${pad("NAME", 16)}${pad("STATUS", 26)}${pad("ROLES", 24)}AGE`),
        `${pad("volo-global", 16)}${ok(pad("Ready", 26))}${pad("cloud-architect", 24)}${age("2026-09-01")}`,
        `${pad("icarus-tech", 16)}${ok(pad("Ready", 26))}${pad("co-founder", 24)}${age("2026-05-01")}`,
        `${pad("synergy-intl", 16)}${pad("Ready,SchedulingDisabled", 26)}${pad("systems-engineer-ii", 24)}drained 2026-09`,
        `${pad("huddle-systems", 16)}${pad("Ready,SchedulingDisabled", 26)}${pad("backend-developer", 24)}drained 2023-07`,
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
      ["7f3a91c2e0b4", "icarus/cad-editor", "Up, building", "cad-viewer-editor"],
      ["e2b7d0a51c93", "cloudflare/workers", "Up, healthy", "edwardops.com"],
    ];
    if (all) {
      rows.push(["c19e44d8a2f1", "synergy/pfm-indicata-ecase", "Exited (0) 2026-09", "synergy-client-rollouts"]);
      rows.push(["4d8f2b6e9a07", "huddle/api:fastapi", "Exited (0) 2023-07", "huddle-mobile-backend"]);
    }
    return [
      dim(`${pad("CONTAINER ID", 14)}${pad("IMAGE", 28)}${pad("STATUS", 20)}NAMES`),
      ...rows.map(([id, img, st, name]) => `${pad(id, 14)}${pad(img, 28)}${(st.startsWith("Up") ? ok : (x) => x)(pad(st, 20))}${name}`),
      ...(all ? [] : ["", dim("tip: docker ps -a shows exited containers too")]),
    ];
  },

  terraform: (args) => {
    if (args[0] !== "plan") return [`<span class="t-err">try 'terraform plan'</span>`];
    return [
      "Terraform will perform the following actions:",
      "",
      `  ${ok("+")} service.cloud_architecture     ${dim("Azure, AWS, GCP · HA, secure, migrations")}`,
      `  ${ok("+")} service.platform_kubernetes    ${dim("AKS, EKS, RKE2 · mesh, autoscaling")}`,
      `  ${ok("+")} service.iac_automation         ${dim("Terraform/OpenTofu, Packer, Ansible")}`,
      `  ${ok("+")} service.cicd_gitops            ${dim("GitHub/GitLab CI, Azure DevOps, ArgoCD")}`,
      `  ${ok("+")} service.devsecops              ${dim("Trivy, Cosign, Kyverno, Vault, Wazuh")}`,
      `  ${ok("+")} service.observability_ops      ${dim("LGTM, ELK, OTel · runbooks, on-call")}`,
      `  ${ok("+")} service.mlops_ai_infra         ${dim("CUDA, DVC, RAG, MCP")}`,
      `  ${ok("+")} service.cost_optimisation      ${dim("right-sizing, reservations, autoscaling")}`,
      "",
      `<b>Plan:</b> 8 to add, 0 to change, 0 to destroy.`,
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
  uptime: () => [`up ${age(CAREER)}, load average: cloud · platform · security`],
  factorio: () => {
    document.getElementById("factory")?.scrollIntoView({ behavior: "smooth" });
    return ["3000+ hours. The factory must grow.", dim("(same instinct as infrastructure: automate it, then scale it)"), dim("→ check the bottom of this page")];
  },
};
const ALIASES = { "?": "help", about: "whoami", "ll": "ls", "dir": "ls", "k": "kubectl", "cls": "clear" };
const COMPLETIONS = [
  "help", "neofetch", "whoami", "kubectl get pods", "kubectl get nodes", "docker ps -a", "terraform plan",
  "ls", "clear", "contact", "history", "pwd", "date", "uptime", "factorio",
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
