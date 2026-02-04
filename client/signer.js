const crypto = require("crypto");
const { AUTH_TOKEN } = require("./config");

function generateSecurityHeaders(url) {
    const timestamp = Date.now().toString();
    const data = url + AUTH_TOKEN + timestamp;
    const signature = crypto.createHash("md5").update(data).digest("hex");
    return { timestamp, signature };
}

module.exports = { generateSecurityHeaders };
