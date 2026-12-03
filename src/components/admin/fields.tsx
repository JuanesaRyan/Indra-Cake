// Small form primitives for the admin. Plain markup so they work in server and client components.
type Base = { label: string; name: string; hint?: string; className?: string };

export function Input({ label, name, hint, className = "", ...rest }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <input name={name} className="field" {...rest} />
      {hint && <span className="mt-1 block text-xs text-umber">{hint}</span>}
    </label>
  );
}

export function Textarea({ label, name, hint, className = "", rows = 4, ...rest }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <textarea name={name} rows={rows} className="field resize-y border border-beige bg-white/40 px-3" {...rest} />
      {hint && <span className="mt-1 block text-xs text-umber">{hint}</span>}
    </label>
  );
}

export function Checkbox({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-cocoa" />
      {label}
    </label>
  );
}

export function Select({ label, name, options, className = "", ...rest }: Base & { options: [string, string][] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <select name={name} className="field" {...rest}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

/** Upload a new image or keep/paste a URL. */
export function ImageInput({ label, name, current }: { label: string; name: string; current?: string | null }) {
  return (
    <fieldset className="space-y-2">
      <legend className="label">{label}</legend>
      {current && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={current} alt="" className="h-28 w-auto border border-line object-cover" />
      )}
      <input type="file" name={`${name}File`} accept="image/jpeg,image/png,image/webp,image/avif" className="block text-sm file:mr-3 file:border file:border-cocoa file:bg-transparent file:px-3 file:py-1.5" />
      <input name={`${name}Url`} defaultValue={current ?? ""} placeholder="atau URL gambar (/images/… atau https://…)" className="field text-sm" />
    </fieldset>
  );
}

export function Card({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="border border-line bg-white/60 p-5 md:p-7">
      {(title || action) && <div className="mb-5 flex items-center justify-between gap-4">{title && <h2 className="font-display text-2xl">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}
