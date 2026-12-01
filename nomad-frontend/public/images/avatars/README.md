# Avatar profiles

Seven frontend avatar profiles. All seven are fictional portraits generated with the built-in `image_gen` tool, then exported as optimized 512 × 512 JPEGs. Each portrait was generated separately.

| Profile | Label | Background | Asset |
| --- | --- | --- | --- |
| Vincent G. | Primary | Generated portrait | [vincent.jpg](./vincent.jpg) |
| Adrian Cheung | Admin | Hong Kong Chinese | [adrian-cheung.jpg](./adrian-cheung.jpg) |
| Saoirse O'Connell | Member | Irish | [saoirse-oconnell.jpg](./saoirse-oconnell.jpg) |
| Cian O'Rourke | Member | Irish | [cian-orourke.jpg](./cian-orourke.jpg) |
| Daniel Pratama | Member | Indonesian | [daniel-pratama.jpg](./daniel-pratama.jpg) |
| Emily Wijaya | Member | Indonesian | [emily-wijaya.jpg](./emily-wijaya.jpg) |
| Aiko Tanaka | Member | Japanese | [aiko-tanaka.jpg](./aiko-tanaka.jpg) |

[profiles.json](./profiles.json) contains the seven profile labels and asset URLs. These labels describe the image roster; they do not provision accounts or change backend roles.

## Team avatar

[Nomad Team](./nomad-team.jpg) has a separate outdoor group portrait of three fictional team members, exported at 512 × 512. It is separate from the seven individual user profiles.

## Existing image URLs

The existing Journal author image URLs remain available as copies, so current API responses keep working:

- [alex-morgan.jpg](./alex-morgan.jpg) uses [adrian-cheung.jpg](./adrian-cheung.jpg).
- [emma-wilson.jpg](./emma-wilson.jpg) uses [saoirse-oconnell.jpg](./saoirse-oconnell.jpg).
- [liam-anderson.jpg](./liam-anderson.jpg) uses [cian-orourke.jpg](./cian-orourke.jpg).
- [ethan-brooks.jpg](./ethan-brooks.jpg) uses [daniel-pratama.jpg](./daniel-pratama.jpg).

## Generation prompts

Mode: built-in `image_gen`. For Adrian, Saoirse, Cian, Daniel, Emily and Aiko, each final prompt is the shared direction below followed by the corresponding subject direction, separated by one space. Vincent and Nomad Team were generated with the standalone prompts below. No reference images were used.

### Nomad Team — standalone generation prompt

Use case: photorealistic-natural. Asset type: Nomad Team avatar for an outdoor gear community website. Create ONE polished square 1:1 editorial group portrait of THREE fictional adult outdoor gear experts, two men and one woman in their late twenties to mid-thirties. They stand close together naturally, warmly smiling at the camera, with a friendly collaborative energy: one man with short black hair and subtle dark glasses, one woman with shoulder-length dark hair, and one man with softly wavy brown hair and light stubble. Distinct realistic faces. Simple tasteful outdoor overshirts and light hiking jackets in muted olive, teal and charcoal over cream neutral tops. A softly blurred mountain woodland trail in the background, warm morning daylight, natural human skin texture, crisp eyes, gentle photographic grain, premium outdoor magazine photography. Composition: tight head-and-shoulders group portrait, faces large and close together in the central area, all three heads completely visible with generous margin around hair, designed for a circular avatar crop. Keep all faces within the central 75 percent of the square. Harmonious muted forest green and warm neutral palette matching a premium outdoor profile avatar collection. No text, names, logos, labels, watermark, border, collage, illustration, additional people, hats, sunglasses, or faces cut off by the frame. Do not generate celebrity lookalikes.

### Vincent G. — standalone regeneration prompt

