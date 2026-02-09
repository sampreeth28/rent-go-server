const User = require("../model/userModel");

exports.uploadLicense = async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json("No file uploaded");
    }

    const userId = req.body.userId;

    const imagePath = `/uploads/${req.file.filename}`;

    await User.findByIdAndUpdate(userId, {
      licenseImage: imagePath,
    });

    res.status(200).json({
      message: "License uploaded",
      image: imagePath,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json("Upload failed");
  }
};
