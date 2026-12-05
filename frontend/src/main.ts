import "./style.css";

interface CommandResult {
  output: string;
  success: boolean;
  clear_screen: boolean;
}

interface ShellInstance {
  execute(input: string): CommandResult;
  prompt(): string;
}

interface NavajaModule {
  Shell: new () => ShellInstance;
}

type ModuleFactory = (options?: {
  locateFile?: (path: string) => string;
}) => Promise<NavajaModule>;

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
        <span class="status"><i></i><span data-i18n="online">SIMULATOR ONLINE</span></span>
        <button id="language" class="language" type="button" aria-label="Change language">ES</button>
      </div>
    </header>
    <section class="workspace">
      <aside class="sidebar">
        <p class="eyebrow" data-i18n="environment">LAB ENVIRONMENT</p>
        <div class="side-item active"><span>⌘</span><span data-i18n="terminal">Terminal</span></div>
        <div class="side-item disabled"><span>▤</span><span data-i18n="filesystem">Filesystem</span><small>SOON</small></div>
        <div class="side-item disabled"><span>◉</span><span data-i18n="processes">Processes</span><small>SOON</small></div>
        <div class="side-item disabled"><span>♙</span><span data-i18n="users">Users & permissions</span><small>SOON</small></div>
        <div class="sidebar-note">
          <span class="note-icon">!</span>
          <p><strong data-i18n="safe">Safe sandbox</strong><br /><span data-i18n="safeText">Commands run in a virtual environment, never on your computer.</span></p>
        </div>
        <div class="version">NAVAJA SHELL LAB <span>v0.1.0 · PRE-ALPHA</span></div>
      </aside>
      <section class="terminal-panel">
        <div class="terminal-heading">
          <div><span class="window-dot red"></span><span class="window-dot yellow"></span><span class="window-dot green"></span></div>
          <span id="window-prompt">student@navaja: /home/student</span>
          <span class="terminal-tag">C++ / WASM</span>
        </div>
        <div id="terminal" class="terminal" role="log" aria-live="polite">
          <div class="welcome">
            <pre class="ascii"> _   _    _    ____   _   _    _    
| \\ | |  / \\  / ___| / \\ | |  / \\   
|  \\| | / _ \\ \\___ \\/ _ \\| | / _ \\  
| |\\  |/ ___ \\ ___) / ___ \\ |/ ___ \\ 
|_| \\_/_/   \\_\\____/_/   \\_\\_/_/   \\_\\</pre>
            <h1>Welcome to <span>Navaja Shell Lab</span></h1>
            <p data-i18n="intro">A lightweight Linux learning environment. Type <code>help</code> to explore commands.</p>
            <p class="muted" id="engine-status" data-i18n="loading">C++ engine loads only when you run your first command.</p>
          </div>
          <div id="history"></div>
          <form id="command-form" class="command-line">
            <label for="command"><span class="prompt-user">student@navaja</span>:<span class="prompt-path">~</span>$</label>
            <input id="command" maxlength="4096" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus aria-label="Terminal command" />
          </form>
        </div>
        <footer class="terminal-footer"><span>● <span data-i18n="virtual">VIRTUAL ENVIRONMENT</span></span><span data-i18n="noHost">NO HOST COMMAND EXECUTION</span></footer>
      </section>
    </section>
  </main>