Use case: photorealistic-natural. Asset type: premium profile avatar for the Nomad outdoor gear website. Create ONE polished square 1:1 editorial head-and-shoulders portrait of a fictional adult man called Vincent, in his late twenties, with naturally styled short black hair, warm medium complexion, expressive dark brown eyes, a clean-shaven face and a relaxed genuine smile. Dark slate-blue lightweight hiking jacket over a cream crewneck t-shirt. Softly blurred mountain forest and distant ridgeline in warm early-morning daylight. High-end outdoor magazine photography, realistic natural skin texture, crisp eyes, subtle fine photographic grain, muted forest green and warm neutral palette, gentle background separation. Centered face and shoulders, generous breathing space above the hair and around the head, recognizable at 48px and suitable for a circular crop. Match the natural editorial style of a premium outdoor community avatar set. No text, names, labels, logos, watermark, border, collage, illustration or additional people. Do not generate a celebrity lookalike.

### Shared direction

Use case: photorealistic-natural. Asset type: premium profile avatar for Nomad outdoor gear website. Create ONE polished square 1:1 editorial head-and-shoulders photograph of one fictional adult. Face clearly visible, friendly confident expression looking into camera, centered face and shoulders with generous clean margin around hair, suitable for a circular crop and recognizable at 48 pixels. Realistic human skin texture, authentic natural grooming, subtle outdoor clothing, shallow depth of field, soft warm daylight, harmonious muted forest green and warm neutral palette. Beautiful high-end outdoor magazine portrait, crisp eyes, soft background separation, subtle fine photographic grain. No text, names, labels, logos, watermark, border, collage, illustration, or additional people. Do not generate a celebrity lookalike.

### Adrian Cheung

Subject: Adrian Cheung, a stylish Hong Kong Chinese man in his mid-thirties, the administrator of an outdoor community. Neatly textured short black hair, tasteful thin dark rectangular glasses, clean-shaven, warm relaxed smile. Charcoal technical overshirt over an ivory t-shirt. Backdrop: softly blurred green hillside with a distant Hong Kong harbor skyline, refined and understated.

### Saoirse O'Connell

Subject: Saoirse O'Connell, an Irish woman around thirty, an outdoor travel writer. Distinctive shoulder-length wavy auburn hair, light freckles, hazel-green eyes, an easy warm smile. Oatmeal knitted sweater with a moss-green field jacket. Backdrop: softly blurred Irish woodland with warm late-afternoon light. Sophisticated natural character, no accessories blocking face.

### Cian O'Rourke

Subject: Cian O'Rourke, an Irish man in his early thirties, a trail photographer. Wavy dark brown hair, short natural stubble, blue-gray eyes, cheerful genuine smile. A muted olive hiking overshirt over a sand-colored crewneck. Backdrop: softly blurred Irish coastal headland with sage grasses, soft ocean light. Distinct face, approachable and adventurous.

### Daniel Pratama

Subject: Daniel Pratama, an Indonesian man around twenty-nine, an outdoor gear enthusiast with a Western Indonesian personal name. Warm medium-tan complexion, short softly swept black hair, dark eyes, clean-shaven face and a relaxed bright smile. Lightweight forest-green trail jacket over a pale stone t-shirt. Backdrop: softly blurred lush Indonesian mountain forest in golden morning light. Contemporary stylish portrait without cultural costume.

### Emily Wijaya

Subject: Emily Wijaya, an Indonesian woman around twenty-eight, an outdoor community explorer with a Western Indonesian personal name. Warm light-medium skin, straight dark shoulder-length hair tucked loosely behind one ear, expressive brown eyes and a spontaneous welcoming smile. Muted teal utility overshirt over a cream cotton top. Backdrop: softly blurred leafy Indonesian garden trail. Elegant contemporary natural styling without cultural costume.

### Aiko Tanaka

Subject: Aiko Tanaka, a Japanese woman in her early thirties, a nature storyteller. A chic short black bob with a soft side part, dark eyes and an open friendly smile. Muted ochre lightweight hiking jacket over an off-white tee. Backdrop: softly blurred Japanese cedar forest, calm filtered morning light. Modern natural understated styling, distinct facial features.

## Export and verification

Generated PNGs were resized to 512 × 512 and exported with Sharp using JPEG quality 89 and MozJPEG. Backgrounds are opaque; portraits are centered for circular crops. Each final file was visually inspected.
