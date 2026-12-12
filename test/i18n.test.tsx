// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Detail in the interface's language (Safelight 3.2.11, #326). Its text is
// keyed by the English: the panel reads it through api.i18n, and what it
// registers (the panel's title) Safelight translates under the same key.
// Every locale file translates every key the extension shows.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DETAIL_MASK_PANEL, DetailPanel } from "../src/DetailPanel";
import { activate } from "../src/index";
import { React, initRuntime } from "../src/rt";
import manifest from "../safelight.json";
import { fakeApi } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(cleanup);

/** Every key Detail shows: what it registers, and what its panels ask for. */
function shownKeys(): Set<string> {
  const keys = new Set<string>();
  const rig = fakeApi();
  activate(rig.api);
  for (const p of rig.panels) keys.add(p.title);
  keys.add(manifest.name);
  render(<DetailPanel />);
  const Mask = DETAIL_MASK_PANEL.component;
  render(<Mask />);
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Detail in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels its sections and sliders in the language in use, and keeps Undo's step names in English", () => {
    const fr = locale("fr");
    const rig = fakeApi({ language: "fr", messages: fr });
    initRuntime(rig.api);
    const { container } = render(<DetailPanel />);
    expect(screen.getByRole("region", { name: fr.Detail })).toBeTruthy();
    expect([...container.querySelectorAll("[data-section]")].map((s) => s.getAttribute("data-section"))).toEqual([
      fr.Sharpening,
      fr["Noise Reduction"],
    ]);
    const sliders = rig.sliders(container);
    expect(sliders[0].label).toBe(fr.Amount);
    expect(screen.getByRole("group", { name: fr["Noise Reduction Colour Detail"] })).toBeTruthy();
    act(() => sliders[0].onCommit?.());
    expect(rig.calls).toEqual([{ commitEdit: "Sharpening Amount" }]);
  });

  it("labels the mask's sliders in the language in use", () => {
    const de = locale("de");
    const rig = fakeApi({ language: "de", messages: de });
    initRuntime(rig.api);
    const Mask = DETAIL_MASK_PANEL.component;
    const { container } = render(<Mask />);
    const sliders = rig.sliders(container);
    expect(sliders.map((s) => s.label)).toEqual([de.Texture, de.Clarity, de.Dehaze, de.Sharpness]);
    act(() => sliders[0].onCommit?.());
    expect(rig.mask.commits).toEqual(["Mask Texture"]);
  });
});
