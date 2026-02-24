# ECharts LLM - Data Analysis to Visualization

Express TypeScript + PostgreSQL + HuggingFace Transformers

## Features

- Analyze text data using LLM (Phi-3 mini model)
- Generate ECharts configurations from analyzed data
- Automatic result caching for identical requests
- Step-by-step process tracking with database logging
- 2-minute timeout protection for long-running analyses

## Development

### Local Setup

```bash
# Install dependencies
npm install

# Create .env file (see .env.example)
cp .env.example .env

# Run development server with hot reload
npm run dev
```

### Build

```bash
npm run build
npm start
```

## Docker

### Build and Run

```bash
# Build and start containers
docker compose up --build

# View logs
docker compose logs -f app

# Stop containers
docker compose down
```

### What's included

- **app**: Node.js Express server with TypeScript
- **postgres**: PostgreSQL database with automatic migrations

### Requirements

- Docker & Docker Compose
- No local Node.js or PostgreSQL needed

## API Endpoints

### POST /api/analyze

Analyze text data and generate ECharts configuration.

**Request:**

```json
{
  "text": "Січень 120, Лютий 150, Березень 180"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "echartsConfig": { ... },
    "requestId": "uuid",
    "cached": false
  }
}
```

### GET /health

Health check endpoint.

## Testing

See [CURL_SAMPLES.md](CURL_SAMPLES.md) for curl examples to test the API.

## Database

Migrations run automatically on server startup. Current schema includes:

- `analyze_requests` - Main analysis request records
- `analyze_steps` - Detailed step-by-step processing logs

## Project Structure

```
src/
├── services/
│   ├── analyzeService.ts      # Main orchestrator
│   ├── llmService.ts          # LLM model management
│   ├── jsonParserService.ts   # JSON parsing & validation
│   ├── analyzeDatabase.ts     # Database operations
│   ├── echartsConfigBuilder.ts # Chart config generation
│   └── migrationRunner.ts     # Database migrations
├── routes/
│   └── analyze.ts             # API routes
├── types/                     # TypeScript types
└── index.ts                   # Server entry point
```

## Environment Variables

- `PORT` - Server port (default: 3000)
- `DATABASE_URL` - PostgreSQL connection string (Docker: postgres://postgres:postgres@postgres:5432/app)
- `NODE_ENV` - Environment (development/production)
