# V0.5 — World Engine / alpha visuelle

Reference: https://github.com/earthtojake/swingverse/tree/92c5f570ad0cc137985184ac1c79409610d93047
The CI checks out the pinned MIT-licensed source and builds a standalone Vite entry using its actual city(), makeStage(), original paintings and shader pipeline. It avoids the character pack, race and Cloudflare services. Sunset City is the original procedural map, not a finished Metropolis map. No third-party human model is redistributed. Flight is camera-only, speed labels are scaled test modes, no collisions, solar system or cape yet. Existing V0.4 on main is untouched. Original MIT license is copied into every build.
Tests use Chromium with software WebGL and a landscape mobile viewport. They are not real-phone performance tests.

Art direction iteration (still V0.5): build-time shader changes replace painted sunset with procedural blue daylight, cooler glass, pale stone, cleaner materials, extended depth outlines and a panoramic camera. Two experimental rooftop crowns use the original Batch pipeline. The urban street layout remains the reference city and these landmarks are initial architectural studies, not final buildings.

Heroic daylight iteration: reduced surface atlas tint and brush relief, replaced sunset window reflections and water hues, removed residual magenta in final composite, increased desktop render pixel budget, selected taller landmark roofs. Still uses the reference urban layout; no hero model or cape yet. No public update until the visual test passes.

Luthor Corp: a dedicated corporate crown on a selected high-rise, silver vertical fins, dark glass, four-sided 3D LUTHOR CORP lettering, mast and a camera shortcut to inspect it. It replaces the experimental LexCorp crown, rather than adding a duplicate tower.

Daily Planet now uses the highest clear broad rooftop found in the central skyline (existing tower retained). Original Art Deco crown, stylized teal-and-gold globe, tilted orbital ring and geometric DAILY PLANET lettering on both sides. PLANET button provides a stationary inspection view until steering or changing speed. CI records rooftop height/rank and a dedicated screenshot.
Unified daylight iteration: shared distance fog, removal of baked sunset lighting in remote window materials, muted district-specific tint, expanded channel water shader corrected, reduced highlights and contrast. CI adds both-banks screenshot. Visual harmony still needs human review.