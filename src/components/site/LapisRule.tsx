export function LapisRule({ layers = 7, className = "" }: { layers?: number; className?: string }) {
  return (
    <div aria-hidden className={`lapis-rule ${className}`}>
      {Array.from({ length: layers }, (_, i) => <span key={i} />)}
    </div>
  );
}
