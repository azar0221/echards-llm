import { pool } from "../db";
import { StepStatus, ChartType, RequestStatus } from "../types/database";

export type { StepStatus, ChartType, RequestStatus };

export async function createAnalyzeRequest(
  requestText: string,
  requestType: ChartType = null,
): Promise<string> {
  const result = await pool.query(
    "INSERT INTO analyze_requests (request_text, request_type, status) VALUES ($1, $2, $3) RETURNING id",
    [requestText, requestType, "in_progress"],
  );
  return result.rows[0].id;
}

export async function createStep(
  analyzeRequestId: string,
  stepOrder: number,
  stepName: string,
): Promise<string> {
  const result = await pool.query(
    "INSERT INTO analyze_steps (analyze_request_id, step_order, step_name, status) VALUES ($1, $2, $3, $4) RETURNING id",
    [analyzeRequestId, stepOrder, stepName, "pending"],
  );
  return result.rows[0].id;
}

export async function updateStep(
  stepId: string,
  status: StepStatus,
  message?: string,
  durationMs?: number,
): Promise<void> {
  await pool.query(
    "UPDATE analyze_steps SET status = $1, message = $2, duration_ms = $3 WHERE id = $4",
    [status, message || null, durationMs || null, stepId],
  );
}

export async function updateAnalyzeRequest(
  requestId: string,
  status: RequestStatus,
  response?: Record<string, unknown> | null,
  errorMessage?: string,
  durationMs?: number,
  cachedResult?: boolean,
): Promise<void> {
  await pool.query(
    "UPDATE analyze_requests SET status = $1, response = $2, error_message = $3, duration_ms = $4, cached_result = $5 WHERE id = $6",
    [
      status,
      response ? JSON.stringify(response) : null,
      errorMessage || null,
      durationMs || null,
      cachedResult || false,
      requestId,
    ],
  );
}

export async function getCachedResult(requestText: string): Promise<{
  requestId: string;
  response: Record<string, unknown> | null;
  requestType: ChartType;
} | null> {
  try {
    const result = await pool.query(
      "SELECT id, response, request_type FROM analyze_requests WHERE request_text = $1 AND status = $2 ORDER BY created_at DESC LIMIT 1",
      [requestText, "success"],
    );

    if (result.rows.length > 0) {
      const cached = result.rows[0];

      return {
        requestId: cached.id,
        response: cached.response ?? null,
        requestType: cached.request_type,
      };
    }

    return null;
  } catch (error) {
    console.error("Error checking cache:", error);
    return null;
  }
}
