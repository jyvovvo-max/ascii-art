import Link from "next/link";

type Tool = {
  slug: string;
  name: string;
  description: string;
  status: "ready" | "coming";
};

const tools: Tool[] = [
  {
    slug: "ascii-art",
    name: "ASCII Art",
    description: "SVG를 ASCII 아트로 변환합니다.",
    status: "ready",
  },
];

export default function HubLandingPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
            Design Tool Hub
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            디자인 툴 허브
          </h1>
          <p className="mt-3 text-sm text-[var(--color-fg-muted)]">
            디자이너를 위한 시각 변환 도구 모음.
          </p>
        </header>

        <ul className="space-y-3">
          {tools.map((tool) => {
            const isReady = tool.status === "ready";
            const card = (
              <div className="glass-deck p-5 flex items-center justify-between transition-colors group">
                <div>
                  <h2 className="text-lg font-medium">{tool.name}</h2>
                  <p className="mt-1 text-sm text-[var(--color-fg-muted)]">
                    {tool.description}
                  </p>
                </div>
                <span className="text-xs uppercase tracking-wider text-[var(--color-fg-muted)] group-hover:text-[var(--color-fg)]">
                  {isReady ? "열기 →" : "준비 중"}
                </span>
              </div>
            );

            return (
              <li key={tool.slug}>
                {isReady ? (
                  <Link href={`/tools/${tool.slug}`} className="block">
                    {card}
                  </Link>
                ) : (
                  <div className="opacity-50">{card}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
