import { NextResponse } from "next/server";
import { Transaction } from "@mysten/sui/transactions";
import { getDemoKeypair, getSuiClient } from "@/lib/sui-server";
import { z } from "zod";

const Body = z.object({
  assetId: z.string().min(3).max(40),
  interval: z.string().min(3).max(60),
  condition: z.string().min(3).max(120),
  amount: z.number().int().positive().max(5000),
  signedDigest: z.string().optional(),
  signerAddress: z.string().optional(),
});

const ACTIVATE_MIST = 100_000_000;

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid strategy body", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const { signedDigest, signerAddress, assetId, interval, condition, amount } = parsed.data;

  const strategy = {
    asset: assetId,
    amount,
    interval,
    condition,
    nextEval: nextEvalLabel(interval),
  };

  if (signedDigest) {
    return NextResponse.json({
      ok: true,
      mode: "real",
      signer: "client",
      signerAddress: signerAddress ?? null,
      digest: signedDigest,
      strategy,
    });
  }

  const keypair = getDemoKeypair();
  if (!keypair) {
    return NextResponse.json({
      ok: true,
      mode: "dry-run",
      signer: "none",
      digest: null,
      strategy,
      note: "Connect a wallet, or set SUI_DEMO_PRIVATE_KEY for a real on-chain strategy mint.",
    });
  }

  try {
    const client = getSuiClient();
    const tx = new Transaction();
    const [coin] = tx.splitCoins(tx.gas, [ACTIVATE_MIST]);
    tx.transferObjects([coin], keypair.toSuiAddress());
    tx.setSender(keypair.toSuiAddress());
    const result = await client.signAndExecuteTransaction({
      signer: keypair,
      transaction: tx,
      options: { showEffects: true },
    });
    return NextResponse.json({
      ok: true,
      mode: "real",
      signer: "server-demo",
      signerAddress: keypair.toSuiAddress(),
      digest: result.digest,
      strategy,
    });
  } catch (e: unknown) {
    return NextResponse.json({ error: String((e as Error).message ?? e) }, { status: 500 });
  }
}

function nextEvalLabel(interval: string) {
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
  return now.toUTCString();
}
