"use strict";

const os = require("node:os");
const { execFileSync } = require("node:child_process");

const MODELS = {
  "ameli-2b": {
    id: "ameli-2b",
    alias: "2b",
    name: "Ameli-2B",
    version: "0.7-mobile",
    repo: "smolnikov/Ameli-2B-GGUF",
    url: "https://huggingface.co/smolnikov/Ameli-2B-GGUF",
    recommendedQuant: "IQ4_XS",
    quants: {
      IQ4_XS: { file: "Ameli-2B-IQ4_XS.gguf", sizeGb: 1.27, note: "Smartphones 6 GB RAM / ultra-light CPU" },
      Q4_0: { file: "Ameli-2B-Q4_0.gguf", sizeGb: 1.27, note: "ARM i8mm/dotprod fastest (iPhone/Android/M-series)" },
      Q4_K_M: { file: "Ameli-2B-Q4_K_M.gguf", sizeGb: 1.35, note: "General laptop CPU/GPU" },
      Q8_0: { file: "Ameli-2B-Q8_0.gguf", sizeGb: 2.08, note: "Desktop lossless 2B" },
    },
    recommendedFile: "Ameli-2B-IQ4_XS.gguf",
    mmprojFile: "mmproj-Ameli-2B-Q8_0.gguf",
    mmprojBf16File: "mmproj-Ameli-2B-BF16.gguf",
    mtpDraftDepth: 3,
    license: "Apache-2.0",
  },
  "ameli-4b": {
    id: "ameli-4b",
    alias: "4b",
    name: "Ameli-4B",
    version: "0.7-edge",
    repo: "smolnikov/Ameli-4B-GGUF",
    url: "https://huggingface.co/smolnikov/Ameli-4B-GGUF",
    recommendedQuant: "Q4_K_M",
    quants: {
      IQ4_XS: { file: "Ameli-4B-IQ4_XS.gguf", sizeGb: 2.72, note: "8 GB RAM laptops / flagship phones" },
      Q4_0: { file: "Ameli-4B-Q4_0.gguf", sizeGb: 2.71, note: "ARM-fast (Apple Silicon / Snapdragon)" },
      Q4_K_M: { file: "Ameli-4B-Q4_K_M.gguf", sizeGb: 2.88, note: "Balanced laptop & Mac 8 GB" },
      Q8_0: { file: "Ameli-4B-Q8_0.gguf", sizeGb: 4.61, note: "High-precision 4B" },
    },
    recommendedFile: "Ameli-4B-Q4_K_M.gguf",
    mmprojFile: "mmproj-Ameli-4B-Q8_0.gguf",
    mmprojBf16File: "mmproj-Ameli-4B-BF16.gguf",
    mtpDraftDepth: 3,
    license: "Apache-2.0",
  },
  "ameli-9b": {
    id: "ameli-9b",
    alias: "9b",
    name: "Ameli-9B",
    version: "0.7-balanced",
    repo: "smolnikov/Ameli-9B-GGUF",
    url: "https://huggingface.co/smolnikov/Ameli-9B-GGUF",
    recommendedQuant: "Q4_K_M",
    quants: {
      IQ4_XS: { file: "Ameli-9B-IQ4_XS.gguf", sizeGb: 5.15, note: "Fits 100% in 8 GB VRAM / 8 GB Mac" },
      Q4_K_M: { file: "Ameli-9B-Q4_K_M.gguf", sizeGb: 6.20, note: "Recommended for 16 GB Mac / 12 GB+ GPU (Agent80 95%)" },
      Q8_0: { file: "Ameli-9B-Q8_0.gguf", sizeGb: 9.79, note: "Lossless workstation 24 GB+ VRAM" },
    },
    recommendedFile: "Ameli-9B-Q4_K_M.gguf",
    mmprojFile: "mmproj-Ameli-9B-BF16.gguf",
    mmprojQ8File: "mmproj-Ameli-9B-Q8_0.gguf",
    mtpDraftDepth: 3,
    license: "Apache-2.0",
  },
  "ameli-27b": {
    id: "ameli-27b",
    alias: "27b",
    name: "Ameli-27B",
    version: "0.6-flagship",
    repo: "smolnikov/Ameli-27B-GGUF",
    url: "https://huggingface.co/smolnikov/Ameli-27B-GGUF",
    recommendedQuant: "Q4_K_M",
    quants: {
      Q4_K_M: { file: "Ameli-27B-Q4_K_M.gguf", sizeGb: 17.72, note: "Flagship 24+ GB VRAM / 32 GB Mac (Agent80 97.5%)" },
      Q8_0: { file: "Ameli-27B-Q8_0.gguf", sizeGb: 29.05, note: "Server 48+ GB VRAM" },
    },
    recommendedFile: "Ameli-27B-Q4_K_M.gguf",
    mmprojFile: "mmproj-Ameli-27B-BF16.gguf",
    mtpDraftDepth: 3,
    license: "Apache-2.0",
  },
};

