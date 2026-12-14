# Rendering notes

This prototype uses a small native WebGL2 renderer in `src/render/renderer.ts`. It builds primitive box and cylinder meshes in memory and draws them with a minimal vertex/fragment shader pair. It intentionally does not include the production renderer, geometry registry, culling, adaptive quality governor, or machine compiler described in the project reference.
