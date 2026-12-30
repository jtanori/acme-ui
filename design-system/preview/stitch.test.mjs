import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import manifest from "./manifest.mjs";
import {
  DEFAULT_STITCH_DEVICE,
  defaultPlan,
  downloadStitchAsset,
  extractGeneratedScreenIds,
  extractGeneratedScreenItems,
  loadPromptSources,
  normalizeFileRef,
  normalizeReferenceAssets,
  parseDeviceType,
  parseDownloadFileResult,
  parsePromptSelection,
  planReferenceUploads,
  publishStagedOutputs,
  redactClarification,
  redactSensitiveText,
  referenceTitlesForPrompts,
  requireApiKey,
  resolveScreenAssets,
  validateModelId,
  validateReferenceAssets,
  validateReferenceTitles,
  writeJsonAtomic,
} from "./stitch.mjs";

function tempDir() {
  const dir = mkdtempSync(path.join(os.tmpdir(), "acme-ui-stitch-test-"));
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

test("normalizeFileRef handles strings and camel/snake-case objects", () => {
  assert.deepEqual(normalizeFileRef("https://example.test/a"), { downloadUrl: "https://example.test/a" });
  assert.deepEqual(normalizeFileRef("projects/1/files/2"), { name: "projects/1/files/2" });
  assert.deepEqual(
    normalizeFileRef({
      name: "projects/1/files/2",
      download_url: "https://example.test/a",
      file_content_base64: "YWJj",
      mime_type: "text/html",
    }),
    {
      name: "projects/1/files/2",
      downloadUrl: "https://example.test/a",
      fileContentBase64: "YWJj",
      mimeType: "text/html",
    }
  );
  assert.equal(normalizeFileRef(null), null);
});

test("parseDownloadFileResult parses MCP text dataString, base64 images, inline content, and URLs", () => {
  const htmlPayload = JSON.stringify({
    mimeType: "text/html",
    dataString: "<!doctype html><html><body>ok</body></html>",
  });
  const parsedHtml = parseDownloadFileResult({ content: [{ type: "text", text: htmlPayload }] }, "html");
  assert.equal(parsedHtml.buffer.toString("utf8"), JSON.parse(htmlPayload).dataString);

  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const parsedImage = parseDownloadFileResult(
    { dataString: pngBytes.toString("base64"), imageMetadata: { mimeType: "image/png" } },
    "image"
  );
  assert.deepEqual(parsedImage.buffer, pngBytes);

  const parsedInline = parseDownloadFileResult({ file_content_base64: Buffer.from("<p>inline</p>").toString("base64") }, "html");
  assert.equal(parsedInline.buffer.toString("utf8"), "<p>inline</p>");

  assert.deepEqual(parseDownloadFileResult({ download_url: "https://example.test/file" }, "html"), {
    url: "https://example.test/file",
  });
});

test("resolveScreenAssets returns existing refs without calling get_screen", async () => {
  let calls = 0;
  const client = { callTool: async () => { calls += 1; return {}; } };
  const refs = await resolveScreenAssets(
    client,
    { data: { screenshot: { name: "projects/p/files/s" }, htmlCode: { name: "projects/p/files/h" } } },
    "p",
    "screen-1"
  );
  assert.equal(calls, 0);
  assert.equal(refs.screenshotRef.name, "projects/p/files/s");
  assert.equal(refs.htmlRef.name, "projects/p/files/h");
});

test("resolveScreenAssets falls back to get_screen when refs are missing", async () => {
  const calls = [];
  const client = {
    callTool: async (name, args) => {
      calls.push({ name, args });
      return {
        name: "projects/p/screens/screen-1",
        screenshot: { name: "projects/p/files/shot" },
        htmlCode: { name: "projects/p/files/html" },
      };
    },
  };
  const refs = await resolveScreenAssets(client, { data: {} }, "p", "screen-1");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, "get_screen");
  assert.deepEqual(calls[0].args, {
    name: "projects/p/screens/screen-1",
  });
  assert.equal(refs.screenshotRef.name, "projects/p/files/shot");
  assert.equal(refs.htmlRef.name, "projects/p/files/html");
});

