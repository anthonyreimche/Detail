// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The Develop "Detail" panel: Sharpening, and the noise-reduction sliders of
// core's built-in noise reduction, which core renders whether this extension
// runs or not. A denoiser extension that fills core's develop-detail slot
// shows its own controls in their place (core also stops applying the
// built-in). Holding Alt or Ctrl while dragging a slider shows its preview on
// the canvas. The per-mask instance has the local detail controls the masks'
// display pass supports; noise reduction has no per-mask path.

import { React, api } from "./rt";
import type { DetailPreview, DevelopParams, MaskDetail, MaskPanelContribution } from "./safelight";

interface SliderDef {
  key: keyof DevelopParams;
  label: string;
  /** Core's catalog name within the group, where it is longer than the
   *  label the row has room for. */
  name?: string;
  min: number;
  max: number;
  step: number;
  preview: DetailPreview;
}

// Core's defaults, which a double-click on the track goes back to.
export const DEFAULTS: DevelopParams = {
  sharpening: 25,
  sharpenRadius: 1.0,
  sharpenDetail: 25,
  sharpenMasking: 0,
  luminanceNR: 0,
  luminanceNRDetail: 50,
  luminanceNRContrast: 0,
  luminanceNRShadows: 0,
  luminanceNRHighlights: 0,
  colorNR: 25,
  colorNRDetail: 50,
  colorNRSmoothness: 50,
};

const SHARPENING: SliderDef[] = [
  { key: "sharpening", label: "Amount", min: 0, max: 150, step: 1, preview: 3 },
  { key: "sharpenRadius", label: "Radius", min: 1, max: 3, step: 0.1, preview: 3 },
  { key: "sharpenDetail", label: "Detail", min: 0, max: 100, step: 1, preview: 2 },
  { key: "sharpenMasking", label: "Masking", min: 0, max: 100, step: 1, preview: 1 },
];

const LUMINANCE_NR: SliderDef[] = [
  { key: "luminanceNR", label: "Luminance", min: 0, max: 100, step: 1, preview: 3 },
  { key: "luminanceNRDetail", label: "Detail", name: "Luminance Detail", min: 0, max: 100, step: 1, preview: 3 },
  { key: "luminanceNRContrast", label: "Contrast", name: "Luminance Contrast", min: 0, max: 100, step: 1, preview: 3 },
  { key: "luminanceNRShadows", label: "Shadows", name: "Luminance Shadows", min: 0, max: 100, step: 1, preview: 3 },
  { key: "luminanceNRHighlights", label: "Highlights", name: "Luminance Highlights", min: 0, max: 100, step: 1, preview: 3 },
];

const COLOR_NR: SliderDef[] = [
  { key: "colorNR", label: "Colour", min: 0, max: 100, step: 1, preview: 4 },
  { key: "colorNRDetail", label: "Detail", name: "Colour Detail", min: 0, max: 100, step: 1, preview: 4 },
  { key: "colorNRSmoothness", label: "Smoothness", name: "Colour Smoothness", min: 0, max: 100, step: 1, preview: 4 },
];

export const DETAIL_KEYS: (keyof DevelopParams)[] = [...SHARPENING, ...LUMINANCE_NR, ...COLOR_NR].map((s) => s.key);

// Core's Slider prints its value as given and snaps only what it writes, so a
// stored value off the step (a preset, an import, float drift) is snapped for
// display the way the Slider snaps. Not clamped: core flags out-of-range values.
function snapTo(v: number, step: number, min: number): number {
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number((Math.round((v - min) / step) * step + min).toFixed(decimals));
}

// `group` is core's catalog group, which names each slider's history step and
// accessible name; `titled` draws it as a section heading.
function SliderGroup({ group, titled, sliders }: { group: string; titled: boolean; sliders: SliderDef[] }) {
  const { Slider } = api.components;
  const { Section, Stack } = api.ui;
  const useDevelopStore = api.stores.useDevelopStore;
  const params = useDevelopStore((s) => s.params);
  const setParam = useDevelopStore((s) => s.setParam);
  const commitEdit = useDevelopStore((s) => s.commitEdit);
  const setSharpenViz = useDevelopStore((s) => s.setSharpenViz);
  const t = api.i18n.useT();

  const rows = (
    <Stack gap={2}>
      {sliders.map((s) => {
        const name = `${group} ${s.name ?? s.label}`;
        // Core's Slider names its range and value fields after the label (its
        // ariaLabel applies only to an empty label), so the three "Detail"
        // rows would share one accessible name; the group carries the full one,
        // translated whole. Undo's step name stays English: it is saved with
        // the edit.
        return (
          <div key={s.key} role="group" aria-label={t(name)} title={t(name)}>
            <Slider
              label={t(s.label)}
              value={snapTo(params[s.key], s.step, s.min)}
              min={s.min}
              max={s.max}
              step={s.step}
              defaultValue={DEFAULTS[s.key]}
              onChange={(v) => setParam(s.key, v)}
              onCommit={() => void commitEdit(name)}
              onModifierPreview={(active) => setSharpenViz(active ? s.preview : 0)}
            />
          </div>
        );
      })}
    </Stack>
  );
  return titled ? <Section title={t(group)}>{rows}</Section> : rows;
}

export function DetailPanel() {
  const { Panel, Slot } = api.components;
  const { Stack } = api.ui;
  const t = api.i18n.useT();
  return (
    <Panel id="Detail" title={t("Detail")}>
      <Stack gap={4}>
        <SliderGroup group="Sharpening" titled sliders={SHARPENING} />
        <Slot
          name="develop-detail"
          fallback={
            <>
              <SliderGroup group="Noise Reduction" titled sliders={LUMINANCE_NR} />
              <SliderGroup group="Noise Reduction" titled={false} sliders={COLOR_NR} />
            </>
          }
        />
      </Stack>
    </Panel>
  );
}

// A mask's Texture, Clarity and Dehaze live here rather than in Basic,
// matching where they run in the masks' display pass.
const MASK_SLIDERS: { key: keyof MaskDetail; label: string }[] = [
  { key: "texture", label: "Texture" },
  { key: "clarity", label: "Clarity" },
  { key: "dehaze", label: "Dehaze" },
  { key: "sharpness", label: "Sharpness" },
];

function DetailMaskPanel() {
  const { Slider } = api.components;
  const { Stack } = api.ui;
  const scope = api.develop.useMaskScope();
  const t = api.i18n.useT();
  return (
    <Stack gap={2}>
      {MASK_SLIDERS.map((s) => (
        <Slider
          key={s.key}
          label={t(s.label)}
          value={snapTo(scope.adj[s.key], 1, -100)}
          min={-100}
          max={100}
          step={1}
          defaultValue={0}
          onChange={(v) => scope.setAdj({ [s.key]: v })}
          onCommit={() => scope.commit(`Mask ${s.label}`)}
        />
      ))}
    </Stack>
  );
}

export const DETAIL_MASK_PANEL: MaskPanelContribution = {
  component: DetailMaskPanel,
  order: 50,
  owns: MASK_SLIDERS.map((s) => s.key),
};
