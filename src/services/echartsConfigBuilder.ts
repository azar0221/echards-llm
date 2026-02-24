import { EChartsOption } from "../types";

export function buildEChartsConfig(
  title: string,
  x_axis: string[],
  series: number[],
  chart_type: string,
): EChartsOption {
  return {
    title: { text: title },
    tooltip: {},
    xAxis: {
      type: "category",
      data: x_axis || [],
    },
    yAxis: { type: "value" },
    series: [
      {
        type: chart_type,
        data: series || [],
      },
    ],
  };
}
