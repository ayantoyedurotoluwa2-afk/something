export default function Prose({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="mx-auto max-w-2xl px-5 py-16"><h1 className="mb-8 text-3xl font-bold tracking-tight">{title}</h1><div className="space-y-4 text-sm leading-relaxed text-mute">{children}</div></div>;
}
