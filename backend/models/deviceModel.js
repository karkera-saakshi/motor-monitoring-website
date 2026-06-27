const { MongoClient } = require("mongodb");
const QRCode = require("qrcode");
let url = process.env.MONGODB_URI;

let handleAddDevice = (obj, res) => {
    if (!obj.deviceId || !obj.name) {
        res.status(400).send("deviceId and name are required");
        return;
    }

    let client = new MongoClient(url);
    client.connect();
    let db = client.db("commitly"); // or your motor health DB name
    let coll = db.collection("devices");

    coll.findOne({ deviceId: obj.deviceId })
    .then((device) => {
        if (device) {
            return res.status(400).send("Device ID already exists");
        }

        let newDevice = {
            deviceId: obj.deviceId,
            name: obj.name,
            location: obj.location || "",
            createdAt: new Date()
        };

        return coll.insertOne(newDevice)
            .then((result) => res.send(result));
    })
    .catch((err) => {
        console.log(err);
        res.status(500).send("Server Error");
    })
    .finally(() => client.close());
}

let handleGetQr = (params, res) => {
    let deviceId = params.deviceId;
    let dashboardUrl = `https://yourapp.com/dashboard/${deviceId}`;

    QRCode.toDataURL(dashboardUrl)
    .then((qrImage) => {
        res.send({ deviceId, dashboardUrl, qrImage });
    })
    .catch((err) => {
        console.log(err);
        res.status(500).send("QR generation failed");
    });
}

let handleAddReading = (obj, res) => {
    if (!obj.deviceId) {
        res.status(400).send("deviceId is required");
        return;
    }

    let client = new MongoClient(url);
    client.connect();
    let db = client.db("commitly");
    let coll = db.collection("readings");

    let reading = {
        deviceId: obj.deviceId,
        temperature: obj.temperature,
        vibration: obj.vibration,
        current: obj.current,
        voltage: obj.voltage,
        rpm: obj.rpm,
        createdAt: new Date()
    };

    coll.insertOne(reading)
    .then((result) => res.send(result))
    .catch((err) => {
        console.log(err);
        res.status(500).send("Server Error");
    })
    .finally(() => client.close());
}

let handleGetLatest = (params, res) => {
    let client = new MongoClient(url);
    client.connect();
    let db = client.db("commitly");
    let coll = db.collection("readings");

    coll.find({ deviceId: params.deviceId })
        .sort({ createdAt: -1 })
        .limit(1)
        .toArray()
    .then((results) => {
        res.send(results[0] || null);
    })
    .catch((err) => {
        console.log(err);
        res.status(500).send("Server Error");
    })
    .finally(() => client.close());
}

module.exports = { handleAddDevice, handleGetQr, handleAddReading, handleGetLatest };