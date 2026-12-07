import { TAX_TOOLS_URL } from "@/lib/links";

export function SiteFooter() {
  return (
    <footer className="px-4 py-6 text-center text-xs leading-relaxed text-muted">
      <p>For learning purposes only. Not tax advice.</p>
      <p>
        A learning game by{" "}
        <a href="https://obliqueconsult.com" className="underline underline-offset-2">
          Oblique
        </a>
        {TAX_TOOLS_URL && (
          <>
            {" · "}
            <a href={`${TAX_TOOLS_URL}?utm_source=oblique-play&utm_medium=footer`} className="underline underline-offset-2">
              Free tax calculators
            </a>
          </>
        )}
      </p>
    </footer>
  );
}
