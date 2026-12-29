/**
 * Shared Stitch design manifest.
 *
 * This is a prompt/screen inventory for manually dispatched Stitch explorations,
 * not an application route map. `prompts` refers to numbered sections in
 * design-system/STITCH-PROMPTS.md; Prompt 0 always uses design-system/DESIGN.md.
 */

const screens = [];

function add(id, title, group, promptNumbers, device = "DESKTOP", options = {}) {
  screens.push({
    id,
    title,
    group,
    prompts: promptNumbers,
    device,
    width: device === "MOBILE" ? 375 : 1440,
    height: device === "MOBILE" ? 812 : 1000,
    variant: options.variant ?? "default",
    stitch: options.stitch ?? true,
  });
}

// Current scope: the landing hero only, desktop-first.
add("landing-hero-desktop", "Landing hero — desktop", "Landing", [0, 1]);

export const manifest = {
  version: 1,
  design: "ACME-UI — editorial landing and application foundation",
  note: "Stitch outputs are design explorations, not production UI or acceptance proof.",
  stitchPromptNumbers: [0, 1],
  maxPromptNumber: 1,
  referenceAssets: [
    "docs/design/landing-hero-reference.png",
    "docs/design/landing/blocks-dashboard-light.png",
    "docs/design/landing/blocks-dashboard-dark.png",
    "docs/design/landing/blocks-master-detail-light.png",
    "docs/design/landing/blocks-master-detail-dark.png",
    "docs/design/landing/blocks-settings-light.png",
    "docs/design/landing/blocks-settings-dark.png",
    "docs/design/landing/blocks-crud-light.png",
    "docs/design/landing/blocks-crud-dark.png",
    "docs/design/brand/logo-light.webp",
    "docs/design/brand/logo-dark.webp",
  ],
  screens,
};

export default manifest;
