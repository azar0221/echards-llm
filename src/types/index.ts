export type EChartsOption = {
  title?: { text?: string };
  tooltip?: Record<string, unknown>;
  xAxis?: Record<string, unknown>;
  yAxis?: Record<string, unknown>;
  series?: Array<Record<string, unknown>>;
};

export interface ParsedJSONData {
  title: string;
  x_axis: string[];
  series: number[];
  chart_type: string;
}
