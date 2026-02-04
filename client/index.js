const { BATCH_SIZE } = require("./config");
const { generateSerialNumbers, createBatches } = require("./serialGenerator");
const { fetchDeviceBatch } = require("./api");

async function main() {
    console.log("EnergyGrid Data Aggregator - Starting...\n");

    const startTime = Date.now();

    const serialNumbers = generateSerialNumbers();
    console.log(`Generated ${serialNumbers.length} serial numbers`);

    const batches = createBatches(serialNumbers, BATCH_SIZE);
    console.log(`Split into ${batches.length} batches of ${BATCH_SIZE} devices\n`);

    console.log("Fetching device data...");
    const allResults = [];
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        process.stdout.write(`\rProcessing batch ${i + 1}/${batches.length}`);

        try {
            const results = await fetchDeviceBatch(batch);
            allResults.push(...results);
            successCount += results.length;
        } catch (error) {
            console.error(`\nBatch ${i + 1} failed: ${error.message}`);
            errorCount += batch.length;
        }
    }
    console.log("\n");

    const report = aggregateResults(allResults);
    const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("Results:");
    console.log(`  Devices fetched: ${successCount}/${serialNumbers.length}`);
    console.log(`  Total power: ${report.totalPower}`);
    console.log(`  Online: ${report.onlineCount}, Offline: ${report.offlineCount}`);
    console.log(`  Time taken: ${elapsedTime}s\n`);

    return { summary: report, devices: allResults };
}

function aggregateResults(results) {
    let totalPower = 0;
    let onlineCount = 0;
    let offlineCount = 0;

    for (const device of results) {
        totalPower += parseFloat(device.power) || 0;
        if (device.status === "Online") {
            onlineCount++;
        } else {
            offlineCount++;
        }
    }

    return {
        totalPower: totalPower.toFixed(2) + " kW",
        avgPower: (results.length > 0 ? totalPower / results.length : 0).toFixed(2) + " kW",
        onlineCount,
        offlineCount,
    };
}

main()
    .then(() => {
        console.log("Done!");
    })
    .catch((err) => {
        console.error("Error:", err.message);
        process.exit(1);
    });
