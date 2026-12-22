Use this workflow. **Run the Antigravity prompt first**, let it fix the files, ensure the updated files are saved in your Google Drive project folder, then run the five Colab cells.

# **1. Antigravity prompt — fix the entire Blender project**

Paste this into Antigravity with your existing project open.

# Complete Blender Project Audit and Colab L4 Rendering Preparation

You are working on my existing Blender underwater cinematic project. Your task is to audit, repair, optimise and prepare the entire project for rendering in Google Colab using an NVIDIA L4 GPU and Blender 5.3.1.

## Project files

All files are directly inside one project directory. Do not reorganise them or create unnecessary subfolders.

Main scene:

- `underwater_scene_1k.blend`

Python scripts:

- `final_polish_and_render.py`
- `polish_cinematic_look.py`
- `optimize_and_animate.py`
- `post_process_godrays.py`
- `render_anim_check.py`

There may also be textures, images, HDRIs, caches and other assets. Preserve them.

## 1. Audit every file

- Read all five Python scripts completely.
- Inspect the Blender scene and its external asset dependencies.
- Identify broken imports, missing files, incompatible Blender APIs and incorrect assumptions.
- Identify duplicated or conflicting scene modifications.
- Determine which script is the actual main rendering entry point.
- Do not blindly execute every script.

## 2. Fix all paths for Google Colab/Linux

The project directory must be configurable using:

`BLENDER_PROJECT_DIR`

Default:\
`/content/blender_work`

The output directory must be configurable using:

`BLENDER_OUTPUT_DIR`

Default:\
`/content/blender_work/renders`

Requirements:

- Remove all hardcoded Windows paths.
- Use `os.path.join()` and `os.path.abspath()` correctly.
- Ensure every script uses the same project and output directory conventions.
- Ensure generated assets, including `caustics_tile.png`, are saved and loaded from the correct directory.
- Do not assume the current working directory is the project directory.
- Create output directories automatically.

## 3. NVIDIA L4 GPU rendering

Prepare Cycles to use the NVIDIA GPU.

- Prefer OptiX.
- Fall back to CUDA if OptiX is unavailable.
- Enable the detected GPU devices.
- Set `scene.cycles.device = "GPU"`.
- Never silently fall back to CPU. If no GPU is detected, print a clear error and stop unless an explicit CPU fallback environment variable is enabled.
- Remove settings that unnecessarily restrict GPU rendering.
- Configure denoising appropriately for GPU rendering.
- Keep the setup compatible with Blender 5.3.1.

## 4. Rendering pipeline

Make `final_polish_and_render.py` the single main entry point.

It must:

- Open and use the selected `.blend` scene.
- Apply the existing intended cinematic polishing and lighting modifications.
- Preserve the existing composition, camera, animation, materials and visual direction.
- Save the polished `.blend` file.
- Render using Cycles on the GPU.
- Apply the existing god-rays, bloom, grading and post-processing pipeline.
- Save raw and final PNG frames.
- Print progress and useful timing information.
- Handle errors without silently claiming success.

Do not remove existing visual features just to improve rendering speed.

## 5. Animation and render controls

Support these environment variables:

- `SAMPLES`: render samples.
- `RES_X`: output width.
- `RES_Y`: output height.
- `FRAMES`: individual frames such as `1,96,192`, ranges such as `1-240`, or `all`.
- `SKIP_EXISTING`: skip frames whose final output already exists.
- `BLENDER_PROJECT_DIR`: project directory.
- `BLENDER_OUTPUT_DIR`: output directory.

Default animation range should come from the scene's actual frame range.

A single-frame test must be possible without changing the source code.

## 6. Reliability and performance

- Avoid unnecessary repeated scene modifications.
- Avoid loading the same assets repeatedly.
- Ensure post-processing works with the installed Blender Python and NumPy.
- Keep memory usage reasonable for Colab.
- Ensure intermediate and final images have predictable filenames.
- Preserve the original project files.
- Do not delete assets or caches.
- Avoid unnecessary dependencies and external downloads.

## 7. Final verification

After modifying the files:

1. Check Python syntax for every script.
2. Check that no hardcoded Windows paths remain.
3. Check that all required imports and referenced files exist.
4. Check that the main script correctly reads environment variables.
5. Check that the GPU setup is correctly configured.
6. Check that the post-processing pipeline is connected to the main rendering pipeline.
7. Check that output files are saved to the configured output directory.
8. Confirm that the project is ready for Colab execution.

## Important restrictions

- Do not redesign the scene.
- Do not replace the existing project with a new scene.
- Do not remove existing functionality.
- Do not create duplicate scripts.
- Do not change the original filenames.
- Do not claim something works without verifying it.
- Make the necessary changes directly to the existing files.

At the end, provide a concise report listing:

- Files modified.
- Bugs fixed.
- GPU configuration.
- Rendering pipeline.
- Remaining limitations.
- Exact command to launch the main rendering script in Colab.

The goal is a reliable, reproducible Blender 5.3.1 NVIDIA L4 rendering pipeline.

# **2. Google Colab — five cells**



Blender 5.3.1

NVIDIA L4



## **Cell 1 — Mount Google Drive**

