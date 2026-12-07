// Oblique's free tax calculators (a separate site). Set
// NEXT_PUBLIC_TAX_TOOLS_URL, e.g. https://tax.obliqueconsult.com, once that
// site is live; until then no link to it is shown.
export const TAX_TOOLS_URL = (process.env.NEXT_PUBLIC_TAX_TOOLS_URL ?? "").replace(/\/$/, "");
