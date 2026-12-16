// The engine's own model: one OpenAI-compatible model (LLM_BASE_URL, LLM_API_KEY, LLM_MODEL) runs every
// step of the analysis when nothing picks another one for a step.
import { stub, tag } from "./setup.ts";
import { analysisStep, SELECTING_SCORE, type AnalysisStep } from "./analysis-steps.ts";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { upsertMaterial } from "@aihot/backend/content/materials";
import { analyzeArticle } from "@aihot/backend/editorial/analyze";
import { CAPABILITIES, type Capability } from "@aihot/backend/editorial/models";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { chatJson } from "@aihot/backend/providers/llm";
import { z } from "zod";

// Nothing chosen per step: every capability falls back to the `default` model (a step the site
// gives a model of its own is sent back to it by its environment variable).
for (const c of Object.values(CAPABILITIES) as Capability[]) {
  if (c.default === "default") delete process.env[c.env];
  else process.env[c.env] = "default";
}

const T = tag();
const SOURCE = `test-default-model-${T}`;
const seen: Array<{ model: string; step: AnalysisStep }> = [];
const provider = await stub((_hit, req) => {
  const step = analysisStep(req.body);
  seen.push({ model: (JSON.parse(req.body) as { model: string }).model, step });
  const content =
    step === "prefilter" ? { label: "PASS", reason: "测试" }
    : step === "score" ? { attentionScore: SELECTING_SCORE }
    : step === "understand" ? { itemType: "product_launch", authorRole: "principal", tags: ["产品更新"], editorialJudgment: "理由", titleZh: "一个模型的标题", summaryZh: "一个模型写的摘要。第二句。" }
    : step === "structure" ? { category: "tools-engines", tags: ["产品更新"], subjects: [], fact: null }
    : "title_zh: 标题\nsummary_zh: 摘要。";
  return { id: `stub-${seen.length}`, choices: [{ message: { content: typeof content === "string" ? content : JSON.stringify(content) } }], usage: { prompt_tokens: 1, completion_tokens: 1 } };
});
Object.assign(process.env, { LLM_BASE_URL: `${provider.url}/v1`, LLM_API_KEY: "test-key", LLM_MODEL: "one-model", MODEL_CALLS_ENABLED: "true" });

before(async () => {
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES (${SOURCE}, 'Test default model', 'rss', 'T1', 'editorial', '2100-01-01')`;
});
after(async () => {
  await provider.close();
  await stopBoss();
  await closeDb();
});

test("one model runs the prefilter, both scores, the writing and the structure", async () => {
  const { articleId } = await upsertMaterial({
    sourceId: SOURCE, url: `https://example.com/${T}`, title: `A product launch ${T}`, bodyText: `A company launched a product with pricing and availability. ${T} `.repeat(6),
    bodyStatus: "ok", via: "fetch", publishedAt: new Date(Date.now() - 60_000),
  } as never);
  const res = await analyzeArticle(articleId);
  assert.equal(res!.output!.selected, true);
  assert.equal(res!.output!.titleZh, "一个模型的标题");
  assert.deepEqual(seen.map((r) => r.step).sort(), ["prefilter", "score", "score", "structure", "understand"]);
  assert.ok(seen.every((r) => r.model === "one-model"), "every request names the configured model");
  const services = await sql<{ service: string }[]>`SELECT DISTINCT service FROM receipts WHERE subject LIKE ${`article:${articleId}%`}`;
  assert.deepEqual(services.map((s) => s.service), ["llm"]);
});

test("switching the default model to Messages sends a new request instead of reusing the OpenAI receipt", async t => {
  const paths: string[] = [];
  const gateway = await stub((_hit, req) => {
    paths.push(req.url);
    return req.url.endsWith("/messages")
      ? { content: [{ type: "text", text: '{"protocol":"anthropic"}' }], stop_reason: "end_turn" }
      : { choices: [{ message: { content: '{"protocol":"openai"}' } }] };
  });
  t.after(() => gateway.close());
  const oldUrl = process.env.LLM_BASE_URL;
  const oldFormat = process.env.LLM_API_FORMAT;
  t.after(() => {
    if (oldUrl === undefined) delete process.env.LLM_BASE_URL;
    else process.env.LLM_BASE_URL = oldUrl;
    if (oldFormat === undefined) delete process.env.LLM_API_FORMAT;
    else process.env.LLM_API_FORMAT = oldFormat;
  });
  process.env.LLM_BASE_URL = `${gateway.url}/v1`;
  const opts = {
    model: "default", purpose: "test-protocol", subject: `test-protocol:${T}`, promptVersion: "v1",
    system: "", user: "Return the protocol name", schema: z.object({ protocol: z.string() }),
  };
  process.env.LLM_API_FORMAT = "openai";
  const openai = await chatJson(opts);
  process.env.LLM_API_FORMAT = "anthropic";
  const anthropic = await chatJson(opts);
  assert.equal(openai.data.protocol, "openai");
  assert.equal(anthropic.data.protocol, "anthropic");
  assert.notEqual(openai.receiptId, anthropic.receiptId);
  assert.deepEqual(paths, ["/v1/chat/completions", "/v1/messages"]);
});
