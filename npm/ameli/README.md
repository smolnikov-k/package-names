# ameli

CLI and model catalog for **Ameli** - a Russian-first multimodal agentic LLM family (**2B / 4B / 9B / 27B**) with built-in **Native MTP** speculative decoding and **Vision** (`mmproj`) for laptops, PCs, Apple Silicon, and smartphones (`Apache-2.0`).

## Quick Start

```bash
# Auto-detect your RAM / VRAM / Apple Silicon and show the best model & flags
npx ameli

# Launch locally with Flash Attention + q8_0 KV cache + Native MTP
npx ameli run

# Instant low-latency mode (no long <think> chain) for laptops
npx ameli run 4b --fast

# Show iPhone & Android setup (PocketPal AI / ChatterUI)
npx ameli mobile

# Benchmark live tok/s on your machine
npx ameli bench http://127.0.0.1:18434/v1 Ameli-9B
```

## Model Lineup

- **`Ameli-2B` (`v0.7-mobile`)** - `IQ4_XS` (`1.27 GB`), `Q4_0` (`1.27 GB` ARM-fast), `Q4_K_M` (`1.35 GB`), `mmproj-Q8_0` (`365 MB`) -> [smolnikov/Ameli-2B-GGUF](https://huggingface.co/smolnikov/Ameli-2B-GGUF)
- **`Ameli-4B` (`v0.6 + v0.7-edge`)** - `IQ4_XS` (`2.72 GB`, `Agent80 74/80`, `Fast 6/6 in 996 ms`), `Q4_K_M` (`2.88 GB`, `Agent80 75/80`), `mmproj-Q8_0` (`367 MB`) -> [smolnikov/Ameli-4B-GGUF](https://huggingface.co/smolnikov/Ameli-4B-GGUF)
- **`Ameli-9B` (`v0.7-balanced`)** - `Q4_0` (`5.83 GB`, ARM-fast `+19.7%`, 8 GB VRAM, `Agent80 74/80`), `Q4_K_M` (`6.20 GB`, `Agent80 76/80 = 95.0%`), `Q8_0` (`9.79 GB`), `mmproj-Q8_0` (`624 MB`) -> [smolnikov/Ameli-9B-GGUF](https://huggingface.co/smolnikov/Ameli-9B-GGUF)
- **`Ameli-27B` (`v0.6-flagship`)** - `Q4_K_M` (`17.72 GB`, `Agent80 97.5%`), `Q8_0` (`29.05 GB`) -> [smolnikov/Ameli-27B-GGUF](https://huggingface.co/smolnikov/Ameli-27B-GGUF)

## Links

- Site & benchmarks: [smolnikovresearch.ru/models/ameli](https://smolnikovresearch.ru/models/ameli/)
- Hugging Face Hub: [huggingface.co/smolnikov/ameli](https://huggingface.co/smolnikov/ameli)
- GitHub: [github.com/smolnikov-k/ameli](https://github.com/smolnikov-k/ameli)
