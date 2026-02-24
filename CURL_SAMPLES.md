# ECharts LLM - API Testing Guide

## Analyze Endpoint - curl Samples

Base URL: `http://localhost:3000`

### Sample 1: Monthly Sales Data (Multiline Format)

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Продажі за місяцями:\nСічень: 120\nЛютий: 150\nБерезень: 180"
  }'
```

**Expected Output:**

- Chart Type: bar
- X-axis: [Січень, Лютий, Березень]
- Series: [120, 150, 180]

---

### Sample 2: Monthly Sales Data (Comma-Separated Format)

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Січень 120, Лютий 150, Березень 180"
  }'
```

**Expected Output:**

- Chart Type: bar
- X-axis: [Січень, Лютий, Березень]
- Series: [120, 150, 180]

---

### Sample 3: Weekly Temperature Data

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Температура протягом тижня: Понеділок 15°C, Вівторок 18°C, Середа 20°C, Четвер 22°C, П'\''ятниця 19°C"
  }'
```

**Expected Output:**

- Chart Type: line
- X-axis: [Понеділок, Вівторок, Середа, Четвер, П'ятниця]
- Series: [15, 18, 20, 22, 19]

---

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    "echartsConfig": {
      "title": { "text": "Data" },
      "tooltip": {},
      "xAxis": {
        "type": "category",
        "data": ["Jan", "Feb", "Mar"]
      },
      "yAxis": { "type": "value" },
      "series": [
        {
          "type": "bar",
          "data": [120, 150, 180]
        }
      ]
    },
    "requestId": "uuid-here",
    "cached": false
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "requestId": "uuid-here"
}
```

---

## Notes

- The first request for a particular text will process through the LLM model
- Subsequent identical requests will be cached and return instantly
- Response includes `requestId` for tracking in the database
- Response includes `cached: true` if the result was from cache
- Processing timeout is set to 2 minutes

---

## Testing with jq (Pretty Print)

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Січень 120, Лютий 150, Березень 180"}' | jq .
```
