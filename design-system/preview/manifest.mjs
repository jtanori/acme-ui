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

// Hero variants, desktop-first.
add("landing-hero-desktop", "Landing hero — desktop", "Landing", [0, 1]);
add("landing-hero-v2-desktop", "Landing hero v2 — secondary", "Landing", [0, 2]);

export const manifest = {
  version: 1,
  design: "ACME-UI — editorial landing and application foundation",
  note: "Stitch outputs are design explorations, not production UI or acceptance proof.",
  stitchPromptNumbers: [0, 1, 2],
  maxPromptNumber: 2,
  referenceAssets: [
    {
      id: "hero-mood",
      path: "docs/design/landing-hero-reference.png",
      title: "ref:hero-mood",
      role: "composition-mood-only",
      upload: true,
    },
    {
      id: "block-dashboard-light",
      path: "docs/design/landing/blocks-dashboard-light.png",
      title: "ref:block-dashboard-light",
      role: "real-block",
      upload: true,
    },
    {
      id: "block-dashboard-dark",
      path: "docs/design/landing/blocks-dashboard-dark.png",
      title: "ref:block-dashboard-dark",
      role: "real-block-dark",
      upload: true,
    },
    {
      id: "block-master-detail-light",
      path: "docs/design/landing/blocks-master-detail-light.png",
      title: "ref:block-master-detail-light",
      role: "real-block",
      upload: true,
    },
    {
      id: "block-master-detail-dark",
      path: "docs/design/landing/blocks-master-detail-dark.png",
      title: "ref:block-master-detail-dark",
      role: "real-block-dark",
      upload: true,
    },
    {
      id: "block-three-column-light",
      path: "docs/design/landing/blocks-three-column-light.png",
      title: "ref:block-three-column-light",
      role: "real-block",
      upload: true,
    },
    {
      id: "block-three-column-dark",
      path: "docs/design/landing/blocks-three-column-dark.png",
      title: "ref:block-three-column-dark",
      role: "real-block-dark",
      upload: true,
    },
    {
      id: "block-settings-light",
      path: "docs/design/landing/blocks-settings-light.png",
      title: "ref:block-settings-light",
      role: "real-block",
      upload: true,
    },
    {
      id: "block-settings-dark",
      path: "docs/design/landing/blocks-settings-dark.png",
      title: "ref:block-settings-dark",
      role: "real-block-dark",
      upload: true,
    },
    {
      id: "block-crud-light",
      path: "docs/design/landing/blocks-crud-light.png",
      title: "ref:block-crud-light",
      role: "real-block",
      upload: true,
    },
    {
      id: "block-crud-dark",
      path: "docs/design/landing/blocks-crud-dark.png",
      title: "ref:block-crud-dark",
      role: "real-block-dark",
      upload: true,
    },
    {
      id: "logo-light",
      path: "docs/design/brand/logo-light.webp",
      title: "ref:logo-light",
      role: "brand-logo-light",
      upload: true,
    },
    {
      id: "logo-dark",
      path: "docs/design/brand/logo-dark.webp",
      title: "ref:logo-dark",
      role: "brand-logo-dark",
      upload: true,
    },
  ],
  // Prompts 1 and 2 are reference-guided via edit_screens on the selected
  // uploaded reference screens. Prompt 0 stays text-only.
  promptReferences: {
    1: [
      "ref:hero-mood",
      "ref:block-dashboard-light",
      "ref:block-master-detail-light",
      "ref:block-crud-light",
      "ref:block-settings-light",
      "ref:logo-light",
    ],
    2: [
      "ref:hero-mood",
      "ref:block-dashboard-light",
      "ref:block-master-detail-light",
      "ref:block-three-column-light",
      "ref:logo-light",
    ],
  },
  screens,
};

export default manifest;
