---
name: manim-development
description: Develops mathematical animations, educational explainers, technical diagrams, and scientific visualisations using Manim Community Edition (v0.22+). Use when creating, debugging, or rendering Manim Python scenes, configuring macOS Manim dependencies, or structuring multi-scene explainer videos.
---

# Manim Development (Community Edition)

Build clean, deterministic mathematical animations, technical diagrams, and scientific visualisations with **Manim Community Edition** (`ManimCommunity/manim`, targeting `v0.22.1+`).

## Activation Conditions

Use this skill when the user asks to:
- Create a mathematical animation, equation derivation, algorithm visualisation, or scientific diagram in Python with Manim.
- Debug Manim layout collisions, LaTeX (`MathTex` / `Tex`) failures, or camera/animation timing issues.
- Set up or verify a macOS Manim environment (`uv`, Homebrew `cairo`/`pkg-config`/`ffmpeg`/MacTeX).

Do **not** use this skill for React/web video production (use `remotion-best-practices`) or browser UI animations (use GSAP/Three.js/Rive).

## Critical Version & API Rules

1. **Community Edition Only**: Always write code for **`ManimCommunity/manim`** (`from manim import *`, CLI `manim`). **Never** mix in `3b1b/manim` (`manimlib`, `manimgl`) imports or deprecated methods.
2. **Manim v0.22+ CLI Flags**:
   - Use unified `--format` (`auto`, `mp4`, `mov`, `webm`, `gif`, `png`, `png-sequence`, `none`) instead of deprecated `--write_to_movie`, `-g`/`--save_pngs`, or `-i`/`--save_as_gif`.
   - Use `-l` / `--live-preview` instead of deprecated `--force_window`.
   - Output settings are captured at `Scene` construction time (`scene.manager`).
3. **macOS Environment Setup**:
   - System deps: `brew install cairo pkg-config` (plus `ffmpeg` and `pango` as needed).
   - Python environment (recommended): `uv init && uv add manim` (or `uv add "manim[typst]"` for Typst math rendering without LaTeX).
   - LaTeX: Prefer `brew install --cask mactex-no-gui` (~4 GB) over `BasicTeX`, which frequently omits packages like `standalone` and causes `MathTex` compilation failures.
   - Verify environment with: `uv run manim checkhealth`.

## Detailed Workflow

### Step 1 — Scene & Storyboard Plan
Before writing Python code, define:
- **Canvas & Resolution**: Standard 16:9 (`1920x1080` at 60fps for final `-qh`, `854x480` at 15fps `-ql` for fast iteration) or 9:16 vertical via `config.frame_width` / `config.pixel_height`.
- **Beat List**: Sequence of visual beats with target duration (in seconds), narration/caption alignment, and transitions (`Transform`, `ReplacementTransform`, `TransformMatchingTex`, `FadeOut`).
- **Color Palette**: Define semantic constants at the top of the file (e.g., `BG_COLOR`, `PRIMARY`, `ACCENT`, `HIGHLIGHT`, `MUTED`) ensuring strong contrast on dark or light backgrounds.

### Step 2 — Modular Scene Architecture
- Save each logical animation unit as a `Scene` (or `MovingCameraScene` / `ThreeDScene`) in a dedicated `.py` file before invoking the CLI.
- Use `VGroup`, `.arrange(DOWN, buff=0.4)`, `.next_to(...)`, `.to_edge(...)`, and `.align_to(...)` rather than hard-coded pixel guesses to prevent text/diagram overlaps.
- For algebraic derivations, use `TransformMatchingTex` with explicit `substrings_to_isolate` or `MathTex(r"a", r"=", r"b")` tokens so matching terms morph smoothly.
- Use `ValueTracker` + `always_redraw(...)` for dynamic graphs, tangent lines, and parameterized geometry.

### Step 3 — Iterative Render & Visual Verification
1. Fast draft render:
   ```bash
   uv run manim -p -ql scenes/my_scene.py MyScene
   ```
2. Last-frame layout check (fast static check for overlap/clipping):
   ```bash
   uv run manim -s -ql scenes/my_scene.py MyScene
   ```
3. High-quality production render:
   ```bash
   uv run manim -qh --format mp4 scenes/my_scene.py MyScene
   ```
4. Inspect rendered frames for clipped labels, overlapping axes/equations, unreadable small fonts, or rushed pacing (`self.wait(0.8)` after key reveals).

### Step 4 — Troubleshooting Checklist
- **`MathTex` LaTeX error**: Check raw string `r"..."`, balanced braces, and `manim checkhealth`. If LaTeX is unavailable, use `Text(...)` or `manim[typst]` as a fallback.
- **Overlapping objects**: Scale `VGroup` to fit frame (`group.scale_to_fit_width(config.frame_width - 1.5)`), increase `buff`, and verify with `-s`.
- **Stale transforms**: Use `ReplacementTransform(a, b)` when you want `b` to replace `a` in the scene graph (not `Transform(a, b)`, which keeps `a` as the underlying mobject).

## Expected Outputs

- Clean, runnable Python scene file(s) (`scenes/*.py`) with semantic color constants and comments per beat.
- Exact `manim` CLI commands for draft preview (`-ql`), last-frame check (`-s`), and final export (`-qh --format mp4`).
- Dependency note if LaTeX (`MathTex`) or `ThreeDScene` is required.

## Quality Requirements

- Zero overlapping labels or off-screen clipping.
- Every equation/diagram stays on screen long enough to read (`self.wait(...)` after major beats).
- Strict Manim Community Edition v0.22+ API compliance.

## References

- Official Documentation: https://docs.manim.community/
- macOS Installation Guide: https://docs.manim.community/en/stable/installation/macos.html
- GitHub Repository: https://github.com/ManimCommunity/manim (MIT License)