test("downloadStitchAsset prefers inline base64", async () => {
  const fixture = tempDir();
  try {
    const dest = path.join(fixture.dir, "inline.html");
    const result = await downloadStitchAsset({
      client: null,
      ref: { fileContentBase64: Buffer.from("<p>inline</p>").toString("base64") },
      kind: "html",
      destination: dest,
      label: "inline",
      apiKey: "test-key",
    });
    assert.equal(result.source, "inline:fileContentBase64");
    assert.equal(readFileSync(dest, "utf8"), "<p>inline</p>");
  } finally {
    fixture.cleanup();
  }
});

test("downloadStitchAsset downloads resource name via download_file", async () => {
  const fixture = tempDir();
  const calls = [];
  const client = {
    callTool: async (name, args) => {
      calls.push({ name, args });
      return { dataString: "<!doctype html><html>file</html>" };
    },
  };
  try {
    const dest = path.join(fixture.dir, "file.html");
    const result = await downloadStitchAsset({
      client,
      ref: { name: "projects/p/files/h" },
      kind: "html",
      destination: dest,
      label: "resource",
      apiKey: "test-key",
    });
    assert.equal(result.source, "download_file");
    assert.equal(result.resourceName, "projects/p/files/h");
    assert.deepEqual(calls, [{ name: "download_file", args: { name: "projects/p/files/h" } }]);
    assert.equal(readFileSync(dest, "utf8"), "<!doctype html><html>file</html>");
  } finally {
    fixture.cleanup();
  }
});

test("downloadStitchAsset uses the URL accessor fallback for name-only refs", async () => {
  const fixture = tempDir();
  const client = {
    callTool: async () => {
      throw new Error("service unavailable");
    },
  };
  const fetchImpl = async (url) => ({
    ok: true,
    url,
    headers: new Headers({ "content-type": "text/html" }),
    arrayBuffer: async () => Buffer.from("<p>assessor</p>"),
  });
  try {
    const dest = path.join(fixture.dir, "accessor.html");
    const result = await downloadStitchAsset({
      client,
      ref: { name: "projects/p/files/h" },
      kind: "html",
      destination: dest,
      label: "accessor",
      apiKey: "test-key",
      fetchImpl,
      urlFallback: async () => "https://example.test/fresh.html",
    });
    assert.equal(result.source, "urlAccessor");
    assert.equal(readFileSync(dest, "utf8"), "<p>assessor</p>");
  } finally {
    fixture.cleanup();
  }
});

test("download errors redact API keys and signed URLs", async () => {
  const fixture = tempDir();
  const client = {
    callTool: async () => {
      throw new Error("POST failed https://stitch.googleapis.com/v1/secret?token=abc with key super-secret-key");
    },
  };
  try {
    await assert.rejects(
      () =>
        downloadStitchAsset({
          client,
          ref: { name: "projects/p/files/h" },
          kind: "html",
          destination: path.join(fixture.dir, "redacted.html"),
          label: "redacted",
          apiKey: "super-secret-key",
        }),
      (error) => {
        assert.equal(
          error.message,
          "[stitch] redacted: Stitch download failed via download_file (POST failed [redacted-url] with key [redacted-api-key])"
        );
        return true;
      }
    );
    assert.equal(redactSensitiveText("Bearer abc https://x.test/a?b=1 key", "key"), "Bearer [redacted] [redacted-url] [redacted-api-key]");
  } finally {
    fixture.cleanup();
  }
});

