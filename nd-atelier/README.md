# ND ATELIER

Static website (no build step). Open with a local server:

    cd nd-atelier && python3 -m http.server 8000

Then visit http://localhost:8000

## Editing content
- `data/products.json` — drops and products (name, price, images, drop, soldOut).
- `data/site.json` — WhatsApp number, Bit phone, Instagram, custom-order options, hero images.
- Images live in `assets/img/`.

## TODO before launch
- Replace placeholder WhatsApp number, Bit phone, Instagram and email in `data/site.json`.
- Replace placeholder prices, names and drop assignments in `data/products.json`.
- Add a free CMS (e.g. Decap CMS) so the owner can edit products without touching code.
