# Cambridge Tutor · Wellawatte

Unofficial website concept for Mrs. Raza's Cambridge Primary and Checkpoint tutoring (Wellawatte, Colombo 06, and online). Not affiliated with or approved by the tutor or Cambridge. Five static pages, `noindex`.

- Edit copy in `build.py`, then run `python build.py`. Styles: `assets/style.css`. Behaviour and 3D: `assets/site.js` (canvas hero scene, isometric staircase, tilt cards; all pause offscreen and respect reduced motion).
- Theme and fonts (Archivo, Geist) follow the Tower Hill Educational Institute site.
- `assets/images/` holds crops of the tutor's own Instagram posts, supplied by the site owner. `tools/upscale.py` rebuilds them: denoise, 3x resample, sharpen, then 800w/1600w exports. This is classical resampling, not AI upscaling. Confirm the tutor's permission before sharing the site widely.
- Instagram posts load on demand as official embeds; every tile links to the original post.
- Parent messages are from her public Instagram Stories, with names left out.
- The enquiry form builds a message and opens WhatsApp (+94 77 845 7479). The site has no server and stores nothing.
- Google Map loads on demand and shows the Wellawatte area only.
