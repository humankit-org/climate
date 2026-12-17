/**
 * Small formatting helpers shared by the chart component scripts.
 * Kept in one module so identical copies are not re-bundled per component.
 */

/** Escape text for safe interpolation into HTML or attribute strings. */
export const escape = (value: string) =>
	value.replace(
		/[&<>"]/g,
		(char) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char] ??
			char,
	);

/** Share (0–1) as a one-decimal percentage string. */
export const pct = (value: number) => `${(value * 100).toFixed(1)}%`;

/** Integer with thousands separators. */
export const fmtInt = (value: number) =>
	Math.round(value).toLocaleString("en-US");

/** Signed value to two decimals, with a leading + for positives. */
export const fmtSigned = (value: number) =>
	`${value > 0 ? "+" : ""}${value.toFixed(2)}`;

/** Millions of tonnes as a Gt string. */
export const gt = (mt: number) => `${(mt / 1000).toFixed(1)} Gt`;

/** Ratio bar width: ratio / 4, capped at 100%. */
export const ratioWidth = (ratio: number) =>
	`${Math.min(100, (ratio / 4) * 100).toFixed(1)}%`;

/** URL-slab id from a label. */
export const slug = (value: string) =>
	value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");

export const sum = (values: number[]) =>
	values.reduce((total, value) => total + value, 0);
