// Footer year + domain hint
document.getElementById("year").textContent = new Date().getFullYear();
document.querySelectorAll(".domain").forEach((el) => {
  if (location.hostname && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    el.textContent = location.hostname;
  }
});

// Interactive terminal
const out = document.getElementById("term-out");
const form = document.getElementById("term-form");
const input = document.getElementById("term-input");
const body = document.getElementById("term");

const COMMANDS = {
  help: () => [
    "available commands:",
    "  <k>whoami</k>      who I am",
    "  <k>skills</k>      tech stack",
    "  <k>experience</k>  where I've worked",
    "  <k>projects</k>    things I've built",
    "  <k>contact</k>     how to reach me",
    "  <k>cv</k>          download my CV",
    "  <k>clear</k>       clear the screen",
  ],
  whoami: () => [
    "Eduard Blbulyan — DevOps & Cloud Engineer, Yerevan",
    "Systems Engineer @ Synergy International Systems",
    "Co-Founder & CTO @ Icarus Tech",
  ],
  skills: () => [
    "<k>cloud/iac</k>     AWS, Ansible, Puppet, Vault",
    "<k>containers</k>    Kubernetes, Helm, ArgoCD",
    "<k>ci/cd</k>         Jenkins, GitHub Actions",
    "<k>observability</k> Prometheus, Grafana, ELK",
    "<k>virt</k>          Proxmox, vSphere, Vagrant, VirtualBox",
    "<k>systems</k>       Linux, Bash, Nginx, AD, Wireshark",
    "<k>backend</k>       Python (Django, FastAPI), PostgreSQL, Redis, RabbitMQ",
  ],
  experience: () => [
    "<k>2026—now</k>  Co-Founder & CTO · Icarus Tech",
    "<k>2025—now</k>  Systems Engineer · Synergy International Systems",
    "<k>2024—2025</k> Backend Developer · Huddle Systems",
  ],
  projects: () => [
    "• CAD viewer & editor (Icarus Tech)",
    "• Enterprise rollouts: PHM, Indicata, eCase, Auxilium",
    "• Huddle mobile app backend",
    "• This site: Cloudflare Pages + edge functions",
    "→ scroll to <a href='#projects'>#projects</a> for details",
  ],
  contact: () => [
    "email: <a href='mailto:eduardblbulyan@gmail.com'>eduardblbulyan@gmail.com</a>",
    "linkedin: <a href='https://www.linkedin.com/in/edward-blbulyan-a700492a0/' target='_blank' rel='noopener'>edward-blbulyan</a>",
    "github: <a href='https://github.com/eduardblbulyan' target='_blank' rel='noopener'>eduardblbulyan</a>",
    "→ or jump to <a href='#contact'>#contact</a>",
  ],
  cv: () => {
    const a = document.createElement("a");
    a.href = "/assets/CV_Eduard_Blbulyan.pdf";
    a.download = "";
    a.click();
    return ["downloading CV_Eduard_Blbulyan.pdf ..."];
  },
  ls: () => ["about  experience  skills  projects  contact  CV_Eduard_Blbulyan.pdf"],
  sudo: () => ["<e>nice try. this incident will be reported.</e>"],
  pwd: () => ["/home/eduard"],
  date: () => [new Date().toString()],
  uptime: () => ["up and running, 99.99% SLO 😉"],
};
const ALIASES = { "?": "help", about: "whoami", exp: "experience", "kubectl": "skills", "cat": "whoami" };

function fmt(line) {
  return line.replace(/<k>(.*?)<\/k>/g, '<span class="t-key">$1</span>')
             .replace(/<e>(.*?)<\/e>/g, '<span class="t-err">$1</span>');
}
function print(cmd, lines) {
  if (cmd !== null) {
    const c = document.createElement("div");
    c.className = "t-cmd";
    c.textContent = cmd;
    out.appendChild(c);
  }
  lines.forEach((l) => {
    const d = document.createElement("div");
    d.className = "t-out";
    d.innerHTML = fmt(l);
    out.appendChild(d);
  });
  body.scrollTop = body.scrollHeight;
}
function run(raw) {
  const cmd = raw.trim();
  if (!cmd) return print("", []);
  const name = cmd.split(/\s+/)[0].toLowerCase();
  if (name === "clear") { out.innerHTML = ""; return; }
  const fn = COMMANDS[name] || COMMANDS[ALIASES[name]];
  print(cmd, fn ? fn() : [`<e>command not found: ${name.replace(/[<>&]/g, "")}</e> — try 'help'`]);
}

const history = [];
let hi = 0;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (input.value.trim()) history.push(input.value);
  hi = history.length;
  run(input.value);
  input.value = "";
});
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && hi > 0) { input.value = history[--hi]; e.preventDefault(); }
  if (e.key === "ArrowDown") { hi = Math.min(history.length, hi + 1); input.value = history[hi] || ""; }
});
body.addEventListener("click", () => {
  if (!window.getSelection().toString()) input.focus({ preventScroll: true });
});

// Intro: "type" whoami, then show help hint
(async function intro() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const typed = "whoami";
  if (!reduce) {
    for (let i = 1; i <= typed.length; i++) {
      input.value = typed.slice(0, i);
      await new Promise((r) => setTimeout(r, 90));
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  input.value = "";
  print(typed, COMMANDS.whoami());
  print(null, ["", "type <k>help</k> to see what else I can do."]);
})();
