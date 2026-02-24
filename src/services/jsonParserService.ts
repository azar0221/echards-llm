import { ParsedJSONData } from "../types";

export function normalize(input: string) {
  return input.replace(/,/g, "\n").replace(/ +/g, " ").trim();
}

function extractJSON(text: string) {
  const first = text.indexOf("{");
  const last = text.indexOf("}");

  if (first === -1 || last === -1) {
    throw new Error("JSON not found");
  }

  return text.slice(first, last + 1);
}

export function parseAndValidateJSON(outputText: string): ParsedJSONData {
  const llmExtractedJSON = JSON.parse(
    extractJSON(outputText.split("JSON:")[1]),
  );

  const title = llmExtractedJSON.title || "Data";
  const x_axis = Array.isArray(llmExtractedJSON.x_axis)
    ? llmExtractedJSON.x_axis
    : [];
  const series = Array.isArray(llmExtractedJSON.series)
    ? llmExtractedJSON.series
    : [];

  if (x_axis.length === 0 || series.length === 0) {
    throw new Error("Extracted JSON is missing required fields");
  }

  return {
    title,
    x_axis,
    series,
    chart_type: llmExtractedJSON.chart_type || "line",
  };
}
