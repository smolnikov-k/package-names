"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const pkg = require("../index.js");

const BIN = path.join(__dirname, "..", "bin", "ameli.js");

test("recommendProfile selects optimal model & quant across hardware tiers", () => {
  assert.equal(pkg.recommendProfile({ ramGb: 6, vramGb: 0, appleSilicon: false, cpuThreads: 8 }).modelId, "ameli-2b");
  assert.equal(pkg.recommendProfile({ ramGb: 8, vramGb: 0, appleSilicon: true, cpuThreads: 8 }).modelId, "ameli-4b");
  assert.equal(pkg.recommendProfile({ ramGb: 16, vramGb: 0, appleSilicon: true, cpuThreads: 10 }).modelId, "ameli-9b");
  assert.equal(pkg.recommendProfile({ ramGb: 16, vramGb: 8, appleSilicon: false, cpuThreads: 12 }).quant, "IQ4_XS");
  assert.equal(pkg.recommendProfile({ ramGb: 32, vramGb: 12, appleSilicon: false, cpuThreads: 16 }).quant, "Q4_K_M");
  assert.equal(pkg.recommendProfile({ ramGb: 64, vramGb: 24, appleSilicon: false, cpuThreads: 16 }).quant, "Q8_0");
});

test("CLI recommend --json and run --dry-run emit FA + q8_0 KV + Native MTP flags", () => {
  const recOut = execFileSync(process.execPath, [BIN, "recommend", "--json"], { encoding: "utf8" });
  const parsed = JSON.parse(recOut);
  assert.ok(parsed.command.includes("-fa on"));
  assert.ok(parsed.command.includes("-ctk q8_0 -ctv q8_0"));
  assert.ok(parsed.command.includes("--spec-type draft-mtp"));

  const fastCmd = execFileSync(process.execPath, [BIN, "run", "2b", "--quant", "IQ4_XS", "--fast", "--dry-run"], {
    encoding: "utf8",
  });
  assert.ok(fastCmd.includes("smolnikov/Ameli-2B-GGUF:IQ4_XS"));
  assert.ok(fastCmd.includes("--reasoning-budget 0"));
});

test("zero Qwen or Alibaba branding leaks in package files", () => {
  const fs = require("node:fs");
  for (const rel of ["index.js", "bin/ameli.js", "package.json", "README.md"]) {
    const txt = fs.readFileSync(path.join(__dirname, "..", rel), "utf8").toLowerCase();
    assert.ok(!txt.includes("qwen"), `Qwen leak in ${rel}`);
    assert.ok(!txt.includes("alibaba"), `Alibaba leak in ${rel}`);
  }
});
