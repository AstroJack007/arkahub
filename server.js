const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());

const TOKEN = "interview_token_123";
let lastReq = 0;

app.use((req, res, next) => {
  const now = Date.now();
  if (now - lastReq < 950) {
    return res.status(429).json({ error: "Too Many Requests. Limit: 1 req/sec." });
  }
  lastReq = now;
  next();
});

app.use((req, res, next) => {
  const sig = req.headers["signature"];
  const ts = req.headers["timestamp"];
  const url = req.originalUrl;

  if (!ts || !sig) {
    return res.status(401).json({ error: "Missing headers: signature or timestamp" });
  }

  const expected = crypto.createHash("md5").update(url + TOKEN + ts).digest("hex");
  if (sig !== expected) {
    return res.status(401).json({ error: "Invalid Signature" });
  }
  next();
});

app.post("/device/real/query", (req, res) => {
  const { sn_list } = req.body;

  if (!sn_list || !Array.isArray(sn_list)) {
    return res.status(400).json({ error: "sn_list array is required" });
  }
  if (sn_list.length > 10) {
    return res.status(400).json({ error: "Batch size limit exceeded (Max 10)" });
  }

  const results = sn_list.map(sn => ({
    sn: sn,
    power: (Math.random() * 5).toFixed(2) + " kW",
    status: Math.random() > 0.1 ? "Online" : "Offline",
    last_updated: new Date().toISOString()
  }));

  console.log(`Processed ${sn_list.length} devices`);
  res.json({ data: results });
});

app.listen(3000, () => {
  console.log("Mock API running on port 3000");
});
