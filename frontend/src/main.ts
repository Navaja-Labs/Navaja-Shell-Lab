import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Application root was not found.");

app.innerHTML = `
  <main class="layout">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Navaja Shell Lab home">
        <span class="brand-mark">N</span>
        <span>NAVAJA <strong>SHELL LAB</strong></span>
      </a>
      <div class="top-actions">
        <span class="status"><i></i> SIMULATOR ONLINE</span>
        <button id="language" class="language" type="button">ES / EN</button>
      </div>
    </header>
    <section class="workspace">
      <aside class="sidebar">
        <p class="eyebrow">LAB ENVIRONMENT</p>
        <div class="side-item active"><span>⌘</span> Terminal</div>
        <div class="side-item"><span>▤</span> Filesystem <small>SOON</small></div>
        <div class="side-item"><span>◉</span> Processes <small>SOON</small></div>
        <div class="side-item"><span>♙</span> Users & permissions <small>SOON</small></div>
        <div class="sidebar-note">
          <span class="note-icon">!</span>
          <p><strong>Safe sandbox</strong><br />Commands run in a virtual environment, never on your computer.</p>
        </div>
        <div class="version">NAVAJA SHELL LAB <span>v0.1.0 · PRE-ALPHA</span></div>
      </aside>
      <section class="terminal-panel">
        <div class="terminal-heading">
          <div><span class="window-dot red"></span><span class="window-dot yellow"></span><span class="window-dot green"></span></div>
          <span>student@navaja: ~</span>
          <span class="terminal-tag">C++ ENGINE</span>
        </div>
        <div id="terminal" class="terminal" role="log" aria-live="polite">
          <div class="welcome">
            <pre class="ascii"> _   _    _    ____   _   _    _    <br>| \ | |  / \  / ___| / \ | |  / \   <br>|  \| | / _ \ \___ \/ _ \| | / _ \  <br>| |\  |/ ___ \ ___) / ___ \ |/ ___ \ <br>|_| \_/_/   \_\____/_/   \_\_/_/   \_\</pre>
            <h1>Welcome to <span>Navaja Shell Lab</span></h1>
            <p>Your Linux learning environment. Type <code>help</code> to explore available commands.</p>
            <p class="muted">The C++ simulation engine is under active development.</p>
          </div>
          <div id="history"></div>
          <form id="command-form" class="command-line">
            <label for="command"><span class="prompt-user">student@navaja</span>:<span class="prompt-path">~</span>$</label>
            <input id="command" autocomplete="off" spellcheck="false" autofocus aria-label="Terminal command" />
          </form>
        </div>
        <footer class="terminal-footer"><span>● VIRTUAL ENVIRONMENT</span><span>NO HOST COMMAND EXECUTION</span></footer>
      </section>
    </section>
  </main>
`;

const input = document.querySelector<HTMLInputElement>("#command")!;
const history = document.querySelector<HTMLDivElement>("#history")!;
const terminal = document.querySelector<HTMLDivElement>("#terminal")!;
const form = document.querySelector<HTMLFormElement>("#command-form")!;
const promptPath = document.querySelector<HTMLElement>(".prompt-path")!;
const promptLabel = document.querySelector<HTMLElement>(".terminal-heading > span:nth-child(2)")!;
let cwd = "~";
const files = new Set(["README.txt", "Documents/", "Downloads/"]);

function print(text: string, className = "output"): void {
  const line = document.createElement("div");
  line.className = className;
  line.textContent = text;
  history.append(line);
  terminal.scrollTop = terminal.scrollHeight;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  print(`student@navaja:${cwd}$ ${value}`, "command-echo");
  const [cmd, ...args] = value.split(/\s+/);
  let output = "";
  switch (cmd) {
    case "help": output = "Available in the preview: help, pwd, ls, whoami, uname, echo, clear"; break;
    case "pwd": output = cwd === "~" ? "/home/student" : `/home/student/${cwd}`; break;
    case "whoami": output = "student"; break;
    case "uname": output = "Navaja-Lab 0.1.0 (simulated kernel)"; break;
    case "ls": output = [...files].join("   ") || "(empty)"; break;
    case "echo": output = args.join(" "); break;
    case "clear": history.replaceChildren(); input.value = ""; return;
    default: output = `${cmd}: command not found. The C++ engine integration is coming next.`;
  }
  if (output) print(output);
  input.value = "";
  promptPath.textContent = cwd;
  promptLabel.textContent = `student@navaja: ${cwd}`;
});

document.querySelector<HTMLButtonElement>("#language")!.addEventListener("click", () => {
  print("Language selector is being prepared. / Selector de idioma en desarrollo.", "muted");
});
