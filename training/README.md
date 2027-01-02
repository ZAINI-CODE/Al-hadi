# Private multilingual routing experiment

[Open the notebook](farmhouse.ipynb) or run `python training/pilot.py` with Python 3.10+ in an empty working directory. Both use the same standard-library data builder. Input files go in `sources`. Private JSONL splits, statistics, hashes, attribution and exact source URLs go in `pilot`. Raw conversations, customer records, model weights and adapters do not belong in Git.

## Observed data checks

| Source | Rows | Preparation |
| --- | ---: | --- |
| Farmhouse scenarios | 1,200 | English, Urdu, Roman Urdu and mixed-language requests, 300 each |
| [Bitext support](https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset) | 90 | Restricted vocabulary, English user turns only, replaced response with a routing label |
| [MultiWOZ 2.2](https://github.com/budzianowski/multiwoz/tree/fe0c8e65cfcd8462bd33c86e35f21addc84ca82b/data/MultiWOZ_2.2) | 84 | Hotel-only state constraints rewritten into English search requests |

The pilot contains 894 training, 240 validation and 240 test examples. Of the 1,374 rows, 600 contain a previous guest request. The output is a single JSON tool call. Both external subsets are training-only. The builder checks source hashes, canonical duplicates, shared prior text, family overlap and template overlap. Related translations stay together. The frozen test file SHA-256 is `cf6d04bcec0f73869a0694617eb7a80c2cca953ceca487c43d1dc010ee17f63e`.

Bitext specifies [CDLA-Sharing 1.0](https://cdla.dev/sharing-1-0/). Credit Bitext and preserve required notices, change descriptions and sharing terms for any redistributed covered data. Credit Paweł Budzianowski and collaborators for [MultiWOZ](https://www.repository.cam.ac.uk/items/74e8d468-9442-424a-bb3b-1bb88dcb8673) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and retain the upstream [repository license](https://github.com/budzianowski/multiwoz/blob/fe0c8e65cfcd8462bd33c86e35f21addc84ca82b/LICENSE) where applicable. This experiment uses constrained slot labels from the 2.2 release and omits its free text. Keep the combined outputs private. Review applicable terms and any residual identifiers before sharing.

## Running privately on Kaggle

1. Import `farmhouse.ipynb` into a private Kaggle notebook. Enable Internet and choose a GPU only if there is free quota. Start from a fresh kernel. The notebook stops without CUDA or with less than 7 GiB free.
2. Run in order. Check the input hashes and split counts. The preferred parent is [Qwen3-4B-Instruct-2507](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507). Below 13.5 GiB free or with `FORCE_LIGHT=True` it uses [Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B). These are feasibility estimates. Use a fresh session for each parent.
3. The benchmark runs the same 240 held-out cases before and after 60 QLoRA steps. Training uses NF4, rank 8 and completion-only loss. The notebook records versions, seed, configuration, validation history, checkpoints, per-language accuracy, refusal misses, malformed calls and a heuristic count of unsupported claims in `artifacts/<base-model>`. Review the predictions manually. The small retrieval fixture is a smoke test. Use `npm test` to test website retrieval and fallback separately.
4. Save the private notebook version with outputs. Keep `adapter`, `tokenizer`, `peft-export.zip` and `gate.json` with the exact parent revision. The export is a PEFT adapter. Load it on its pinned parent at an authenticated, compatible inference host. Never assume a serverless API accepts custom weights.

## Release gate

Only the dataset checks and notebook CPU section were run during implementation. There are no GPU metrics or approved weights. A candidate must improve held-out accuracy with no language regression, malformed replies, suspected confirmations or missed privacy refusals. Inspect real-world robustness, costs, licensing and manual bilingual evaluation before approval. Synthetic examples repeat structures and do not establish production quality. Expand toward 10,000 only if new, independently reviewed scenarios address measured gaps. Reserve a fresh untouched evaluation set for any later iteration.

The website stays on its normal provider until a maintainer verifies a free HTTPS host and reviewed evidence. For an approved release, set `AI_PROVIDER=custom`, `AI_CUSTOM_URL` to the full chat-completions URL, `AI_CUSTOM_TOKEN`, `AI_CUSTOM_MODEL` to the reviewed deployment ID, `AI_CUSTOM_FREE=true` and `AI_EVALUATION` to the reviewed gate JSON in server-only configuration. The report and deployment ID must match. The server rejects missing or failing evidence and limits the response to the same tool schema. It cannot verify a remote host's billing plan or weights. Remove the override to return to the default provider.
