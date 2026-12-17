# Rojo setup (optional)

Rojo mirrors the script files in `src/` into Studio live. `default.project.json` is already configured.

## What it touches
- **Only scripts** in ReplicatedStorage, ServerScriptService, ServerStorage and StarterPlayerScripts.
- **Everything else is left alone:** `$ignoreUnknownInstances` is on at every level, so Workspace, StarterGui, the `_Sync…` StringValues in ServerStorage and anything else not in `src/` are never deleted.
- Checked on 2026-10-24: the folders Rojo manages contain no non-script objects (RemoteEvents are created at runtime).

## The one habit change
While Rojo is connected, **edit scripts in the files, not in Studio's script editor.** A change made in Studio gets overwritten by the file.

## Installed (2026-10-24)
- `C:\Users\silje\Tools\rojo\rojo.exe`, Rojo 7.7.1 from the official GitHub release. Not on PATH; call it by full path.
- Studio plugin: `%LOCALAPPDATA%\Roblox\Plugins\Rojo.rbxm` (same release). `rojo plugin install` failed (it couldn't find Studio in the registry), so the file was placed by hand. **Studio must be restarted** to show the Rojo button.
- Offline check passed: `rojo build` of `default.project.json` produces exactly the place's 78 scripts (76 ModuleScripts, 1 Script, 1 LocalScript).

## Install from scratch (another PC)
1. **Rojo program:** download the latest Rojo 7 release for Windows from github.com/rojo-rbx/rojo/releases and put `rojo.exe` somewhere on your PATH. Or install it with Rokit (github.com/rojo-rbx/rokit) if you prefer a tool manager.
2. **Studio plugin:** `rojo plugin install` in a terminal, or get "Rojo" from the Roblox Creator Store.
3. **Optional editor:** VS Code with the "Rojo" extension.

## First connection: test on a copy
1. In Studio: File, then Save to File As, and save a copy (`PirateIncremental-rojotest.rbxl`). Open the copy.
2. In a terminal in this project folder: `C:\Users\silje\Tools\rojo\rojo.exe serve`
3. In Studio: Plugins, then Rojo, then Connect.
4. Check: every script still exists and the game starts in a playtest.
5. Once that works, connect to the real place the same way.

## How we'd work after
Edits happen in `src/`, Rojo pushes them into Studio, and git records every change. The `tools/export.sh` step is no longer needed.
