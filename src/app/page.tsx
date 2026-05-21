import Link from "next/link";
import { Wordmark } from "@/components/brand/logo";

export default function Home() {
  return (
    <main className="min-h-dvh bg-[#0b031a] text-fuchsia-50">
      <header className="border-b border-white/5">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Wordmark className="h-8 text-fuchsia-50" />
            <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-400/10 px-2 py-0.5 text-[11px] uppercase tracking-wider text-fuchsia-200">
              testnet
            </span>
          </Link>
          <div className="flex items-center gap-5 text-sm text-fuchsia-200/80">
            <Link href="/about" className="hover:text-white">
              How it works
            </Link>
            <Link
              href="/app"
              className="rounded-full bg-fuchsia-500 px-4 py-1.5 font-semibold text-slate-950 hover:bg-fuchsia-400"
            >
              Open builder
            </Link>
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[1.1fr_1fr] md:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-300">
            DeepBook track · Sui Overflow 2026
          </p>
          <h1 className="mt-4 text-balance text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            Conditional DCA, in three clicks.
          </h1>
          <p className="mt-6 max-w-prose text-lg text-fuchsia-100/80">
            DripDeep is the first no-code, conditional DCA tool on Sui. Pick an asset, add one
            condition (&quot;below 7d avg by 5%&quot;), set an amount. One PTB mints a strategy object that
            evaluates on-chain and fires a DeepBook order when your condition flips true.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/app"
              className="rounded-full bg-fuchsia-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-fuchsia-400"
            >
              Try a strategy →
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-fuchsia-400/30 px-6 py-3 text-sm text-fuchsia-100 hover:border-fuchsia-300/60"
            >
              See how it works
            </Link>
          </div>

          <dl className="mt-12 grid grid-cols-3 gap-4 text-sm">
            <Stat label="Strategy objects on-chain" value="∞" />
            <Stat label="Conditions per strategy" value="1–2" />
            <Stat label="Fill venue" value="DeepBook" />
          </dl>
        </div>

        <aside className="relative rounded-3xl border border-fuchsia-400/30 bg-fuchsia-500/[.06] p-6 shadow-[0_8px_60px_-20px_rgba(168,85,247,0.45)] backdrop-blur">
          <p className="text-[11px] uppercase tracking-[0.3em] text-fuchsia-300">Hero strategy</p>
          <h2 className="mt-2 text-xl font-semibold">Buy SUI weekly · only on dips</h2>
          <div className="mt-5 space-y-3 text-sm">
            <Row k="When" v="Every Friday 14:00 UTC" />
            <Row k="Only if" v="Spot < 7d avg − 5%" />
            <Row k="Amount" v="$50 USDC → SUI" />
            <Row k="Venue" v="DeepBook · best mid" />
          </div>
          <div className="mt-5 flex items-center justify-between text-xs text-fuchsia-200/80">
            <span>Next eval in 3 d 4 h</span>
            <span className="rounded-full border border-fuchsia-400/30 px-2 py-0.5 text-fuchsia-100">
              condition: FALSE
            </span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-fuchsia-400/15">
            <div className="h-full w-1/3 bg-gradient-to-r from-fuchsia-400 to-pink-400" />
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h3 className="text-2xl font-semibold tracking-tight">Why it&apos;s different.</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card
            kicker="01"
            title="No off-chain bot"
            body="Strategy lives as a Sui object. Keepers can ping try_trigger(); the rule is enforced in Move, not in a hosted scheduler."
          />
          <Card
            kicker="02"
            title="Conditional, not blind"
            body='"$50 every Friday" is rigid. "$50 every Friday if SUI dipped 5% vs 7d avg" is what people actually want.'
          />
          <Card
            kicker="03"
            title="Real venue"
            body="Fills happen on DeepBook — Sui's native orderbook. No AMM impermanent loss, no hidden routing fees."
          />
        </div>
      </section>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-fuchsia-200/60">
          <Link href="/" className="flex items-center gap-2">
            <Wordmark className="h-6 text-fuchsia-200/80" />
          </Link>
          <span>Built for Sui Overflow 2026 · DeepBook track</span>
        </div>
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.25em] text-fuchsia-300/80">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-fuchsia-50">{value}</dd>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-fuchsia-400/10 pb-2 last:border-none">
      <span className="text-fuchsia-300/80">{k}</span>
      <span className="font-medium text-fuchsia-50">{v}</span>
    </div>
  );
}

function Card({ kicker, title, body }: { kicker: string; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-fuchsia-500/[.04] p-5">
      <p className="text-[11px] font-mono uppercase tracking-[0.3em] text-fuchsia-300/80">{kicker}</p>
      <h4 className="mt-2 text-lg font-semibold">{title}</h4>
      <p className="mt-2 text-sm text-fuchsia-100/80">{body}</p>
    </div>
  );
}