`;

const input = document.querySelector<HTMLInputElement>("#command")!;
const history = document.querySelector<HTMLDivElement>("#history")!;
const terminal = document.querySelector<HTMLDivElement>("#terminal")!;
const form = document.querySelector<HTMLFormElement>("#command-form")!;
const promptPath = document.querySelector<HTMLElement>(".prompt-path")!;
const promptLabel = document.querySelector<HTMLElement>("#window-prompt")!;
const engineStatus = document.querySelector<HTMLElement>("#engine-status")!;
const languageButton = document.querySelector<HTMLButtonElement>("#language")!;

const translations = {
  en: {
    online: "SIMULATOR ONLINE", environment: "LAB ENVIRONMENT", terminal: "Terminal",
    filesystem: "Filesystem", processes: "Processes", users: "Users & permissions",
    safe: "Safe sandbox", safeText: "Commands run in a virtual environment, never on your computer.",
    intro: "A lightweight Linux learning environment. Type help to explore commands.",
    loading: "The C++ engine loads only when you run your first command.",
    virtual: "VIRTUAL ENVIRONMENT", noHost: "NO HOST COMMAND EXECUTION",
    loadingError: "Could not load the C++ engine. Build the WebAssembly module and reload."
  },
  es: {
    online: "SIMULADOR EN LÍNEA", environment: "ENTORNO DE LABORATORIO", terminal: "Terminal",
    filesystem: "Sistema de archivos", processes: "Procesos", users: "Usuarios y permisos",
    safe: "Entorno seguro", safeText: "Los comandos se ejecutan en un entorno virtual, nunca en tu equipo.",
    intro: "Un laboratorio Linux ligero. Escribe help para explorar los comandos.",
    loading: "El motor C++ solo se carga al ejecutar tu primer comando.",
    virtual: "ENTORNO VIRTUAL", noHost: "NO EJECUTA COMANDOS DEL EQUIPO",
    loadingError: "No se pudo cargar el motor C++. Compila WebAssembly y recarga la página."
  }
} as const;

let language: "en" | "es" = "es";
let shell: ShellInstance | null = null;
let enginePromise: Promise<ShellInstance> | null = null;
const MAX_OUTPUT_LINES = 200;

function setLanguage(next: "en" | "es"): void {
  language = next;
  document.documentElement.lang = next;
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n as keyof typeof translations.en;
    element.textContent = translations[next][key];
  });
  languageButton.textContent = next.toUpperCase();
}

function print(text: string, className = "output"): void {
  const line = document.createElement("div");
  line.className = className;
  line.textContent = text;
  history.append(line);
  while (history.childElementCount > MAX_OUTPUT_LINES) {
    history.firstElementChild?.remove();
  }
  terminal.scrollTop = terminal.scrollHeight;
}

async function loadEngine(): Promise<ShellInstance> {
  if (shell) return shell;
  if (!enginePromise) {
    engineStatus.textContent = language === "es" ? "Cargando motor C++…" : "Loading C++ engine…";
    enginePromise = (async () => {
      const moduleUrl = `${import.meta.env.BASE_URL}wasm/navaja_shell.js`;
      const imported = await import(/* @vite-ignore */ moduleUrl) as { default: ModuleFactory };
      const module = await imported.default({
        locateFile: (path) => `${import.meta.env.BASE_URL}wasm/${path}`
      });
      shell = new module.Shell();
      engineStatus.textContent = language === "es" ? "Motor C++ listo. Entorno aislado." : "C++ engine ready. Isolated environment.";
      engineStatus.classList.add("engine-ready");
      return shell;
    })().catch((error: unknown) => {
      enginePromise = null;
      engineStatus.textContent = translations[language].loadingError;
      throw error;
    });
  }
  return enginePromise;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value || input.disabled) return;

  const currentPrompt = shell?.prompt() ?? "student@navaja:/home/student$ ";
  const currentPath = currentPrompt.slice("student@navaja:".length, currentPrompt.lastIndexOf("$"));
  print(`student@navaja:${currentPath === "/home/student" ? "~" : currentPath}$ ${value}`, "command-echo");
  input.value = "";
  input.disabled = true;

  try {
    const engine = await loadEngine();
    const result = engine.execute(value);
    if (result.clear_screen) {
      history.replaceChildren();
    } else if (result.output) {
      print(result.output);
    }

    const prompt = engine.prompt();
    const path = prompt.slice("student@navaja:".length, prompt.lastIndexOf("$"));
    promptPath.textContent = path === "/home/student" ? "~" : path;
    promptLabel.textContent = `student@navaja: ${path}`;
  } catch {
    print(translations[language].loadingError, "error");
  } finally {
    input.disabled = false;
    input.focus();
  }
});

languageButton.addEventListener("click", () => {
  setLanguage(language === "en" ? "es" : "en");
});
setLanguage("es");\nvoid import("./lab");
