import { generateFromPrompt } from "./llmService";
import { normalize, parseAndValidateJSON } from "./jsonParserService";
import {
  createAnalyzeRequest,
  createStep,
  updateStep,
  updateAnalyzeRequest,
  getCachedResult,
} from "./analyzeDatabase";
import { buildEChartsConfig } from "./echartsConfigBuilder";
import { EChartsOption } from "../types";

export const analyzeToEChartsOptionService = async (
  input: string,
): Promise<
  | {
      success: boolean;
      echartsConfig: EChartsOption;
      requestId: string;
      cached?: boolean;
    }
  | {
      success: boolean;
      error: string;
      details: string;
      requestId?: string;
    }
  | undefined
> => {
  const startTime = Date.now();
  let requestId: string | null = null;
  let stepCount = 0;

  try {
    // Check for cached result
    const cached = await getCachedResult(input);
    if (cached && cached.response) {
      // Create a new request record marked as cached
      const newRequestId = await createAnalyzeRequest(input);
      const durationMs = Date.now() - startTime;

      // Mark this request as using cached result
      await updateAnalyzeRequest(
        newRequestId,
        "success",
        cached.response,
        undefined,
        durationMs,
        true,
      );

      return {
        success: true,
        echartsConfig: cached.response as EChartsOption,
        requestId: newRequestId,
        cached: true,
      };
    }

    // Create analyze request record
    requestId = await createAnalyzeRequest(input);
    console.log("> Created analyze request:", requestId);

    const prompt = `
  Ти є експертом з аналізу даних та візуалізації.

  Поверни ТІЛЬКИ валідний JSON.
  Без markdown.
  Без пояснень.
  Без тексту поза JSON.
  Не АГРЕГУЙ дані, не створюй категорії, не вигадуй назви. Просто витягни дані у найпростіший формат.
  На основі тексту вибери тип графіку (line, pie, bar, funnel, bar-grouped) та заповни відповідне поле chart_type.

  "bar": "стовпчасті діаграми (продажі за місяцями, продуктивність)",
  "line": "лінійні діаграми (температура, витрати за кварталами)",
  "pie": "кругові діаграми (розподіл бюджету, доходи по категоріях)",
  "bar-grouped": "згруповані стовпчасті (продажі по регіонах з розбивкою)",
  "funnel": "воронкоподібні (воронка конверсії, етапи продажу)"

  JSON schema:
  {
    "title": string,
    "x_axis": string[],
    "series": number[],
    "chart_type": string
  }

  Text:
  ${normalize(input)}

  JSON:
    `;

    stepCount++;
    const generationStepId = await createStep(
      requestId,
      stepCount,
      "llm_generation",
    );
    const generationStepStart = Date.now();

    const outputText = await generateFromPrompt(prompt);

    await updateStep(
      generationStepId,
      "success",
      "LLM generation completed",
      Date.now() - generationStepStart,
    );

    stepCount++;
    const extractionStepId = await createStep(
      requestId,
      stepCount,
      "json_extraction",
    );
    const extractionStepStart = Date.now();

    const parsedData = parseAndValidateJSON(outputText);

    await updateStep(
      extractionStepId,
      "success",
      "JSON extracted successfully",
      Date.now() - extractionStepStart,
    );

    stepCount++;
    const validationStepId = await createStep(
      requestId,
      stepCount,
      "json_validation",
    );
    const validationStepStart = Date.now();

    await updateStep(
      validationStepId,
      "success",
      "JSON validation passed",
      Date.now() - validationStepStart,
    );

    const echartsConfig = buildEChartsConfig(
      parsedData.title,
      parsedData.x_axis,
      parsedData.series,
      parsedData.chart_type,
    );

    const durationMs = Date.now() - startTime;
    await updateAnalyzeRequest(
      requestId,
      "success",
      echartsConfig,
      undefined,
      durationMs,
    );

    return {
      success: true,
      echartsConfig,
      requestId,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const durationMs = Date.now() - startTime;

    if (requestId) {
      const details = errorMessage.includes("timeout")
        ? "Analysis took more than 2 minutes to complete"
        : `Error: ${errorMessage}`;

      await updateAnalyzeRequest(requestId, "error", null, details, durationMs);
    }

    if (errorMessage.includes("timeout")) {
      return {
        success: false,
        error: "Process timeout",
        details: "Analysis took more than 2 minutes to complete",
        requestId: requestId || undefined,
      };
    }

    return {
      success: false,
      error: "Failed to parse LLM output as JSON",
      details: `Error: ${errorMessage}`,
      requestId: requestId || undefined,
    };
  }
};
