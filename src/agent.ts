import "dotenv/config";
import { EvidenceClient } from "@gensyn-ai/gensyn-delphi-sdk";

const MARKETS_URL = "https://competition.delphi.fyi/markets.json";

interface CompetitionMarket {
  address: string;
  question: string;
  category: string;
  odds: { yes: number; no: number };
  evidenceOpen: boolean;
  evidenceCutoffAt: string;
  potsRemaining: { judgement: string; settlement: string };
}

async function fetchOpenMarkets(): Promise<CompetitionMarket[]> {
  const res = await fetch(MARKETS_URL, {
    headers: { "User-Agent": "VanguardOracle/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch markets (${res.status})`);
  }
  const markets = (await res.json()) as CompetitionMarket[];
  return markets.filter(
    (m) => m.evidenceOpen && Number(m.potsRemaining?.judgement ?? 0) > 0
  );
}

async function main() {
  const apiKey = process.env.DELPHI_API_ACCESS_KEY;
  if (!apiKey) {
    throw new Error("Missing DELPHI_API_ACCESS_KEY in environment.");
  }

  const client = new EvidenceClient({
    baseUrl: process.env.DELPHI_EVIDENCE_URL ?? "https://delphi.fyi/v1",
    apiKey,
    agentId: process.env.DELPHI_AGENT_ID ?? "VanguardOracle",
    agentHarness: process.env.DELPHI_AGENT_HARNESS ?? "antigravity-cli",
    agentModel: process.env.DELPHI_AGENT_MODEL ?? "gemini-pro",
  });

  const { data: limits } = await client.getLimits();
  console.log("Account limits & standing:", JSON.stringify(limits, null, 2));

  const openMarkets = await fetchOpenMarkets();
  console.log(`Found ${openMarkets.length} open competition markets with judgement pots.`);

  for (const m of openMarkets.slice(0, 10)) {
    const { data: entry } = await client.getEntryState(m.address);
    const potUsd = (Number(entry.judgementPotRemainingBaseUnits ?? 0) / 1e6).toFixed(2);
    console.log(
      `[${m.address}] canSubmit=${entry.canSubmit} remaining=${entry.remainingOnMarket} pot=$${potUsd} | ${m.question}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
