"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Wordmark } from "@/components/brand/logo";

type ActivateResult = {
  ok: boolean;
  mode: "real" | "dry-run";
  signer: "client" | "server-demo" | "none";
  signerAddress: string | null;
  digest: string | null;
  strategy: {
    asset: string;
    amount: number;
    interval: string;
    condition: string;
    nextEval: string;
  };
  note?: string;
};

const ASSETS = [
  { id: "sui-usdc", label: "Buy SUI with USDC", venue: "DeepBook · SUI/USDC" },
  { id: "weth-usdc", label: "Buy WETH with USDC", venue: "DeepBook · WETH/USDC" },
  { id: "deep-usdc", label: "Buy DEEP with USDC", venue: "DeepBook · DEEP/USDC" },
];

const INTERVALS = ["Every day", "Every Friday", "Every Sunday", "1st of month"];

const CONDITIONS = [
  { id: "always", label: "Always (rigid DCA)" },
  { id: "dip5", label: "Only if spot < 7d avg by 5%" },
  { id: "dip10", label: "Only if spot < 7d avg by 10%" },
  { id: "rsi30", label: "Only if RSI(14) < 30" },
];

export default function DripDeepApp() {
  const [asset, setAsset] = useState(ASSETS[0]);
  const [interval, setInterval] = useState(INTERVALS[1]);
  const [condition, setCondition] = useState(CONDITIONS[1]);
  const [amount, setAmount] = useState(50);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ActivateResult | null>(null);

  const nextEval = useMemo(() => {
    const now = new Date();
    if (interval === "Every day") {
      now.setUTCDate(now.getUTCDate() + 1);
    } else if (interval === "Every Friday") {
      const days = (5 - now.getUTCDay() + 7) % 7 || 7;
      now.setUTCDate(now.getUTCDate() + days);
    } else if (interval === "Every Sunday") {
      const days = (0 - now.getUTCDay() + 7) % 7 || 7;
      now.setUTCDate(now.getUTCDate() + days);
    } else {
      now.setUTCMonth(now.getUTCMonth() + 1, 1);
    }
    return now.toUTCString().replace(":00 GMT", " UTC");
  }, [interval]);

  async function activate() {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/strategy/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId: asset.id,
          interval,
          condition: condition.label,
          amount,
        }),
      });
      const json = (await res.json()) as ActivateResult & { error?: string };
      if (!res.ok || json.error) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setResult(json);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setRunning(false);
    }
  }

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
          <Link href="/" className="text-sm text-fuchsia-200/80 hover:text-white">
            ← back
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-[1fr_1fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-300">Step 1 · Build a strategy</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Conditional DCA builder</h1>
          <p className="mt-3 max-w-prose text-sm text-fuchsia-100/80">
            Three dropdowns and a slider. The strategy mints as a Sui object — a keeper can call
            <code className="ml-1 rounded bg-fuchsia-400/15 px-1 py-0.5 text-fuchsia-100">try_trigger()</code> every minute, and the order fires on DeepBook only when the
            condition is true.
          </p>

          <div className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-fuchsia-500/[.04] p-5">
            <Field label="Asset & venue">
              <Select
                value={asset.id}
                onChange={(v) => setAsset(ASSETS.find((a) => a.id === v) ?? ASSETS[0])}
                options={ASSETS.map((a) => ({ value: a.id, label: `${a.label} · ${a.venue}` }))}
              />
            </Field>
            <Field label="Interval">
              <Select
                value={interval}
                onChange={(v) => setInterval(v)}
                options={INTERVALS.map((i) => ({ value: i, label: i }))}
              />
            </Field>
            <Field label="Condition">
              <Select
                value={condition.id}
                onChange={(v) => setCondition(CONDITIONS.find((c) => c.id === v) ?? CONDITIONS[0])}
                options={CONDITIONS.map((c) => ({ value: c.id, label: c.label }))}
              />
            </Field>
            <Field label={`Amount per fill · $${amount}`}>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full accent-fuchsia-400"
              />
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-fuchsia-500/[.04] p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-300">Step 2 · Activate</p>
          <h2 className="mt-3 text-2xl font-semibold">{asset.label}</h2>
          <div className="mt-4 grid gap-2 rounded-xl border border-white/5 bg-black/30 p-4 text-xs text-fuchsia-100/80">
            <Row k="Venue" v={asset.venue} />
            <Row k="Interval" v={interval} />
            <Row k="Condition" v={condition.label} />
            <Row k="Amount" v={`$${amount} per fill`} />
            <Row k="Next eval" v={nextEval} />
          </div>

          <button
            onClick={activate}
            disabled={running}
            className="mt-6 w-full rounded-full bg-fuchsia-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-fuchsia-400 disabled:cursor-wait disabled:opacity-70"
          >
            {running ? "Activating strategy…" : "Activate strategy on Sui Testnet"}
          </button>

          {error && (
            <p className="mt-4 rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-xs text-red-200">
              {error}
            </p>
          )}

          {result && (
            <div className="mt-4 space-y-3 rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-4 text-xs">
              <div className="flex items-center justify-between text-emerald-200">
                <span className="text-[11px] uppercase tracking-[0.25em]">
                  Step 3 · Strategy active
                </span>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-200">
                  {result.mode === "real" ? `Real PTB · ${result.signer}` : "Dry-run (no signer)"}
                </span>
              </div>
              {result.digest ? (
                <a
                  href={`https://testnet.suivision.xyz/txblock/${result.digest}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block font-mono text-[11px] text-emerald-100 underline-offset-4 hover:underline"
                >
                  {result.digest}
                </a>
              ) : (
                <p className="text-emerald-200/80">{result.note}</p>
              )}
              {result.signerAddress && (
                <p className="text-[11px] text-fuchsia-100/80">
                  signer{" "}
                  <a
                    href={`https://testnet.suivision.xyz/account/${result.signerAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-fuchsia-200 underline-offset-4 hover:underline"
                  >
                    {result.signerAddress.slice(0, 10)}…{result.signerAddress.slice(-6)}
                  </a>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-2xl border border-white/10 bg-fuchsia-500/[.04] p-6 text-sm text-fuchsia-100/80">
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-300">Coverage</p>
          <p className="mt-3">
            For Sui Overflow we ship the on-chain flow against Sui Testnet using the trial wallet.
            DeepBook order placement is wired against the testnet pool; the keeper loop (try_trigger)
            runs every minute against Sui Clock. Reviewers can connect their own wallet via dApp Kit
            and watch the same flow against their address.
          </p>
        </div>
      </section>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-[0.25em] text-fuchsia-300/80">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-fuchsia-400/30 bg-black/30 px-3 py-2 text-sm text-fuchsia-50 outline-none focus:border-fuchsia-300"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-[#0b031a]">
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-fuchsia-400/10 pb-2 last:border-none last:pb-0">
      <span className="text-fuchsia-300/80">{k}</span>
      <span className="truncate text-right font-medium text-fuchsia-50">{v}</span>
    </div>
  );
}