function detectHardware() {
  const platform = os.platform();
  const arch = os.arch();
  const ramGb = Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10;
  const cpuThreads = os.cpus().length || 4;
  const appleSilicon = platform === "darwin" && (arch === "arm64" || arch === "aarch64");
  let vramGb = 0;
  let gpuName = appleSilicon ? "Apple Silicon Metal" : "CPU";

  try {
    const out = execFileSync(
      "nvidia-smi",
      ["--query-gpu=name,memory.total", "--format=csv,noheader,nounits"],
      { encoding: "utf8", timeout: 4000, stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    if (out) {
      const first = out.split(/\r?\n/)[0];
      const parts = first.split(",").map((s) => s.trim());
      gpuName = parts[0] || "NVIDIA GPU";
      vramGb = Math.round((Number(parts[1]) / 1024) * 10) / 10;
    }
  } catch {
    // No NVIDIA GPU detected
  }

  return { platform, arch, ramGb, cpuThreads, appleSilicon, gpuName, vramGb };
}

function buildLlamaServerArgs({ repo, quant, ctxSize, ngl, threads, port = 18434, fast = false, alias = "Ameli" }) {
  const args = [
    "-hf",
    `${repo}:${quant}`,
    "--host",
    "127.0.0.1",
    "--port",
    String(port),
    "--ctx-size",
    String(ctxSize),
    "-fa",
    "on",
    "-ctk",
    "q8_0",
    "-ctv",
    "q8_0",
    "--spec-type",
    "draft-mtp",
    "--spec-draft-n-max",
    "3",
    "-ngl",
    String(ngl),
    "-t",
    String(threads),
    "--jinja",
    "--reasoning-format",
    "deepseek",
    "--alias",
    alias,
  ];
  if (fast) {
    args.push("--reasoning-budget", "0");
  }
  return args;
}

function recommendProfile(hw) {
  const vram = Number(hw.vramGb || 0);
  const ram = Number(hw.ramGb || 0);
  const apple = Boolean(hw.appleSilicon);
  const threads = Math.max(4, Math.min(12, Math.floor((hw.cpuThreads || 8) / 2)));

  if (vram >= 22) {
    return {
      preset: "pc-gpu-24gb",
      modelId: "ameli-9b",
      quant: "Q8_0",
      ctxSize: 131072,
      ngl: 99,
      threads,
      note: "24+ GB VRAM: lossless Ameli-9B Q8_0 (or Ameli-27B Q4_K_M 17.7 GB).",
    };
  }
  if (vram >= 11) {
    return {
      preset: "pc-gpu-12gb",
      modelId: "ameli-9b",
      quant: "Q4_K_M",
      ctxSize: 65536,
      ngl: 99,
      threads,
      note: "12-16 GB VRAM: Ameli-9B v0.7-balanced Q4_K_M fits 100% in GPU with Vision + Native MTP.",
    };
  }
  if (vram >= 7.5) {
    return {
      preset: "pc-gpu-8gb",
      modelId: "ameli-9b",
      quant: "IQ4_XS",
      ctxSize: 16384,
      ngl: 99,
      threads,
      note: "8 GB VRAM: Ameli-9B IQ4_XS (~5.15 GB) + q8_0 KV cache fits 100% in VRAM.",
    };
  }
  if (apple) {
    if (ram >= 15) {
      return {
        preset: "mac-16gb",
        modelId: "ameli-9b",
        quant: "Q4_K_M",
        ctxSize: 32768,
        ngl: 99,
        threads,
        note: "Apple Silicon 16+ GB: Ameli-9B Q4_K_M runs natively on Metal with Native MTP.",
      };
    }
    return {
      preset: "mac-8gb",
      modelId: "ameli-4b",
      quant: "Q4_K_M",
      ctxSize: 16384,
      ngl: 99,
      threads,
      note: "Apple Silicon 8 GB: Ameli-4B Q4_K_M (2.88 GB) leaves room for macOS + browser.",
    };
  }
  if (ram >= 15) {
    return {
      preset: "laptop-16gb-cpu",
      modelId: "ameli-9b",
      quant: "IQ4_XS",
      ctxSize: 16384,
      ngl: 0,
      threads,
      note: "16 GB RAM CPU laptop: Ameli-9B IQ4_XS (or Ameli-4B Q4_K_M for faster tok/s).",
    };
  }
  if (ram >= 7) {
    return {
      preset: "laptop-8gb-cpu",
      modelId: "ameli-4b",
      quant: "IQ4_XS",
      ctxSize: 16384,
      ngl: 0,
      threads,
      note: "8 GB RAM laptop: Ameli-4B IQ4_XS (~2.7 GB) or Ameli-2B IQ4_XS (1.27 GB) for instant replies.",
    };
  }
  return {
    preset: "phone-6gb",
    modelId: "ameli-2b",
    quant: "IQ4_XS",
    ctxSize: 4096,
    ngl: 99,
    threads: 4,
    note: "Constrained 6 GB RAM / Smartphone: Ameli-2B IQ4_XS (1.27 GB) or Q4_0 (ARM-fast).",
  };
}

module.exports = {
  name: "ameli",
  version: "0.2.0",
  release: "v0.7-balanced",
  status: "released",
  license: "Apache-2.0",
  homepage: "https://smolnikovresearch.ru/models/ameli/",
  repository: "https://github.com/smolnikov-k/ameli",
  models: MODELS,
  detectHardware,
  recommendProfile,
  buildLlamaServerArgs,
};
