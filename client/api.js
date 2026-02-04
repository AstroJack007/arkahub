const http = require("http");
const { API_BASE_URL, API_ENDPOINT, MAX_RETRIES, INITIAL_RETRY_DELAY_MS } = require("./config");
const { generateSecurityHeaders } = require("./signer");
const { waitForRateLimit, sleep } = require("./rateLimiter");

async function fetchDeviceBatch(snList) {
    let lastError;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            await waitForRateLimit();
            const result = await makeRequest(snList);
            return result.data;
        } catch (err) {
            lastError = err;
            if (err.statusCode === 429) {
                const delay = INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt - 1);
                await sleep(delay);
            } else {
                throw err;
            }
        }
    }

    throw new Error("Max retries exceeded: " + (lastError?.message || "unknown"));
}

function makeRequest(snList) {
    return new Promise((resolve, reject) => {
        const headers = generateSecurityHeaders(API_ENDPOINT);
        const body = JSON.stringify({ sn_list: snList });

        const url = new URL(API_BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port || 3000,
            path: API_ENDPOINT,
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(body),
                timestamp: headers.timestamp,
                signature: headers.signature,
            },
        };

        const req = http.request(options, (res) => {
            let data = "";
            res.on("data", chunk => data += chunk);
            res.on("end", () => {
                if (res.statusCode === 200) {
                    resolve(JSON.parse(data));
                } else {
                    const err = new Error("HTTP " + res.statusCode);
                    err.statusCode = res.statusCode;
                    reject(err);
                }
            });
        });

        req.on("error", reject);
        req.write(body);
        req.end();
    });
}

module.exports = { fetchDeviceBatch };
