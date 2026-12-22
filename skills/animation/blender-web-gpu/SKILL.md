---
name: blender-web-gpu
description: Audits, repairs, optimizes, and prepares existing Blender projects for headless Linux Web GPU rendering (NVIDIA L4, Cycles OptiX/CUDA, Blender 5.3.1+) with normalized paths, single-entry render pipelines, environment-variable frame controls, and post-processing verification.
---

# Blender Web GPU Rendering Preparation

Audit, repair, optimize, and prepare an existing Blender project for deterministic headless execution on remote Linux Web GPU runtimes (targeting **Blender 5.3.1+** and **NVIDIA L4 / OptiX / CUDA** GPUs).

## Activation Conditions

Use this skill when the user asks to:
- Audit, fix, or prepare an existing `.blend` scene and Python render scripts for remote Linux Web GPU rendering.
- Normalize hardcoded Windows or macOS paths so scripts run cleanly in headless Linux workspaces (`/content/blender_work` by default).
- Enforce Cycles GPU rendering (OptiX with CUDA fallback, zero silent CPU fallback) and Blender 5.3.1+ API compatibility.
- Wire environment-variable controls (`SAMPLES`, `RES_X`, `RES_Y`, `FRAMES`, `SKIP_EXISTING`, `BLENDER_PROJECT_DIR`, `BLENDER_OUTPUT_DIR`) into a single main rendering entry point.

Do **not** use this skill to model, rig, or storyboard a brand-new 3D film from scratch (use `procedural-blender-animation` and the `three-d-*` suite instead).

## Project Layout Rules

- Keep all existing files in their current project directory structure unless the user explicitly asks to reorganize them.
- Preserve original filenames, `.blend` scenes, textures, images, HDRIs, caches, and assets.
- Do not create duplicate scripts or delete existing assets or caches.
- Do not redesign the scene, replace the project with a new scene, or remove existing visual features just to improve render speed.

## Workflow

### Step 1 — Audit Every File Before Editing
1. Inspect the project directory to locate the main `.blend` scene(s), all `.py` scripts, textures, HDRIs, caches, and generated assets.
2. Read every Python script completely before making any changes.
3. Inspect the `.blend` file and its external asset dependencies (`bpy.data.images`, packed vs. external paths, linked libraries, caches).
4. Identify:
   - Broken imports, missing files, and incompatible Blender 5.3.1+ APIs.
   - Hardcoded local filesystem paths or assumptions about the current working directory.
   - Duplicated or conflicting scene modifications across multiple scripts.
   - Which script is the single actual main rendering entry point (e.g. `final_polish_and_render.py`).
5. Do **not** blindly execute every Python script in the directory.

### Step 2 — Normalize Paths for Headless Linux Execution
Make both project and output directories configurable via environment variables:

- `BLENDER_PROJECT_DIR` — default: `/content/blender_work`
- `BLENDER_OUTPUT_DIR` — default: `/content/blender_work/renders`

Requirements:
- Remove all hardcoded Windows (`C:\...`, `D:\...`) and local macOS/desktop paths.
- Use `os.path.join()` and `os.path.abspath()` (or `pathlib.Path(...).resolve()`) consistently across every script.
- Ensure all scripts share the exact same `BLENDER_PROJECT_DIR` and `BLENDER_OUTPUT_DIR` resolution logic.
- Ensure generated assets (such as procedural maps or tile textures like `caustics_tile.png`) are saved to and loaded from the configured directory.
- Never assume `os.getcwd()` equals `BLENDER_PROJECT_DIR`.
- Create output directories automatically with `os.makedirs(output_dir, exist_ok=True)`.

### Step 3 — Configure NVIDIA Web GPU Rendering (Cycles)
Prepare Cycles to use the detected NVIDIA GPU without duplicate devices or missing denoiser crashes:

1. **Select a single backend cleanly (`OPTIX` -> `CUDA`)**:
   - Prefer `OPTIX` as `compute_device_type`; fall back to `CUDA` if `OPTIX` has no usable device or fails initialization.
   - Call `prefs.get_devices()` and **filter devices to match the active backend**:
     ```python
     d.use = (d.type == selected_backend)
     ```
     **Never** enable `d.type != "CPU"` blindly — containers often expose both `'NVIDIA L4 (CUDA)'` and `'NVIDIA L4 (OPTIX)'` for the same physical GPU, which causes duplicate device enabling.
   - Assert at least one device matches `selected_backend` before choosing it, and set `scene.cycles.device = "GPU"`.
2. **Never silently fall back to CPU**:
   - If no GPU device is detected for `OPTIX` or `CUDA`, print a clear diagnostic error and exit non-zero (`sys.exit(1)`) unless an explicit CPU fallback override environment variable (`ALLOW_CPU_FALLBACK=1`) is set.
