export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-wide text-3xl font-black uppercase sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="mb-6 rounded-2xl bg-mint/25 px-5 py-3 font-semibold">{children}</p>;
}
