# Ameli (`v0.6-flagship`)

**Ameli** - линейка мультимодальных агентных моделей с приоритетом русского языка на коммерчески открытой базе `Qwen/Qwen3.5` (`Apache-2.0`), подготовленная для локального запуска (`llama.cpp` / CapyAgent) с поддержкой инструментов, изображений (`mmproj`) и встроенным Native MTP (`mtp.layers.0`, `--spec-type draft-mtp`).

Разработка: Kirill Smolnikov / CapyAgent.

## Репозитории моделей (Hugging Face)

- Хаб линейки: https://huggingface.co/smolnikov/ameli
- `Ameli-2B`: https://huggingface.co/smolnikov/Ameli-2B-GGUF (`Q8_0`, `Agent80 66/80 = 82.5%`, `Vision 5/5`, `Identity 20/20`)
- `Ameli-4B`: https://huggingface.co/smolnikov/Ameli-4B-GGUF (`Q4_K_M`, `Agent80 75/80 = 93.8%`, `Vision 5/5`, `Identity 20/20`)
- `Ameli-9B`: https://huggingface.co/smolnikov/Ameli-9B-GGUF (`Q4_K_M`, `Agent80 75/80 = 93.8%`, `Vision 5/5`, `Identity 20/20`)
- `Ameli-27B`: https://huggingface.co/smolnikov/Ameli-27B-GGUF (`Q4_K_M`, `Agent80 78/80 = 97.5%`, `Vision 5/5`, `Identity 20/20`)
- GitHub: https://github.com/smolnikov-k/ameli

## Использование в Node.js

```js
const ameli = require("ameli");
console.log(ameli.models["ameli-4b"].repo); // "smolnikov/Ameli-4B-GGUF"
```

Связанные модели: [Кивок](https://huggingface.co/smolnikov/kivok-0.3b) и [Мигом](https://huggingface.co/smolnikov/migom-2b).