```
from google.colab import drivedrive.mount('/content/drive')import osPROJECT_PATH = "/content/drive/MyDrive/Blender/Projects/underwater_cinematic"assert os.path.isdir(PROJECT_PATH), f"Project folder not found: {PROJECT_PATH}"print("Project:", PROJECT_PATH)print("Files:", os.listdir(PROJECT_PATH))
```

## **Cell 2 — Install Blender and check GPU**

```
import osimport subprocessBLENDER_VERSION = "5.3.1"BLENDER = f"/content/blender-{BLENDER_VERSION}-linux-x64/blender"if not os.path.exists(BLENDER):    archive = "/content/blender.tar.xz"    url = "https://download.blender.org/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz"    subprocess.run(["wget", "-q", "-O", archive, url], check=True)    subprocess.run(["tar", "-xf", archive, "-C", "/content"], check=True)assert os.path.isfile(BLENDER), "Blender installation failed."print("=== NVIDIA GPU ===")subprocess.run(["nvidia-smi"], check=True)print("\n=== BLENDER ===")subprocess.run([BLENDER, "--version"], check=True)
```

## **Cell 3 — Copy and discover project files**

This refreshes the local copy so you don't accidentally render outdated scripts.

```
import osimport shutilLOCAL_PROJECT = "/content/blender_work"if os.path.exists(LOCAL_PROJECT):    shutil.rmtree(LOCAL_PROJECT)shutil.copytree(PROJECT_PATH, LOCAL_PROJECT)BLEND_FILES = [    f for f in os.listdir(LOCAL_PROJECT)    if f.lower().endswith(".blend")]PYTHON_SCRIPTS = [    f for f in os.listdir(LOCAL_PROJECT)    if f.lower().endswith(".py")]print("=== BLENDER FILES ===")for f in BLEND_FILES:    print(f)print("\n=== PYTHON SCRIPTS ===")for f in PYTHON_SCRIPTS:    print(f)assert "underwater_scene_1k.blend" in BLEND_FILESassert "final_polish_and_render.py" in PYTHON_SCRIPTSBLEND_PATH = os.path.join(LOCAL_PROJECT, "underwater_scene_1k.blend")RENDER_SCRIPT = os.path.join(LOCAL_PROJECT, "final_polish_and_render.py")OUTPUT_DIR = os.path.join(LOCAL_PROJECT, "renders")os.makedirs(OUTPUT_DIR, exist_ok=True)
```

## **Cell 4 — Verify Blender GPU detection**

This checks whether Blender itself can see the GPU, not just whether Colab has one.

```
import subprocessfrom pathlib import Pathgpu_check = Path("/content/check_blender_gpu.py")gpu_check.write_text("""import bpyprefs = bpy.context.preferences.addons["cycles"].preferencesfor backend in ("OPTIX", "CUDA"):    try:        prefs.compute_device_type = backend        prefs.get_devices()        devices = list(prefs.devices)        gpu_devices = [d for d in devices if d.type != "CPU"]        if gpu_devices:            for d in devices:                d.use = d.type != "CPU"            print("GPU_DEVICE_FOUND")            print("BACKEND:", backend)            for d in devices:                print("DEVICE:", d.name, d.type, "ENABLED:", d.use)            break    except Exception as e:        print(backend, "unavailable:", str(e))else:    print("GPU_DEVICE_NOT_FOUND")""")result = subprocess.run(
```

## **Cell 5 — Render and save results to Drive**

First run: one-frame test

```
import osimport subprocessimport shutilfrom pathlib import Path# First test with one frame.# For the complete animation, change this to "1-240".FRAMES = "1"env = os.environ.copy()env.update({    "BLENDER_PROJECT_DIR": LOCAL_PROJECT,    "BLENDER_OUTPUT_DIR": OUTPUT_DIR,    "SAMPLES": "16",    "RES_X": "960",    "RES_Y": "540",    "FRAMES": FRAMES,    "SKIP_EXISTING": "1"})LOG_PATH = "/content/blender_render.log"print("Starting Blender rendering...")print("Frames:", FRAMES)print("Output:", OUTPUT_DIR)with open(LOG_PATH, "w") as log:    result = subprocess.run(        [BLENDER, "-b", BLEND_PATH, "--python", RENDER_SCRIPT],        env=env,        stdout=log,        stderr=subprocess.STDOUT    )log_text = Path(LOG_PATH).read_text(errors="replace")print("\n".join(log_text.splitlines()[-100:]))assert result.returncode == 0, "Rendering failed. Check the log above."# Copy final renders back to Google Drive.drive_output = os.path.join(PROJECT_PATH, "renders")shutil.copytree(OUTPUT_DIR, drive_output, dirs_exist_ok=True)# Copy the updated Blender scene back as well.shutil.copy2(BLEND_PATH, PROJECT_PATH)print("\nRendering completed.")print("Drive output:", drive_output)
```

# **3. Final animation render**

After the one-frame test succeeds:

In Cell 5, change:

```
FRAMES = "1"
```

to:

```
FRAMES = "1-240"
```

Run Cell 5 again. Existing completed frames will be skipped if the updated script correctly implements `SKIP_EXISTING`.

**Important:** The Colab cells assume Antigravity has implemented the environment-variable support specified in the prompt. Run the prompt first, save the repaired scripts into Drive, and then start Colab from Cell 1.
