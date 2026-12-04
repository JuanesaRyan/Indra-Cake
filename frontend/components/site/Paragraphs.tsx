/** Renders admin-entered plain text; blank lines become paragraphs. No HTML is interpreted. */
export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`prose-ic ${className}`}>
      {text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>)}
    </div>
  );
}
