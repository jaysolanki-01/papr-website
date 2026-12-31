# Papr Mascot: 3D Artist Brief

## 1. Project summary
Papr is an invoicing, proposals and payment-tracking product for freelancers and small businesses. We need a single, rigged, web-ready 3D version of our mascot, built once and reused across our website and app in many poses and camera angles. It will be shown live (drag to rotate 360 degrees, animated) and rendered out as transparent stills.

**Reference:** the attached mascot image (relaxed on a bean bag with a mug). Match its look as closely as possible.

## 2. Deliverables
1. **Master character `.glb`** (glTF 2.0 binary), rigged and animated, with the shape keys listed below.
2. **Props `.glb`** (or separate objects in the same file, named clearly): mug, bean bag, books, plant, checklist card, paper plane, invoice sheet, phone.
3. **Source `.blend` file** with clean, named layers and the rig, so we can edit later.
4. **Texture and material notes**: colour values used and any textures included.
5. **Preview renders**: transparent PNG at 2048 px of the front view, three-quarter view, and side view, so we can check the look early.
6. Right to use, modify and reuse everything commercially. All work is delivered as work for hire with full IP transfer.

## 3. Character design
- **Head:** rounded cream or tan block (squircle), slightly larger than the body, soft bevelled edges. Two black oval eyes, **no mouth**, no nose.
- **Body:** soft, chunky proportions, toy-like. Blue hoodie with drawstrings and a front pocket, beige trousers, white sneakers with blue side stripe.
- **Headset:** blue over-ear headphones with the Papr paper-plane logo on each earcup.
- **Logo:** the paper plane (red and blue) and the "Papr" wordmark on the hoodie chest. We will supply the vector logo.
- **Hands:** simple mitten or rounded-block hands. A grip pose for holding the mug and the invoice is required.
- **Style:** soft clay or vinyl-toy 3D look, friendly, matte with a slight sheen, very rounded geometry, no sharp edges.

## 4. Colour palette (match the reference; exact values to be confirmed from the logo file)
| Item | Colour |
|---|---|
| Brand blue (hoodie, headset, bean bag) | Royal blue, approx. `#2437B8` |
| Brand red (plane accent, book) | Approx. `#E5383B` |
| Head and hands | Warm cream, approx. `#F2CF8E` |
| Trousers | Warm beige, approx. `#EADBC4` |
| Shoes, mug | Off-white |
| Plant leaves | Fresh green |

## 5. Rig
- Simple humanoid skeleton: root, hips, spine, neck, head, shoulders, upper and lower arms, hands, upper and lower legs, feet.
- Fingers are not needed. Provide a few hand poses through bones or shape keys: open, fist or grip, point, thumbs up, wave.
- The head must be able to turn and tilt independently of the body, so it can follow the cursor.
- Hoodie drawstrings and headset band can be simple secondary motion, or baked into the animations.
- Neutral **T-pose or A-pose** as the bind pose.

## 6. Shape keys (expressions)
The face has only two eyes, so expressions come from eye shapes. Provide these as shape keys, each usable from 0 to 1:
- `eyes_open` (default)
- `blink`
- `happy_squint` (curved up, like a smile)
- `sleepy` (half closed)
- `wide` (surprised)
- `sad` (slanted down)
- `look_left`, `look_right`, `look_up`, `look_down` (pupil or eye shift)

## 7. Animations (named clips, 24 or 30 fps)
Idle clips must loop seamlessly.
1. `idle_sit_relaxed`: on the bean bag, gentle breathing, slow head bob to music
2. `idle_stand`: standing breathing loop
3. `sip_mug`: raises the mug, sips, lowers it
4. `wave`: friendly hello or goodbye
5. `point_right`, `point_left`: pointing at content next to it
6. `thumbs_up`
7. `celebrate`: arms up, small jump (for "invoice paid")
8. `shrug`: for empty states
9. `lost_look_around`: for the 404 page
10. `throw_plane`: throws the paper plane, plane flies off
11. `type_laptop`: optional
12. `walk` (loop) and `run` (loop): optional, lower priority

All clips should start and end from a clean neutral pose so we can blend between them in code.

## 8. Technical requirements (web)
- **Format:** `.glb`, glTF 2.0, Y-up, metres, real-world scale (character about 1.2 m tall).
- **Polygon budget:** character under 25k triangles, each prop under 5k, total scene under 60k.
- **File size:** character `.glb` under 2 MB, with textures compressed (Draco or Meshopt for geometry, WebP or KTX2 for textures).
- **Materials:** PBR (glTF metallic-roughness), a maximum of 6 materials on the character. No custom shaders and no add-on-only features, so it renders correctly in Three.js.
- **Textures:** solid colours wherever possible; the only image textures are the logo and wordmark. Maximum 1024 px.
- **Lighting and shadows:** do not bake lighting into the textures. We will light it in the browser.
- **Naming:** clear, consistent names for meshes, bones, materials, shape keys and animation clips, in `snake_case`.
- **Origin:** at the feet, facing +Z.
- **Test:** please check the file in a glTF viewer (for example the Three.js editor or gltf-viewer) before delivery.

## 9. Pose and camera list
The same model must look good from any angle (full 360 degrees). Please check these views for visible gaps, clipping or flat-looking areas:
- Front, three-quarter left, three-quarter right, side, back, low angle and high angle.
- Required poses to render and test: relaxed on the bean bag, holding the mug, holding an invoice, throwing the plane, celebrating, thumbs up, waving, shrugging.

## 10. Process and timeline
1. **Milestone 1:** blockout of the character and proportions, approved from preview renders
2. **Milestone 2:** final modelling, materials, logo, props
3. **Milestone 3:** rig and shape keys, tested with two or three poses
4. **Milestone 4:** all animation clips
5. **Milestone 5:** optimisation, final `.glb`, `.blend`, preview renders

We will give feedback at each milestone, with up to two revision rounds per milestone.

## 11. Assets we will supply
- Mascot reference image (attached)
- Papr logo in SVG (plane mark and wordmark)
- Brand colour values

## 12. To include in your quote
- Price for the full scope, and a price for the core only (modelling, rig, shape keys and items 1 to 10 of the animations)
- Estimated time per milestone
- Software used
- Two or three examples of past stylised character work, ideally rigged for the web
