import { Request, Response } from "express";
import { z } from "zod";
import { analyzeToEChartsOptionService } from "../services/analyzeService";

const bodySchema = z.object({
  text: z.string().min(1).max(1024),
});

export const analyzeEChartsController = async (req: Request, res: Response) => {
  const parseResult = bodySchema.safeParse(req.body);

  if (!parseResult.success) {
    return res
      .status(400)
      .json({ error: "Invalid body. Expected { text: string }" });
  }

  try {
    const option = await analyzeToEChartsOptionService(parseResult.data.text);
    return res.json(option);
  } catch (error) {
    console.log("Error in analyzeEChartsController:", error);

    return res.status(500).json({ error: "Failed to generate ECharts option" });
  }
};
