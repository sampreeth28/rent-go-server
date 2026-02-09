const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const { uploadLicense } = require("../controllers/uploadController");

router.post(
  "/upload-license",
  upload.single("license"),
  uploadLicense
);

module.exports = router;