test("writeJsonAtomic replaces manifest atomically without leftover temp files", async () => {
  const fixture = tempDir();
  try {
    const target = path.join(fixture.dir, "manifest.json");
    await writeJsonAtomic(target, { status: "generated", screenId: "s1" });
    await writeJsonAtomic(target, { status: "downloaded", screenId: "s1" });
    assert.deepEqual(JSON.parse(readFileSync(target, "utf8")), { status: "downloaded", screenId: "s1" });
    assert.deepEqual(readdirSync(fixture.dir), ["manifest.json"]);
  } finally {
    fixture.cleanup();
  }
});

test("downloadStitchAsset falls back to signed URL when download_file fails", async () => {
  const fixture = tempDir();
  const fetchedUrls = [];
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const client = {
    callTool: async () => {
      throw new Error("service unavailable");
    },
  };
  const fetchImpl = async (url) => {
    fetchedUrls.push(url);
    return {
      ok: true,
      url,
      headers: new Headers({ "content-type": "image/png" }),
      arrayBuffer: async () => pngBytes,
    };
  };
  try {
    const dest = path.join(fixture.dir, "fallback.png");
    const result = await downloadStitchAsset({
      client,
      ref: { name: "projects/p/files/img", downloadUrl: "https://example.test/assets/img.png" },
      kind: "image",
      destination: dest,
      label: "fallback",
      apiKey: "test-key",
      fetchImpl,
    });
    assert.equal(result.source, "downloadUrl");
    assert.deepEqual(fetchedUrls, ["https://example.test/assets/img.png"]);
    assert.deepEqual(readFileSync(dest), pngBytes);
  } finally {
    fixture.cleanup();
  }
});

test("downloadStitchAsset rejects non-image body for image refs", async () => {
  const fixture = tempDir();
  const fetchImpl = async (url) => ({
    ok: true,
    url,
    headers: new Headers({ "content-type": "text/html" }),
    arrayBuffer: async () => Buffer.from("<!doctype html><html>error</html>"),
  });
  try {
    const dest = path.join(fixture.dir, "error.png");
    await assert.rejects(
      () =>
        downloadStitchAsset({
          client: null,
          ref: { downloadUrl: "https://example.test/assets/error.png" },
          kind: "image",
          destination: dest,
          label: "image-ref",
          apiKey: "test-key",
          fetchImpl,
        }),
      /not a supported image/
    );
    assert.equal(existsSync(dest), false);
  } finally {
    fixture.cleanup();
  }
});

test("publishStagedOutputs replaces outputs only after a completed staging run", async () => {
  const fixture = tempDir();
  try {
    const target = path.join(fixture.dir, "stitch");
    const staging = path.join(fixture.dir, "stitch-run");
    mkdirSync(target, { recursive: true });
    mkdirSync(staging, { recursive: true });
    writeFileSync(path.join(target, "old.txt"), "old");
    writeFileSync(path.join(staging, "new.txt"), "new");
    await publishStagedOutputs(staging, target);
    assert.deepEqual(readdirSync(target), ["new.txt"]);
    assert.equal(readFileSync(path.join(target, "new.txt"), "utf8"), "new");
    assert.equal(existsSync(staging), false);
  } finally {
    fixture.cleanup();
  }
});

test("publishStagedOutputs preserves previous outputs when the staged swap fails", async () => {
  const fixture = tempDir();
  try {
    const target = path.join(fixture.dir, "stitch");
    mkdirSync(target, { recursive: true });
    writeFileSync(path.join(target, "previous.txt"), "previous");
    await assert.rejects(
      () => publishStagedOutputs(path.join(fixture.dir, "missing-staging"), target),
      /ENOENT/
    );
    assert.equal(readFileSync(path.join(target, "previous.txt"), "utf8"), "previous");
  } finally {
    fixture.cleanup();
  }
});

