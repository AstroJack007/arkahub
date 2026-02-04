# EnergyGrid Data Aggregator - Client

A Node.js client to fetch real-time telemetry from 500 solar inverters via the EnergyGrid API.

## Prerequisites

- Node.js (v14 or higher)
- Mock API server running on `http://localhost:3000`

## Setup and Run

1. **Start the Mock API server** (in a separate terminal):
   ```bash
   cd mock-api
   npm install
   npm start
   ```

2. **Run the client**:
   ```bash
   cd client
   node index.js
   ```

## Approach

### Rate Limiting
- **Queue-based throttling**: Each request waits for a minimum 1050ms gap (1000ms + 50ms buffer)
- Prevents 429 errors by respecting the API's 1 req/sec limit

### Batching
- 500 devices split into 50 batches of 10 each
- Maximizes throughput within batch size constraints

### Security
- MD5 signature: `MD5(URL + Token + Timestamp)`
- Fresh timestamp generated per request

### Error Handling
- Exponential backoff on 429 errors (1s, 2s, 4s)
- Maximum 3 retry attempts per batch
- Graceful failure reporting

## Module Structure

```
client/
├── index.js          # Main entry point and orchestration
├── api.js            # HTTP client with retry logic
├── config.js         # Configuration constants
├── rateLimiter.js    # Rate limiting utilities
├── serialGenerator.js # SN generation and batching
├── signer.js         # MD5 signature generation
└── README.md         # This file
```

## Expected Output

```
╔════════════════════════════════════════════════════════════╗
║          EnergyGrid Data Aggregator - Client               ║
╚════════════════════════════════════════════════════════════╝

[1/4] Generating serial numbers...
      Generated 500 serial numbers (SN-000 to SN-499)

[2/4] Creating batches...
      Created 50 batches of 10 devices each

[3/4] Fetching device data (~50 seconds)...
      Batch 50/50 (100.0%) - Devices: SN-490 to SN-499

[4/4] Aggregating results...

╔════════════════════════════════════════════════════════════╗
║                    AGGREGATED REPORT                       ║
╠════════════════════════════════════════════════════════════╣
║  Total Devices Requested:  500                             ║
║  Successfully Fetched:     500                             ║
║  Total Power Output:       ~1250.00 kW                     ║
║  Online Devices:           ~450                            ║
║  Offline Devices:          ~50                             ║
╚════════════════════════════════════════════════════════════╝

✅ Data aggregation complete!
```

## Assumptions

1. Network latency is minimal (localhost)
2. Mock server is running before client starts
3. No concurrent client instances (rate limit is global)
