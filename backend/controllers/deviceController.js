const deviceModel = require("../models/deviceModel");

let handleAddDevice = (req, res) => {
    deviceModel.handleAddDevice(req.body, res);
}

let handleGetQr = (req, res) => {
    deviceModel.handleGetQr(req.params, res);
}

let handleAddReading = (req, res) => {
    deviceModel.handleAddReading(req.body, res);
}

let handleGetLatest = (req, res) => {
    deviceModel.handleGetLatest(req.params, res);
}

module.exports = { handleAddDevice, handleGetQr, handleAddReading, handleGetLatest };