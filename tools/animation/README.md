# Animation & UI Libraries (Web)

These are project-level npm / component registries, **not** Antigravity Agent Skills.

| Library | Source | License | Latest Verified | Next.js App Router Caveat |
| :--- | :--- | :--- | :--- | :--- |
| **GSAP** | https://github.com/greensock/gsap | GSAP Standard License (100% free incl. all formerly Club plugins since v3.13/2025; prohibits competing visual animation builders) | `3.15.1` | Use `@gsap/react` (`useGSAP()`) inside `"use client"` components. |
| **Three.js** | https://github.com/mrdoob/three.js | MIT | `r187` | WebGL 2.0 client-only; wrap in `"use client"` + `dynamic(..., { ssr: false })`. Dispose GPU resources on unmount. |
| **Rive** | https://github.com/rive-app/rive-runtime | MIT (runtimes); free editor exports play a Rive splash screen | `@rive-app/react-canvas-lite 4.43.0` | Mark `*.riv` binary in `.gitattributes`; store in `public/` and render in `"use client"`. |
| **Lottie** | https://github.com/airbnb/lottie-web | MIT | `5.13.0` (*maintenance mode since Nov 2024*) | DOM-only; use `"use client"`. Deep-clone `animationData` when reusing animations with repeaters. |