test("parsePromptSelection expands ranges and rejects invalid selections", () => {
  assert.deepEqual(parsePromptSelection("0-1"), [0, 1]);
  assert.deepEqual(parsePromptSelection("1"), [1]);
  assert.deepEqual(parsePromptSelection("2"), [2]);
  assert.deepEqual(parsePromptSelection("1,0"), [0, 1]);
  assert.throws(() => parsePromptSelection("1,1"), /duplicate prompts/);
  assert.throws(() => parsePromptSelection("0-3"), /invalid prompt range/);
  assert.throws(() => parsePromptSelection("3"), /between 0 and 2/);
  assert.throws(() => parsePromptSelection("hero"), /invalid prompt selection/);
});

test("parseDeviceType validates device types", () => {
  assert.equal(parseDeviceType(""), "DESKTOP");
  assert.equal(parseDeviceType("mobile"), "MOBILE");
  assert.throws(() => parseDeviceType("WATCH"), /invalid STITCH_DEVICE_TYPE/);
});

test("validateModelId accepts empty or allowed models and rejects unknown models", () => {
  assert.equal(validateModelId(""), undefined);
  assert.equal(validateModelId("GEMINI_3_PRO"), "GEMINI_3_PRO");
  assert.throws(() => validateModelId("made-up-model"), /invalid STITCH_MODEL_ID/);
});

test("requireApiKey fails fast when missing", () => {
  assert.equal(requireApiKey(" test-key "), "test-key");
  assert.throws(() => requireApiKey(""), /STITCH_API_KEY is required/);
});

