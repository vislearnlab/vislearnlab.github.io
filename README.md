# vislearnlab.org

Plain HTML/CSS site for the Visual Learning Lab at UC San Diego, served by GitHub Pages. No build step:
edit the `.html` files directly.

- `style.css`: all styling (shared look with brialong.com).
- `img/`: images; `img/people/` has one photo per lab member (396×406).
- `_files/ugd/`: PDFs kept at the same paths they had on the old Wix site, so old links keep working.

To add a person, copy an `<article class="person">` block in `people.html` and add their photo to `img/people/`.

Preview locally with `python3 -m http.server 8766`, then open http://localhost:8766.