3. **Configure Denoising Safely for Web GPU Containers**:
   - Web GPU Linux containers frequently have OptiX raytracing enabled while lacking NVIDIA's external OptiX denoiser weights file (`/usr/share/nvidia/nvoptix.bin`), causing `Could not open optix denoiser weights file /usr/share/nvidia/nvoptix.bin` / `Failed to create OptiX denoiser` at render start.
   - Default `scene.cycles.denoiser` to `"OPENIMAGEDENOISE"` (bundled in Blender 5.3.1+) with `denoising_use_gpu = True`.
   - Select `"OPTIX"` denoiser **only** when `/usr/share/nvidia/nvoptix.bin` exists on disk (or when `DENOISER=OPTIX` is explicitly set).
   - Wrap `bpy.ops.render.render(...)` in a `RuntimeError` guard: if GPU denoiser initialization fails at render time, switch to CPU `OPENIMAGEDENOISE` (`denoising_use_gpu = False`) and retry while keeping Cycles raytracing itself on the NVIDIA GPU (`scene.cycles.device = "GPU"`).
   - Support `USE_DENOISING=0` to disable Cycles denoising when relying solely on script post-processing.
4. Remove settings that unnecessarily restrict GPU rendering and verify full compatibility with Blender 5.3.1+.

### Step 4 — Unify the Main Rendering Entry Point
Consolidate execution behind the single main entry-point script (preserving its original filename, e.g. `final_polish_and_render.py`):

- Open and use the selected `.blend` scene (passed via CLI or resolved in `BLENDER_PROJECT_DIR`).
- Apply intended cinematic polishing, lighting, and lookdev adjustments once (eliminating duplicate or conflicting passes).
- Preserve composition, camera, animation, materials, and visual direction.
- Save the polished `.blend` file cleanly (unless `SAVE_BLEND=0` is set for dry/smoke runs).
- Render using Cycles on GPU (with the `RuntimeError` denoiser fallback guard).
- Run the existing post-processing pipeline (god-rays, bloom, grading, compositing) using Blender's bundled Python and NumPy without unnecessary external dependencies or downloads.
- Write raw and final PNG frames with predictable filenames to `BLENDER_OUTPUT_DIR`.
- Print per-frame progress and timing information, and fail loudly on errors without silently claiming success.

### Step 5 — Implement Environment-Variable Controls
Support these environment variables without requiring source-code edits:

| Variable | Purpose |
| :--- | :--- |
| `SAMPLES` | Cycles render samples override |
| `RES_X` | Output width in pixels |
| `RES_Y` | Output height in pixels |
| `FRAMES` | Frame selection: single/list (`1,96,192`), inclusive range (`1-240`), or `all` |
| `SKIP_EXISTING` | When truthy (`1` / `true`), skip frames whose final PNG already exists |
| `BLENDER_PROJECT_DIR` | Root directory containing `.blend`, scripts, and assets |
| `BLENDER_OUTPUT_DIR` | Destination directory for rendered outputs |
| `DENOISER` | Optional Cycles denoiser override (`OPENIMAGEDENOISE` default; `OPTIX` only if weights exist or forced) |
| `USE_DENOISING` | Set to `0` to disable Cycles denoising (defaults to enabled) |
| `ALLOW_CPU_FALLBACK` | Set to `1` to allow explicit CPU fallback for local smoke tests without a GPU |
| `SAVE_BLEND` | Set to `0` to skip overwriting the `.blend` file during smoke tests |

- Derive the default frame range from the `.blend` scene's actual `scene.frame_start` .. `scene.frame_end`.
- Ensure a single-frame smoke test (`FRAMES=1`) runs without modifying any Python file.
- Keep memory usage bounded across multi-frame runs on Web GPU containers (avoid reloading static assets or re-applying scene mutations on every frame).

### Step 6 — Final Verification Checklist
Before finishing, verify and report against every item:

1. **Syntax check**: run `python3 -m py_compile` on every `.py` script in the project.
2. **Path audit**: confirm no hardcoded Windows or local machine paths remain.
3. **Imports & references**: confirm all module imports and asset references exist and resolve under `BLENDER_PROJECT_DIR`.
4. **Environment variables**: confirm the entry script parses `SAMPLES`, `RES_X`, `RES_Y`, `FRAMES`, `SKIP_EXISTING`, `BLENDER_PROJECT_DIR`, and `BLENDER_OUTPUT_DIR`.
5. **GPU & denoiser configuration**: confirm single-backend device filtering (`d.type == selected_backend`, no duplicate CUDA+OPTIX enabling), strict non-zero exit when no GPU is present without `ALLOW_CPU_FALLBACK=1`, and OpenImageDenoise default + `RuntimeError` GPU-denoiser fallback guard.
6. **Post-processing & outputs**: confirm post-processing is wired into the main render loop and writes predictable filenames into `BLENDER_OUTPUT_DIR`.
7. **Smoke verification & honest reporting**: run `ALLOW_CPU_FALLBACK=1` local smoke checks only when no GPU is available (and verify strict exit code 1 without it); remind the user to upload/sync updated scripts to their mounted Web GPU project directory before re-running, and never claim runtime behavior works without verifying it directly.

## Required Final Report Format

When reporting completion to the user, provide a concise summary covering:
- **Files modified**
- **Bugs fixed**
- **GPU configuration**
- **Rendering pipeline**
- **Remaining limitations** (including anything not executed locally)
- **Exact headless launch command**, e.g.:
  ```bash
  BLENDER_PROJECT_DIR=/content/blender_work BLENDER_OUTPUT_DIR=/content/blender_work/renders SAMPLES=16 RES_X=960 RES_Y=540 FRAMES=1 SKIP_EXISTING=1 blender -b /content/blender_work/scene.blend --python /content/blender_work/final_polish_and_render.py
  ```