test("loadPromptSources reads DESIGN.md for Prompt 0 and STITCH-PROMPTS.md for Prompt 1", async () => {
  const sources = await loadPromptSources();
  assert.equal(sources.get(0).source, "DESIGN.md");
  assert.equal(sources.get(1).source, "STITCH-PROMPTS.md");
  assert.match(sources.get(0).text, /ACME-UI/);
  assert.match(sources.get(1).text, /Construye aplicaciones completas/);
  assert.doesNotMatch(sources.get(1).text, /## Future prompts/);
  assert.equal(sources.get(1).sha256.length, 64);
});

test("manifest reference assets exist and prompts 1/2 select the expected light editorial sets", async () => {
  const assets = normalizeReferenceAssets(manifest.referenceAssets);
  await validateReferenceAssets(assets);
  const prompt1Titles = [
    "ref:hero-mood",
    "ref:block-dashboard-light",
    "ref:block-master-detail-light",
    "ref:block-crud-light",
    "ref:block-settings-light",
    "ref:logo-light",
  ];
  const prompt2Titles = [
    "ref:hero-mood",
    "ref:block-dashboard-light",
    "ref:block-master-detail-light",
    "ref:block-three-column-light",
    "ref:logo-light",
  ];
  assert.deepEqual(referenceTitlesForPrompts(manifest, [0, 1]), prompt1Titles);
  assert.deepEqual(referenceTitlesForPrompts(manifest, [2]), prompt2Titles);
  assert.deepEqual(referenceTitlesForPrompts(manifest, [0]), []);
  assert.deepEqual(
    validateReferenceTitles(manifest, manifest.stitchPromptNumbers),
    [...prompt1Titles, "ref:block-three-column-light"]
  );
});

test("validateReferenceAssets rejects missing, unsupported and duplicate assets", async () => {
  const fixture = tempDir();
  try {
    writeFileSync(path.join(fixture.dir, "ref.png"), "not-a-real-png");
    await validateReferenceAssets(
      [{ path: "ref.png", title: "ref:valid", upload: true }],
      fixture.dir
    );
    await assert.rejects(
      () => validateReferenceAssets([{ path: "missing.png", title: "ref:missing" }], fixture.dir),
      /reference asset not found/
    );
    await assert.rejects(
      () => validateReferenceAssets([{ path: "ref.txt", title: "ref:bad-ext" }], fixture.dir),
      /unsupported reference asset extension/
    );
    await assert.rejects(
      () =>
        validateReferenceAssets(
          [
            { path: "ref.png", title: "ref:dupe" },
            { path: "ref.png", title: "ref:dupe" },
          ],
          fixture.dir
        ),
      /duplicate reference asset title/
    );
  } finally {
    fixture.cleanup();
  }
});

test("validateReferenceTitles rejects unknown or non-uploadable references", () => {
  const validationManifest = {
    referenceAssets: [{ path: "a.png", title: "ref:a", upload: true }],
    promptReferences: { 1: ["ref:missing"] },
  };
  assert.throws(
    () => validateReferenceTitles(validationManifest, [1]),
    /unknown reference asset/
  );
  validationManifest.promptReferences[1] = ["ref:a"];
  validationManifest.referenceAssets[0].upload = false;
  assert.throws(
    () => validateReferenceTitles(validationManifest, [1]),
    /unknown reference asset/
  );
});

test("planReferenceUploads reuses existing reference screens by stable title", () => {
  const assets = [
    { id: "a", path: "a.png", title: "ref:a" },
    { id: "b", path: "b.png", title: "ref:b" },
  ];
  assert.deepEqual(planReferenceUploads([{ id: "screen-1", title: "ref:a" }], assets), [
    { asset: assets[0], existingScreenId: "screen-1" },
    { asset: assets[1], existingScreenId: null },
  ]);
});

test("extractGeneratedScreenIds parses edit_screens responses and surfaces clarifications", () => {
  const raw = {
    outputComponents: [
      {
        design: {
          screens: [
            {
              id: "screen-a",
              htmlCode: { name: "projects/p/files/a-html" },
              screenshot: { name: "projects/p/files/a-shot" },
            },
            { name: "projects/p/screens/screen-b" },
          ],
        },
      },
    ],
  };
  assert.deepEqual(extractGeneratedScreenIds(raw), ["screen-a", "screen-b"]);
  const items = extractGeneratedScreenItems(raw);
  assert.equal(items.length, 2);
  assert.deepEqual(items[0].item.htmlCode, { name: "projects/p/files/a-html" });
  assert.deepEqual(items[0].item.screenshot, { name: "projects/p/files/a-shot" });
  assert.equal(items[0].screenId, "screen-a");
  assert.throws(
    () =>
      extractGeneratedScreenIds({
        outputComponents: [{ text: "Choose a direction?", suggestion: "Use the editorial one" }],
      }),
    (error) => {
      assert.equal(error.code, "CLARIFICATION_REQUIRED");
      assert.equal(error.clarification.question, "Choose a direction?");
      assert.deepEqual(error.clarification.suggestions, ["Use the editorial one"]);
      return true;
    }
  );
} );

test("redactClarification redacts question and suggestions", () => {
  const clarification = redactClarification(
    {
      question: "Call https://stitch.googleapis.com/v1/secret?token=abc with key test-key",
      suggestions: ["Bearer abc", "visit https://example.test/path"],
    },
    "test-key"
  );
  assert.equal(
    clarification.question,
    "Call [redacted-url] with key [redacted-api-key]"
  );
  assert.deepEqual(clarification.suggestions, ["Bearer [redacted]", "visit [redacted-url]"]);
});

test("defaultPlan schedules desktop-only screens for the current phase", () => {
  assert.equal(DEFAULT_STITCH_DEVICE, "DESKTOP");
  assert.deepEqual(defaultPlan([0, 1], "DESKTOP", true), [
    { prompt: 0, device: "DESKTOP" },
    { prompt: 1, device: "DESKTOP" },
  ]);
  assert.deepEqual(defaultPlan([1], "DESKTOP", true), [{ prompt: 1, device: "DESKTOP" }]);
});

test("defaultPlan honors an explicit future device override", () => {
  assert.deepEqual(defaultPlan([0, 1], "MOBILE", false), [
    { prompt: 0, device: "MOBILE" },
    { prompt: 1, device: "MOBILE" },
  ]);
});
