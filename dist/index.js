//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/DetailPanel.tsx
var r = {
	sharpening: 25,
	sharpenRadius: 1,
	sharpenDetail: 25,
	sharpenMasking: 0,
	luminanceNR: 0,
	luminanceNRDetail: 50,
	luminanceNRContrast: 0,
	luminanceNRShadows: 0,
	luminanceNRHighlights: 0,
	colorNR: 25,
	colorNRDetail: 50,
	colorNRSmoothness: 50
}, i = [
	{
		key: "sharpening",
		label: "Amount",
		min: 0,
		max: 150,
		step: 1,
		preview: 3
	},
	{
		key: "sharpenRadius",
		label: "Radius",
		min: 1,
		max: 3,
		step: .1,
		preview: 3
	},
	{
		key: "sharpenDetail",
		label: "Detail",
		min: 0,
		max: 100,
		step: 1,
		preview: 2
	},
	{
		key: "sharpenMasking",
		label: "Masking",
		min: 0,
		max: 100,
		step: 1,
		preview: 1
	}
], a = [
	{
		key: "luminanceNR",
		label: "Luminance",
		min: 0,
		max: 100,
		step: 1,
		preview: 3
	},
	{
		key: "luminanceNRDetail",
		label: "Detail",
		name: "Luminance Detail",
		min: 0,
		max: 100,
		step: 1,
		preview: 3
	},
	{
		key: "luminanceNRContrast",
		label: "Contrast",
		name: "Luminance Contrast",
		min: 0,
		max: 100,
		step: 1,
		preview: 3
	},
	{
		key: "luminanceNRShadows",
		label: "Shadows",
		name: "Luminance Shadows",
		min: 0,
		max: 100,
		step: 1,
		preview: 3
	},
	{
		key: "luminanceNRHighlights",
		label: "Highlights",
		name: "Luminance Highlights",
		min: 0,
		max: 100,
		step: 1,
		preview: 3
	}
], o = [
	{
		key: "colorNR",
		label: "Colour",
		min: 0,
		max: 100,
		step: 1,
		preview: 4
	},
	{
		key: "colorNRDetail",
		label: "Detail",
		name: "Colour Detail",
		min: 0,
		max: 100,
		step: 1,
		preview: 4
	},
	{
		key: "colorNRSmoothness",
		label: "Smoothness",
		name: "Colour Smoothness",
		min: 0,
		max: 100,
		step: 1,
		preview: 4
	}
], s = [
	...i,
	...a,
	...o
].map((e) => e.key);
function c(e, t, n) {
	let r = (String(t).split(".")[1] ?? "").length;
	return Number((Math.round((e - n) / t) * t + n).toFixed(r));
}
function l({ group: n, titled: i, sliders: a }) {
	let { Slider: o } = t.components, { Section: s, Stack: l } = t.ui, u = t.stores.useDevelopStore, d = u((e) => e.params), f = u((e) => e.setParam), p = u((e) => e.commitEdit), m = u((e) => e.setSharpenViz), h = t.i18n.useT(), g = /* @__PURE__ */ e.createElement(l, { gap: 2 }, a.map((t) => {
		let i = `${n} ${t.name ?? t.label}`;
		return /* @__PURE__ */ e.createElement("div", {
			key: t.key,
			role: "group",
			"aria-label": h(i),
			title: h(i)
		}, /* @__PURE__ */ e.createElement(o, {
			label: h(t.label),
			value: c(d[t.key], t.step, t.min),
			min: t.min,
			max: t.max,
			step: t.step,
			defaultValue: r[t.key],
			onChange: (e) => f(t.key, e),
			onCommit: () => void p(i),
			onModifierPreview: (e) => m(e ? t.preview : 0)
		}));
	}));
	return i ? /* @__PURE__ */ e.createElement(s, { title: h(n) }, g) : g;
}
function u() {
	let { Panel: n, Slot: r } = t.components, { Stack: s } = t.ui, c = t.i18n.useT();
	return /* @__PURE__ */ e.createElement(n, {
		id: "Detail",
		title: c("Detail")
	}, /* @__PURE__ */ e.createElement(s, { gap: 4 }, /* @__PURE__ */ e.createElement(l, {
		group: "Sharpening",
		titled: !0,
		sliders: i
	}), /* @__PURE__ */ e.createElement(r, {
		name: "develop-detail",
		fallback: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(l, {
			group: "Noise Reduction",
			titled: !0,
			sliders: a
		}), /* @__PURE__ */ e.createElement(l, {
			group: "Noise Reduction",
			titled: !1,
			sliders: o
		}))
	})));
}
var d = [
	{
		key: "texture",
		label: "Texture"
	},
	{
		key: "clarity",
		label: "Clarity"
	},
	{
		key: "dehaze",
		label: "Dehaze"
	},
	{
		key: "sharpness",
		label: "Sharpness"
	}
];
function f() {
	let { Slider: n } = t.components, { Stack: r } = t.ui, i = t.develop.useMaskScope(), a = t.i18n.useT();
	return /* @__PURE__ */ e.createElement(r, { gap: 2 }, d.map((t) => /* @__PURE__ */ e.createElement(n, {
		key: t.key,
		label: a(t.label),
		value: c(i.adj[t.key], 1, -100),
		min: -100,
		max: 100,
		step: 1,
		defaultValue: 0,
		onChange: (e) => i.setAdj({ [t.key]: e }),
		onCommit: () => i.commit(`Mask ${t.label}`)
	})));
}
var p = {
	component: f,
	order: 50,
	owns: d.map((e) => e.key)
}, m = "safelight.detail.sharpen", h = (e) => ({
	key: e,
	glslType: "float",
	default: 0
}), g = "  // Capture sharpening with radius, detail (halo control), and edge masking.\n  // Runs after vibrance/saturation so sharpening halos are not re-saturated.\n  // sharpenViz carries the grayscale preview value when uSharpenViz is active;\n  // the block also runs at amount 0 in that case so the preview is always live.\n  float sharpenViz = 0.0;\n  float sharpen = uSharpening / 100.0;\n  if (sharpen > 0.001 || uSharpenViz > 0) {\n    float lod = mix(0.5, 1.5, (uSharpenRadius - 1.0) / 2.0);\n    float blur = lumaLod(srcUv, lod);\n    float detail = rawLuma - blur;\n    float detailFactor = uSharpenDetail / 100.0;\n    float broadBlur = lumaLod(srcUv, lod + 1.0);\n    detail = mix((rawLuma - broadBlur) * 0.35, detail, detailFactor);\n    float mask = 1.0;\n    if (uSharpenMasking > 0.001) {\n      float edgeMag = abs(rawLuma - lumaLod(srcUv, 0.5));\n      float threshold = (uSharpenMasking / 100.0) * 0.12;\n      mask = smoothstep(threshold * 0.4, threshold, edgeMag);\n    }\n    if (sharpen > 0.001) c += detail * sharpen * 1.6 * mask;\n    if (uSharpenViz == 1) sharpenViz = mask;                          // masking coverage\n    else if (uSharpenViz == 2) sharpenViz = clamp(0.5 + detail * 4.0, 0.0, 1.0); // edge signal\n    else if (uSharpenViz == 3) sharpenViz = luma(clamp(c, 0.0, 1.0)); // sharpened luminance\n  }";
function _(e) {
	return {
		id: m,
		name: "Sharpening",
		phase: "display-adjust",
		anchor: "sharpen",
		glsl: g,
		uniforms: [
			"uSharpening",
			"uSharpenRadius",
			"uSharpenDetail",
			"uSharpenMasking"
		].map(h),
		derive: (e) => ({
			uSharpening: e.sharpening,
			uSharpenRadius: e.sharpenRadius,
			uSharpenDetail: e.sharpenDetail,
			uSharpenMasking: e.sharpenMasking
		})
	};
}
//#endregion
//#region src/index.tsx
var v = "core.detail", y = 3;
function b(e) {
	n(e), e.registerProcessingStage(_(3)), e.registerPanel({
		id: v,
		title: "Detail",
		component: u,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 8,
			width: 280,
			height: 150
		},
		modules: ["develop"],
		onReset: () => void e.stores.useDevelopStore.getState().resetParams(s, "Reset Detail"),
		mask: p
	});
}
//#endregion
export { y as LINE, v as PANEL_ID, b as activate };

//# sourceMappingURL=index.js.map