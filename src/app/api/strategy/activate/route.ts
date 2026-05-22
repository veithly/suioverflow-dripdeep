import { NextResponse } from "next/server";
import { Transaction } from "@mysten/sui/transactions";
import {
  CLOCK_OBJECT_ID,
  firstCreatedObjectId,
  getDemoKeypair,
  getMovePackageId,
  getSuiClient,
  stringToBytes,
} from "@/lib/sui-server";
import { z } from "zod";

const Body = z.object({
  assetId: z.string().min(3).max(40),
  interval: z.string().min(3).max(60),
  condition: z.string().min(3).max(120),
  amount: z.number().int().positive().max(5000),
  signedDigest: z.string().optional(),
  signerAddress: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid strategy body", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const { signedDigest, signerAddress, assetId, interval, condition, amount } = parsed.data;
  const packageId = getMovePackageId();
  const strategy = {
    asset: assetId,
    amount,
    interval,
    condition,
    nextEval: nextEvalLabel(interval),
  };

  if (!packageId) {
    return NextResponse.json({ error: "NEXT_PUBLIC_MOVE_PACKAGE_ID is not configured" }, { status: 503 });
  }

  if (signedDigest) {
    return NextResponse.json({
      ok: true,
      mode: "real",
      chainMode: "move-call",
      signer: "client",
      signerAddress: signerAddress ?? null,
      packageId,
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
      packageId,
      digest: null,
      strategy,
      note: "Connect a wallet, or set SUI_DEMO_PRIVATE_KEY for a real on-chain strategy mint.",
    });
  }

  try {
    const client = getSuiClient();
    const tx = new Transaction();
    tx.moveCall({
      target: `${packageId}::strategy::activate`,
      arguments: [
        tx.pure.vector("u8", stringToBytes(assetId)),
        tx.pure.vector("u8", stringToBytes(interval)),
        tx.pure.vector("u8", stringToBytes(condition)),
        tx.pure.u64(amount),
        tx.object(CLOCK_OBJECT_ID),
      ],
    });
    tx.setSender(keypair.toSuiAddress());
    const result = await client.signAndExecuteTransaction({
      signer: keypair,
      transaction: tx,
      options: { showEffects: true, showObjectChanges: true, showEvents: true },
    });
    return NextResponse.json({
      ok: true,
      mode: "real",
      chainMode: "move-call",
      signer: "server-demo",
      signerAddress: keypair.toSuiAddress(),
      packageId,
      objectId: firstCreatedObjectId(result, "::strategy::Strategy"),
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
