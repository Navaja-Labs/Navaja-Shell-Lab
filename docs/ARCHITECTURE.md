# Architecture

## Core principle

The C++ engine owns the simulated environment. The browser UI is a client: it sends command text to the engine and renders structured results.

## Isolation boundary

The simulator must not invoke a host shell, spawn host processes, or access the user's real files. All filesystem operations target the in-memory virtual filesystem.

## Planned modules

- **Shell:** tokenization, command dispatch, prompt and command results.
- **VirtualFileSystem:** normalized paths and in-memory directory/file nodes.
- **Users and permissions:** simulated identities, ownership and access checks.
- **Process table:** simulated process metadata and lifecycle.
- **WebAssembly bindings:** narrow API exposed to TypeScript.

## Execution flow

```text
Terminal input -> TypeScript UI -> WebAssembly binding -> C++ Shell
                                                       |
                                              Virtual environment
                                                       |
Terminal output <- TypeScript UI <- CommandResult <----+
```

## Current milestone

The initial native C++ shell and virtual filesystem are in place. The browser currently contains a UI preview; connecting it to the compiled WebAssembly engine is the next milestone.
