let express = require("express");
let router = express.Router();
const deviceController = require("../controllers/deviceController");

router.post("/device/add", deviceController.handleAddDevice);
router.get("/device/:deviceId/qr", deviceController.handleGetQr);
router.post("/reading/add", deviceController.handleAddReading);
router.get("/device/:deviceId/latest", deviceController.handleGetLatest);

module.exports = router;