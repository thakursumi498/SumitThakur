# Project features

Define features once inside the canonical project record. A published feature has an ID, title and summary. Optional copy can describe its behavior, limitations and verified implementation. `displayOrder` sets the presentation order. Otherwise the section’s reference order is used.

An optional media reference uses an ID from `project.assets`. `image`, `browser`, `laptop` and `phone` reuse the project media and device components. `video` uses the existing native, user-initiated player and its caption, description and transcript support. For recorded demonstrations, associate the media with an approved behavior. Clearly label an illustrative walkthrough in its visible caption and alternative text. Keep interactions local to the page.

Use a `features` section with `featureIds` for an editorial showcase. Legacy text items remain supported. An explicit `feature-explorer` with two or more visible features shows manual-activation vertical tabs. A single visible feature uses the static showcase and a section with zero visible features is omitted. Drafts stay out of the rendered panels.

Arrow keys, Home and End move tab focus. Enter and Space activate a tab. Selection immediately updates the heading, copy and media. Only the selected panel mounts its media. A scoped GSAP entrance cancels on the next selection, and the default motion preference can be changed while the page is open. Standard imagery fits within a consistent media area.

Supply stable asset IDs, intrinsic dimensions, meaningful alternative text and genuine portrait captures for phones. Featured videos load on request. Short supplementary notes sit behind a native disclosure. See [approved asset requirements](./ASSET_REQUIREMENTS.md).
