# Ikon Nomad HD

53 ikon PNG direstorasi memakai built-in ImageGen, masing-masing dari gambar aslinya.
Sumber asli: `docs/assets/icons/source/<name>.png`.
Hasil aplikasi: `applications/frontend/public/icons/<name>.png`.

Seluruh hasil memiliki kanal alpha transparan, resolusi lebih besar daripada sumber,
dan sisi terpanjang 1288–1837 piksel. Lembar pratinjau: [previews/icons.png](./previews/icons.png).

Restorasi mempertahankan gaya ilustrasi outdoor, palet, subjek, komposisi, dan latar
transparan sambil memperjelas garis dan detail serta membersihkan artefak gambar.
Nama ikon pada katalog dan properti `NomadIcon` tetap berupa nama semantik tanpa suffix.
Komponen memakai file HD dengan nama asli `/icons/<name>.png` yang dapat diakses langsung.

## Prompt

`{name}` diganti dengan nama ikon yang diproses. Setiap gambar asli dipakai sebagai
edit target dan `transparent_background` diaktifkan.

```text
Use case: precise-object-edit. Asset: one existing Nomad outdoor illustration icon, {name}. The supplied image is the edit target, not merely a loose style reference. Restore exactly this existing illustration in high definition, ideally 2048 pixels on the longest edge, retaining its aspect ratio. Preserve its original hand-painted vintage outdoor clip-art style, earthy olive, mustard, tan and muted blue palette, dark organic outlines, softly textured shading, exact subject(s), number of elements, positions, viewpoint, silhouette, proportions and composition. Only improve clarity, clean antialiasing, line continuity and existing tiny details. Remove stray unrelated pixels, floating white crop marks, white fringe and low-resolution palette/compression artifacts. Do not add objects or a new scene. Where the original includes a small landscape vignette, keep that same landscape and its original boundary; do not expand it. Preserve any meaningful original symbols, letters and arrows exactly; do not invent labels. Keep transparency outside the illustrated silhouette and transparent holes; use actual transparent alpha, no white rectangle, black backdrop, checkerboard pattern, border or watermark. Preserve the same illustrative style: no photorealism, 3D, flat vector conversion, palette shift or redesign. Center the complete uncut original artwork with a modest transparent safety margin. Output one PNG icon only.
```

Ikon `backpacks_and_bags` memakai prompt awal berikut:

```text
Use case: precise-object-edit. Edit target: the attached existing Nomad backpacks_and_bags icon. Restore this exact illustration as a high-definition transparent PNG, preferably 2048 pixels on the long edge. Preserve the original hand-painted vintage outdoor clip-art style, olive-green and mustard palette, heavy dark organic outlines, softly textured shading, object design, three-quarter angle, silhouette and proportions. This is restoration only: clean the blurry low-resolution edges, jagged white fringe, stray floating marks along the top and compression/palette artifacts, and refine existing stitching and buckles without inventing design changes. Keep the entire exact same olive hiking backpack, all pockets, straps and handle. Real transparent alpha outside the object with clean antialiased edges. Preserve natural soft contact shading only if present. No white background, no checkerboard baked into the image, no text, no logos, no border, no new props. Do not change to photorealism, 3D, flat vector, or a new art style. Output exactly one restored icon, centered with a small consistent transparent safety margin.
```
