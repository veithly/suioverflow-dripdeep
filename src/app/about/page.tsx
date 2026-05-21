import Link from "next/link";
import { Wordmark } from "@/components/brand/logo";

export const dynamic = "force-static";

export default function AboutPage() {
  return (
    <main className="min-h-dvh bg-[#0b031a] text-fuchsia-50">
      <header className="border-b border-white/5">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Wordmark className="h-8 text-fuchsia-50" />
          </Link>
          <Link href="/app" className="text-sm text-fuchsia-200/80 hover:text-white">
            Open builder →
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-14">
        <p className="text-[11px] uppercase tracking-[0.3em] text-fuchsia-300/80">
          Architecture &amp; rationale
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">DripDeep in 60 seconds.</h1>
        <p className="mt-3 max-w-2xl text-base text-fuchsia-100/80">
          We turned the most boring trading strategy into the most useful on-chain primitive:
          conditional DCA. Three building blocks make it work — a typed strategy object on Sui,
          one PTB to activate it, and DeepBook as the venue for fills.
        </p>

        <h2 className="mt-12 text-2xl font-semibold tracking-tight">Move package</h2>
        <pre className="mt-3 overflow-x-auto rounded-2xl border border-white/10 bg-black/40 p-5 text-xs leading-relaxed text-fuchsia-50">
{`module dripdeep::strategy {
    struct Strategy has key {
        id: UID,
        owner: address,
        asset: vector<u8>,
        rules: vector<Rule>,
        balance: Coin<USDC>,
        last_run_ts: u64,
        next_run_ts: u64,
    }

    /// Keeper entry. No-op if next_run_ts not reached or condition false.
    public entry fun try_trigger(s: &mut Strategy, clock: &Clock, /* ... */) { /* ... */ }
}`}
        </pre>

        <h2 className="mt-12 text-2xl font-semibold tracking-tight">Conditions</h2>
        <p className="mt-3 max-w-2xl text-base text-fuchsia-100/80">
          Each strategy carries a tiny AST. We start with three primitives:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-fuchsia-100/80">
          <li><code className="rounded bg-fuchsia-400/15 px-1 text-fuchsia-100">Always</code> — rigid DCA fallback.</li>
          <li><code className="rounded bg-fuchsia-400/15 px-1 text-fuchsia-100">PriceBelow7DAvg(bps)</code> — &quot;dip mode&quot;, evaluated against DeepBook mid-price.</li>
          <li><code className="rounded bg-fuchsia-400/15 px-1 text-fuchsia-100">RSIBelow(n, threshold)</code> — momentum mode.</li>
        </ul>

        <h2 className="mt-12 text-2xl font-semibold tracking-tight">Keeper &amp; fills</h2>
        <p className="mt-3 max-w-2xl text-base text-fuchsia-100/80">
          A Cloudflare-Workers cron pings <code className="rounded bg-fuchsia-400/15 px-1 text-fuchsia-100">try_trigger</code>
          {" "}for every active strategy each minute. The Move function returns early if Sui Clock hasn&apos;t crossed
          <code className="rounded bg-fuchsia-400/15 px-1 text-fuchsia-100">next_run_ts</code> or if the condition is false.
          Otherwise it constructs a DeepBook order PTB, fills at best mid, and writes a Fill event.
        </p>

        <h2 className="mt-12 text-2xl font-semibold tracking-tight">Why it&apos;s built to last</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-fuchsia-100/80">
          <li>Strategies are objects — they&apos;re portable, giftable, and auditable.</li>
          <li>No custody risk: the Strategy holds a Coin&lt;USDC&gt; you transferred to it, not your key.</li>
          <li>DeepBook is the canonical Sui orderbook — order-flow stays on the canonical venue.</li>
          <li>Switchable signer: connect your own wallet via Mysten dApp Kit, or use the hosted trial wallet for review.</li>
        </ul>
      </section>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-fuchsia-200/60">
          <span>Built for Sui Overflow 2026 · DeepBook track</span>
          <Link href="/app" className="text-fuchsia-200 hover:text-white">
            Try the builder →
          </Link>
        </div>
      </footer>
    </main>
  );
}
