#!/usr/bin/env node
"use strict";

const { spawn } = require("node:child_process");
const {
  version,
  models,
  detectHardware,
  recommendProfile,
  buildLlamaServerArgs,
} = require("../index.js");

function parseFlags(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok.startsWith("--")) {
      const k = tok.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        flags[k] = next;
        i += 1;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(tok);
    }
  }
  return { pos, flags };
}

function resolveModel(token, fallbackId) {
  if (!token) return models[fallbackId];
  const low = token.toLowerCase();
  for (const m of Object.values(models)) {
    if (m.id === low || m.alias === low || m.name.toLowerCase() === low) {
      return m;
    }
  }
  return null;
}

function printRecommend(asJson = false) {
  const hw = detectHardware();
  const rec = recommendProfile(hw);
  const model = models[rec.modelId];
  const args = buildLlamaServerArgs({
    repo: model.repo,
    quant: rec.quant,
    ctxSize: rec.ctxSize,
    ngl: rec.ngl,
    threads: rec.threads,
    alias: model.name,
  });
  const cmd = `llama-server ${args.join(" ")}`;
  if (asJson) {
    console.log(JSON.stringify({ hardware: hw, recommendation: rec, model, command: cmd }, null, 2));
    return;
  }
  console.log(`Ameli CLI v${version} - Hardware Auto-Tuner (Apache-2.0)`);
  console.log(`Detected: ${hw.platform}/${hw.arch} | RAM ${hw.ramGb} GB | GPU ${hw.gpuName}${hw.vramGb ? ` (${hw.vramGb} GB VRAM)` : ""} | Threads ${hw.cpuThreads}`);
  console.log(`Recommended: ${model.name} (${rec.quant}) [${rec.preset}]`);
  console.log(`Why: ${rec.note}`);
  console.log(`HF Repo: ${model.url}`);
  console.log(`\nRun locally with Flash Attention + q8_0 KV + Native MTP:\n  ${cmd}`);
  console.log(`\nInstant no-think mode (lowest latency on laptops):\n  npx ameli run ${model.alias} --fast`);
}

function printModels() {
  console.log(`Ameli Open-Source Model Family (v${version}, Apache-2.0)\n`);
  for (const m of Object.values(models)) {
    console.log(`${m.name} (${m.version}) - ${m.url}`);
    for (const [q, info] of Object.entries(m.quants)) {
      console.log(`  - ${q.padEnd(7)} ${String(info.sizeGb).padStart(5)} GB  ${info.note}`);
    }
  }
}

function printMobileGuide() {
  console.log("Ameli on Smartphones (iOS & Android - PocketPal AI / ChatterUI / llama.cpp Mobile)\n");
  console.log("1. 6 GB RAM phones (iPhone 14/15, mid-range Android):");
  console.log("   - Model:  smolnikov/Ameli-2B-GGUF -> Ameli-2B-IQ4_XS.gguf (1.27 GB)");
  console.log("   - Config: ctx=4096, KV Cache=q8_0, Flash Attention=ON, temp=0.6");
  console.log("\n2. 8-12 GB RAM phones (iPhone 15 Pro / 16 / 17, Snapdragon 8 Gen 3 / Elite):");
  console.log("   - Model:  Ameli-2B-Q4_0.gguf (1.27 GB, ARM i8mm fastest) or Ameli-4B-IQ4_XS.gguf (2.72 GB)");
  console.log("   - Vision: mmproj-Ameli-2B-Q8_0.gguf (365 MB, Vision 5/5)");
  console.log("   - Config: ctx=8192, KV Cache=q8_0, Flash Attention=ON, Native MTP=ON");
  console.log("\n3. Instant replies (< 0.5s): disable Reasoning or pass --reasoning-budget 0.");
}

async function runBench(baseUrl, modelName) {
  const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const prompt = "Составь короткий план из 4 пунктов для проверки ежемесячного отчета по продажам.";
  const t0 = performance.now();
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelName,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.0,
      max_tokens: 192,
    }),
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}: ${await resp.text()}`);
  }
  const data = await resp.json();
  const elapsedMs = Math.round(performance.now() - t0);
  const timings = data.timings || {};
  console.log(
    JSON.stringify(
      {
        model: modelName,
        elapsed_ms: elapsedMs,
        prompt_tok_per_s: timings.prompt_per_second ? Number(timings.prompt_per_second.toFixed(2)) : null,
        decode_tok_per_s: timings.predicted_per_second ? Number(timings.predicted_per_second.toFixed(2)) : null,
        predicted_tokens: timings.predicted_n ?? null,
      },
      null,
      2
    )
  );
}

function runServer(modelArg, flags) {
  const hw = detectHardware();
  const rec = recommendProfile(hw);
  const model = resolveModel(modelArg, rec.modelId);
  if (!model) {
    console.error(`Unknown model "${modelArg}". Use one of: 2b, 4b, 9b, 27b.`);
    process.exit(1);
  }
  const quant = typeof flags.quant === "string" ? flags.quant.toUpperCase() : (model.id === rec.modelId ? rec.quant : model.recommendedQuant);
  const ctxSize = Number(flags.ctx || rec.ctxSize);
  const port = Number(flags.port || 18434);
  const fast = Boolean(flags.fast);
  const args = buildLlamaServerArgs({
    repo: model.repo,
    quant,
    ctxSize,
    ngl: rec.ngl,
    threads: rec.threads,
    port,
    fast,
    alias: model.name,
  });
  if (flags["dry-run"]) {
    console.log(`llama-server ${args.join(" ")}`);
    return;
  }
  console.log(`Launching: llama-server ${args.join(" ")}`);
  const child = spawn("llama-server", args, { stdio: "inherit" });
  child.on("error", (err) => {
    console.error(`Failed to launch llama-server: ${err.message}`);
    console.error("Install llama.cpp (brew install llama.cpp / winget install ggml.llamacpp) and retry.");
    process.exit(1);
  });
  child.on("exit", (code) => process.exit(code ?? 0));
}

function printHelp() {
  console.log(`Ameli CLI v${version} - Local Russian-first Agentic LLM Helper (Apache-2.0)

Usage:
  npx ameli                       Auto-detect hardware & show best model + command
  npx ameli recommend [--json]    Print hardware recommendation (plain or JSON)
  npx ameli run [2b|4b|9b|27b]    Launch llama-server with FA + q8_0 KV + Native MTP
      [--quant IQ4_XS|Q4_0|Q4_K_M|Q8_0] [--ctx 16384] [--port 18434] [--fast] [--dry-run]
  npx ameli mobile                Show iOS & Android smartphone setup (PocketPal / ChatterUI)
  npx ameli models                List all Ameli models & edge/mobile quants
  npx ameli bench [url] [model]   Benchmark tok/s against a running llama-server
`);
}

async function main() {
  const { pos, flags } = parseFlags(process.argv.slice(2));
  const cmd = (pos[0] || "recommend").toLowerCase();
  if (flags.help || flags.h || cmd === "help") {
    printHelp();
    return;
  }
  if (cmd === "recommend" || cmd === "detect") {
    printRecommend(Boolean(flags.json));
    return;
  }
  if (cmd === "models" || cmd === "list") {
    printModels();
    return;
  }
  if (cmd === "mobile" || cmd === "phone") {
    printMobileGuide();
    return;
  }
  if (cmd === "run" || cmd === "serve") {
    runServer(pos[1], flags);
    return;
  }
  if (cmd === "bench") {
    await runBench(pos[1] || "http://127.0.0.1:18434/v1", pos[2] || "Ameli-9B");
    return;
  }
  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
