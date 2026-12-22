export interface NotebookCell {
  id: string;
  title: string;
  note?: string;
  code: string;
}

export const BLENDER_WEB_GPU_CELLS: NotebookCell[] = [
  {
    id: "cell-1",
    title: "Cell 1 — Mount Storage",
    code: `from google.colab import drive
drive.mount('/content/drive')
import os
PROJECT_PATH = "/content/drive/MyDrive/Blender/Projects/underwater_cinematic"
assert os.path.isdir(PROJECT_PATH), f"Project folder not found: {PROJECT_PATH}"
print("Project:", PROJECT_PATH)
print("Files:", os.listdir(PROJECT_PATH))`,
  },
  {
    id: "cell-2",
    title: "Cell 2 — Install Blender & Check GPU",
    code: `import os
import subprocess
BLENDER_VERSION = "5.3.1"
BLENDER = f"/content/blender-{BLENDER_VERSION}-linux-x64/blender"
if not os.path.exists(BLENDER):
    archive = "/content/blender.tar.xz"
    url = "https://download.blender.org/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz"
    subprocess.run(["wget", "-q", "-O", archive, url], check=True)
    subprocess.run(["tar", "-xf", archive, "-C", "/content"], check=True)
assert os.path.isfile(BLENDER), "Blender installation failed."
print("=== NVIDIA GPU ===")
subprocess.run(["nvidia-smi"], check=True)
print("\\n=== BLENDER ===")
subprocess.run([BLENDER, "--version"], check=True)`,
  },
  {
    id: "cell-3",
    title: "Cell 3 — Copy & Discover Project Files",
    note: "This refreshes the local copy so you don't accidentally render outdated scripts.",
    code: `import os
import shutil
LOCAL_PROJECT = "/content/blender_work"
if os.path.exists(LOCAL_PROJECT):
    shutil.rmtree(LOCAL_PROJECT)
shutil.copytree(PROJECT_PATH, LOCAL_PROJECT)
BLEND_FILES = [
    f for f in os.listdir(LOCAL_PROJECT)
    if f.lower().endswith(".blend")
]
PYTHON_SCRIPTS = [
    f for f in os.listdir(LOCAL_PROJECT)
    if f.lower().endswith(".py")
]
print("=== BLENDER FILES ===")
for f in BLEND_FILES:
    print(f)
print("\\n=== PYTHON SCRIPTS ===")
for f in PYTHON_SCRIPTS:
    print(f)
assert "underwater_scene_1k.blend" in BLEND_FILES
assert "final_polish_and_render.py" in PYTHON_SCRIPTS
BLEND_PATH = os.path.join(LOCAL_PROJECT, "underwater_scene_1k.blend")
RENDER_SCRIPT = os.path.join(LOCAL_PROJECT, "final_polish_and_render.py")
OUTPUT_DIR = os.path.join(LOCAL_PROJECT, "renders")
os.makedirs(OUTPUT_DIR, exist_ok=True)`,
  },
  {
    id: "cell-4",
    title: "Cell 4 — Verify Blender GPU Detection",
    note: "This checks whether Blender itself can see the GPU, not just whether the runtime has one.",
    code: `import subprocess
from pathlib import Path
gpu_check = Path("/content/check_blender_gpu.py")
gpu_check.write_text("""import bpy
prefs = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = backend
        prefs.get_devices()
        devices = list(prefs.devices)
        gpu_devices = [d for d in devices if d.type != "CPU"]
        if gpu_devices:
            for d in devices:
                d.use = d.type != "CPU"
            print("GPU_DEVICE_FOUND")
            print("BACKEND:", backend)
            for d in devices:
                print("DEVICE:", d.name, d.type, "ENABLED:", d.use)
            break
    except Exception as e:
        print(backend, "unavailable:", str(e))
else:
    print("GPU_DEVICE_NOT_FOUND")
""")
result = subprocess.run(
    [BLENDER, "-b", "--python", str(gpu_check)],
    capture_output=True,
    text=True
)
print(result.stdout)
if result.stderr:
    print(result.stderr)
assert result.returncode == 0, "Blender GPU check failed."
assert "GPU_DEVICE_FOUND" in result.stdout, "Blender did not detect a GPU device."`,
  },
  {
    id: "cell-5",
    title: "Cell 5 — Render & Save Results",
    note: 'First run: one-frame test. For the complete animation, change FRAMES = "1" to FRAMES = "1-240" and run Cell 5 again.',
    code: `import os
import subprocess
import shutil
from pathlib import Path
# First test with one frame.
# For the complete animation, change this to "1-240".
FRAMES = "1"
env = os.environ.copy()
env.update({
    "BLENDER_PROJECT_DIR": LOCAL_PROJECT,
    "BLENDER_OUTPUT_DIR": OUTPUT_DIR,
    "SAMPLES": "16",
    "RES_X": "960",
    "RES_Y": "540",
    "FRAMES": FRAMES,
    "SKIP_EXISTING": "1"
})
LOG_PATH = "/content/blender_render.log"
print("Starting Blender rendering...")
print("Frames:", FRAMES)
print("Output:", OUTPUT_DIR)
with open(LOG_PATH, "w") as log:
    result = subprocess.run(
        [BLENDER, "-b", BLEND_PATH, "--python", RENDER_SCRIPT],
        env=env,
        stdout=log,
        stderr=subprocess.STDOUT
    )
log_text = Path(LOG_PATH).read_text(errors="replace")
print("\\n".join(log_text.splitlines()[-100:]))
assert result.returncode == 0, "Rendering failed. Check the log above."
# Copy final renders back to Google Drive.
drive_output = os.path.join(PROJECT_PATH, "renders")
shutil.copytree(OUTPUT_DIR, drive_output, dirs_exist_ok=True)
# Copy the updated Blender scene back as well.
shutil.copy2(BLEND_PATH, PROJECT_PATH)
print("\\nRendering completed.")
print("Drive output:", drive_output)`,
  },
];
