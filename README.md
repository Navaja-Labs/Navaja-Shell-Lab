# Navaja Shell Lab

**An interactive Linux learning environment powered by a C++ simulation engine.**

Navaja Shell Lab is a browser-based laboratory for learning terminal fundamentals without executing commands on the host operating system. Its filesystem, users, permissions and processes are simulated in an isolated virtual environment.

> **Status:** Early development — the C++ core is being built before the WebAssembly integration.

## Project goals

- A real command parser and C++ simulation engine.
- An isolated in-memory virtual filesystem.
- Linux-inspired commands and terminal behavior.
- Simulated users, permissions and processes.
- Browser interface in Spanish and English.
- WebAssembly runtime: no local installation required for users.

## Technology

| Technology | Responsibility |
| --- | --- |
| C++20 | Main simulation engine |
| CMake | Native and WebAssembly builds |
| Emscripten | Compile the C++ engine to WebAssembly |
| TypeScript | Browser application |
| HTML / CSS | User interface |
| Vite | Frontend development and production builds |

## Repository layout

```text
engine/       C++ simulation engine
frontend/     Browser interface
tests/        C++ automated tests
docs/         Architecture and command documentation
```

## Build the C++ engine

Requirements: CMake 3.20+ and a C++20 compiler.

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
ctest --test-dir build --output-on-failure
```

## Safety model

Commands are interpreted by the simulator. The project must never pass user input to a host shell, execute arbitrary host processes, or modify the real filesystem.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
