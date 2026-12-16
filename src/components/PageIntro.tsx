export function PageIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-navy bg-[radial-gradient(70%_140%_at_85%_0%,#0d4f97_0%,#062a5c_60%)] text-white">
      <div className="wrap grid gap-5 py-14 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16 lg:py-18">
        <h1 className="text-[clamp(2.4rem,5.5vw,4.5rem)]">{title}</h1>
        <p className="max-w-lg text-lg text-white/85">{children}</p>
      </div>
    </div>
  );
}
