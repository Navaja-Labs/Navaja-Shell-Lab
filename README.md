# Navaja Shell Lab

**An interactive Linux learning environment powered by a C++ simulation engine.**

Navaja Shell Lab is a browser-based laboratory for learning terminal fundamentals without executing commands on the host operating system. Its filesystem, users, permissions and processes are simulated in an isolated virtual environment.

> **Status:** Early development. The C++ command engine is connected to the browser through WebAssembly; additional Linux-like features are being developed.

## Project goals

- A C++20 command interpreter and simulation engine.
- An isolated in-memory virtual filesystem.
- Linux-inspired commands and terminal behavior.
- Simulated users, permissions and processes.
- Browser interface in Spanish and English.
- WebAssembly runtime with no local installation required for users.

## Compatibility

- **Browser app:** current versions of Firefox, Chromium-based browsers (Chrome, Edge, Brave), and Safari with WebAssembly and JavaScript modules enabled.
- **Devices:** desktop, laptop, tablet and mobile browsers with responsive layouts.
- **Operating systems:** Linux, Windows and macOS through a supported browser; no native installation is required to use the web app.
- **Native engine:** portable C++20 source built with CMake and a compatible compiler on Linux, Windows or macOS. Platform-specific packaging is not yet provided.
- **Older browsers:** unsupported if they lack WebAssembly, ES modules or modern DOM APIs.

The browser build is deployed automatically to GitHub Pages after pushes to `main`. The app uses a repository-aware base path so its WebAssembly files also load correctly from the project site.

## Technology

| Technology | Responsibility |
| --- | --- |
| C++20 | Main simulation engine |
| CMake | Native and WebAssembly builds |
| Emscripten | Compile the C++ engine to WebAssembly |
| TypeScript | Browser application |
| HTML / CSS | Lightweight user interface |
| Vite | Frontend development and production builds |

## Low-memory design

- WebAssembly is loaded only after the first command is submitted.
- The WebAssembly memory starts at 16 MiB and may grow up to 64 MiB.
- The virtual filesystem is capped at 2,048 nodes.
- Terminal output retains at most 200 rendered lines.
- No remote web fonts, UI framework, background polling or host processes.
- The browser build uses Emscripten's compact `emmalloc` allocator and size optimization.

These are configured limits, not a measured RAM benchmark; actual usage depends on the browser and device.

## Repository layout

```text
engine/       C++ simulation engine
frontend/     Browser interface
tests/        C++ automated tests
docs/         Architecture and command documentation
```

## Build the native engine

Requirements: CMake 3.20+ and a C++20 compiler.

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel 2
ctest --test-dir build --output-on-failure
```

## Build the browser version

Install the [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html), CMake, Node.js 22+ and npm.

```bash
mkdir -p frontend/public/wasm
emcmake cmake -S . -B build-wasm -DCMAKE_BUILD_TYPE=MinSizeRel \
  -DNAVAJA_WASM_OUTPUT_DIR="$PWD/frontend/public/wasm"
cmake --build build-wasm --parallel 2
cd frontend
npm install
npm run dev
```

The WebAssembly build creates `navaja_shell.js` and `navaja_shell.wasm` in `frontend/public/wasm`. GitHub Actions tests the native engine, builds the browser version, and deploys the web app to GitHub Pages.

## Browser workspace\n\nThe workspace adds a virtual file browser, simulated process monitor, simulated user and permission manager, local package catalog, script runner, selectable themes and integrated command guide. Process, user, permission and package states are educational simulations and never control the host operating system. Script commands are sent to the virtual shell only.\n\n## Safety model

Commands are interpreted by the simulator. User input is never passed to a host shell, arbitrary host processes are never started, and the real filesystem is never modified.

## License

A license has not been selected yet.

### Enable the live GitHub Pages site once

The workflow builds the app automatically, but GitHub requires the repository owner to enable Pages for this repository once: open **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source, and save. After that, pushes to `main` can deploy automatically. The workflow cannot change this repository-level setting because its Actions token does not have administration permission.
