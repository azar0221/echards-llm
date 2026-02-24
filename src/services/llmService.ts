import { pipeline, TextGenerationPipeline } from "@huggingface/transformers";

let generatorPromise: TextGenerationPipeline | null = null;

const defaultModelId = "Xenova/Phi-3-mini-4k-instruct";

async function getGenerator() {
  if (!generatorPromise) {
    const result = await pipeline("text-generation", defaultModelId, {
      dtype: "q4",
      device: "cpu",
    });
    generatorPromise = result;
  }

  return generatorPromise;
}

export async function initializeGenerator() {
  console.log("Initializing LLM model...");
  await getGenerator();
  console.log("LLM model loaded successfully");
}

export async function generateFromPrompt(
  prompt: string,
  timeoutMs: number = 2 * 60 * 1000,
): Promise<string> {
  const generator = await getGenerator();

  // Timeout promise that rejects after specified time
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error("Process exceeded 2 minutes timeout")),
      timeoutMs,
    ),
  );

  const output = await Promise.race([
    generator(prompt, {
      max_new_tokens: 200,
      temperature: 0,
      top_p: 1,
    }),
    timeoutPromise,
  ]);

  const outputText =
    Array.isArray(output) && output[0]?.generated_text
      ? output[0].generated_text
      : String(output);

  return outputText;
}
