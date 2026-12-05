import "./style.css";
type View = "files" | "processes" | "users" | "packages" | "scripts" | "themes" | "docs";
const names: View[] = ["files","processes","users","packages","scripts","themes","docs"];
const labels: Record<View,string> = {files:"Archivos",processes:"Procesos",users:"Usuarios y permisos",packages:"Paquetes",scripts:"Editor de scripts",themes:"Temas",docs:"Documentación"};
let active: View = "files"; let currentPath="/home/student"; let chosenTheme=localStorage.getItem("navaja-theme") || "dark";
let accounts=[{name:"student",group:"students",permissions:"rwx"}]; const installed=new Set(["coreutils","nano"]);
const proc=[["1","init","En ejecución","1.2 MiB"],["12","shell","En ejecución","2.4 MiB"],["24","virtual-fs","En espera","0.8 MiB"],["31","lesson-daemon","En espera","0.5 MiB"]];
const catalog=[["coreutils","Comandos básicos"],["nano","Editor de texto"],["grep","Búsqueda de texto"],["find","Búsqueda de archivos"],["tar","Archivos comprimidos"],["python-demo","Intérprete educativo"]];
const root=document.querySelector<HTMLElement>(".sidebar"); const workspace=document.querySelector<HTMLElement>(".workspace");
if(root && workspace){
 const terminal=document.querySelector<HTMLElement>(".terminal-panel");
 const nav=document.createElement("div"); nav.className="lab-nav"; nav.innerHTML=names.map(n=>"<button data-lab-view="+n+">"+labels[n]+"</button>").join(""); root.append(nav);
 const panel=document.createElement("section"); panel.id="lab-panel"; panel.className="lab-panel"; workspace.append(panel);
 function render(){ if(terminal) terminal.hidden=true; panel.hidden=false; panel.innerHTML="<header><small>NAVAJA / LAB</small><h2>"+labels[active]+"</h2></header>"+body(); bind(); }
 function body():string {
 if(active==="files") return '<div class="lab-card"><div class="lab-toolbar"><input id="lab-path" value="'+currentPath+'"><button id="lab-refresh">Actualizar</button><button id="lab-mkdir">Nueva carpeta</button><button id="lab-touch">Nuevo archivo</button></div><div id="lab-files">Cargando…</div><p>El explorador solo accede al sistema de archivos virtual.</p></div>';
 if(active==="processes") return '<div class="lab-card"><p>Procesos ficticios del laboratorio; no son procesos reales del dispositivo.</p><table><tr><th>PID</th><th>Proceso</th><th>Estado</th><th>Memoria</th></tr>'+proc.map(p=>"<tr>"+p.map(v=>"<td>"+v+"</td>").join("")+"</tr>").join("")+"</table></div>';
 if(active==="users") return '<div class="lab-card"><p>Cuentas y permisos simulados; no modifican usuarios del sistema operativo.</p><button id="lab-add-user">Añadir usuario</button><table><tr><th>Usuario</th><th>Grupo</th><th>Permisos</th></tr>'+accounts.map(u=>"<tr><td>"+u.name+"</td><td>"+u.group+"</td><td>"+u.permissions+"</td></tr>").join("")+"</table></div>';
 if(active==="packages") return '<div class="lab-grid">'+catalog.map(p=>'<article><b>'+p[0]+'</b><p>'+p[1]+'</p><button data-package="'+p[0]+'">'+(installed.has(p[0])?"Quitar":"Instalar")+'</button><small>'+(installed.has(p[0])?"Instalado":"Disponible")+'</small></article>').join("")+"</div>";
 if(active==="scripts") return '<div class="lab-card"><p>Un comando por línea. Se ejecutan en el motor C++ virtual.</p><textarea id="lab-script"># Mi script\necho Hola desde Navaja\npwd\nls</textarea><button id="lab-run-script">Ejecutar script</button><pre id="lab-script-output"></pre></div>';
 if(active==="themes") return '<div class="lab-grid">'+["dark","midnight","light"].map(v=>'<article><b>'+v+'</b><button data-theme="'+v+'">'+(chosenTheme===v?"✓ Seleccionado":"Aplicar")+'</button></article>').join("")+"</div>";
 return '<div class="lab-card"><p>Comandos disponibles en la terminal virtual:</p><table><tr><th>Comando</th><th>Descripción</th></tr>'+[["help","Ayuda"],["pwd","Ruta actual"],["ls","Listar archivos"],["cd","Cambiar directorio"],["mkdir","Crear carpeta"],["touch","Crear archivo"],["cat","Leer archivo"],["echo","Imprimir texto"],["whoami","Usuario actual"],["uname","Kernel simulado"],["clear","Limpiar terminal"]].map(p=>"<tr><td><code>"+p[0]+"</code></td><td>"+p[1]+"</td></tr>").join("")+"</table><p>El entorno limita la entrada a 4096 caracteres, el historial a 200 líneas y el sistema de archivos a 2048 nodos. No ejecuta comandos del equipo.</p></div>";
 }
 async function shell(){ const input=document.querySelector<HTMLInputElement>("#command"); if(!input) throw Error("Terminal unavailable"); input.focus(); input.dispatchEvent(new Event("focus")); const form=document.querySelector<HTMLFormElement>("#command-form"); if(!form) throw Error("Terminal form unavailable"); return new Promise<void>((resolve,reject)=>{const old=form.onsubmit;form.onsubmit=async e=>{e.preventDefault();try{await new Promise(r=>setTimeout(r,0)); resolve();}catch(err){reject(err);}finally{form.onsubmit=old;}};}); }
 async function execute(cmd:string):Promise<string>{ const input=document.querySelector<HTMLInputElement>("#command"); const form=document.querySelector<HTMLFormElement>("#command-form"); if(!input||!form) return "Terminal engine unavailable"; input.value=cmd; form.requestSubmit(); await new Promise(r=>setTimeout(r,60)); return "Comando enviado a la sesión activa."; }
 async function refresh(){const box=document.querySelector<HTMLElement>("#lab-files");if(!box)return;const out=await execute("ls "+currentPath);box.textContent=out+" · abre Terminal para ver el resultado detallado."; }
 function bind(){
 document.querySelector("#lab-refresh")?.addEventListener("click",()=>{currentPath=(document.querySelector<HTMLInputElement>("#lab-path")?.value||currentPath);refresh();});
 document.querySelector("#lab-path")?.addEventListener("change",e=>{currentPath=(e.target as HTMLInputElement).value;});
 document.querySelector("#lab-mkdir")?.addEventListener("click",()=>{const n=prompt("Nombre de carpeta");if(n)execute("mkdir "+n).then(refresh);});
 document.querySelector("#lab-touch")?.addEventListener("click",()=>{const n=prompt("Nombre de archivo");if(n)execute("touch "+n).then(refresh);});
 document.querySelector("#lab-add-user")?.addEventListener("click",()=>{const n=prompt("Nombre de usuario");if(n&&/^[a-z_][a-z0-9_-]{0,31}$/i.test(n)&&!accounts.some(u=>u.name===n)){accounts.push({name:n,group:"users",permissions:"r-x"});render();}});
 document.querySelectorAll<HTMLElement>("[data-package]").forEach(b=>b.addEventListener("click",()=>{const n=b.dataset.package!;installed.has(n)?installed.delete(n):installed.add(n);render();}));
 document.querySelectorAll<HTMLElement>("[data-theme]").forEach(b=>b.addEventListener("click",()=>{chosenTheme=b.dataset.theme!;localStorage.setItem("navaja-theme",chosenTheme);document.documentElement.dataset.theme=chosenTheme;render();}));
 document.querySelector("#lab-run-script")?.addEventListener("click",async()=>{const src=document.querySelector<HTMLTextAreaElement>("#lab-script")!.value;const out=document.querySelector<HTMLElement>("#lab-script-output")!;out.textContent="";for(const line of src.split(/\r?\n/)){const c=line.trim();if(c&&!c.startsWith("#")){out.textContent+=await execute(c)+"\n";}}});
 }
 nav.querySelectorAll<HTMLElement>("[data-lab-view]").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.labView as View;render();}));
 const oldNav=document.createElement("div"); oldNav.className="lab-note"; oldNav.textContent="Sandbox: sin acceso al sistema anfitrión"; root.append(oldNav);
 render();
}