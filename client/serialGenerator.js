const { TOTAL_DEVICES } = require("./config");

function generateSerialNumbers() {
    const serials = [];
    for (let i = 0; i < TOTAL_DEVICES; i++) {
        serials.push("SN-" + String(i).padStart(3, "0"));
    }
    return serials;
}

function createBatches(arr, size) {
    const batches = [];
    for (let i = 0; i < arr.length; i += size) {
        batches.push(arr.slice(i, i + size));
    }
    return batches;
}

module.exports = { generateSerialNumbers, createBatches };
