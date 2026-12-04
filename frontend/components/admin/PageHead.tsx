export function PageHead({ title, lead, action }: { title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-sm text-umber">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
