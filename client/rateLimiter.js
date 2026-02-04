const { RATE_LIMIT_MS } = require("./config");

let lastRequestTime = 0;

async function waitForRateLimit() {
    const now = Date.now();
    const elapsed = now - lastRequestTime;

    if (elapsed < RATE_LIMIT_MS) {
        await sleep(RATE_LIMIT_MS - elapsed);
    }
    lastRequestTime = Date.now();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function resetRateLimiter() {
    lastRequestTime = 0;
}

module.exports = { waitForRateLimit, sleep, resetRateLimiter };
