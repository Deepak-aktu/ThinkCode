const express = require('express');
const userMiddleware = require("../middleware/userMiddleware");
const profileRouter = express.Router();
const { uploadProfilePicture, saveProfilePicture, deleteProfilePicture } = require("../controllers/videoSection");

// Profile picture routes - Fixed the route path
profileRouter.get('/picture/upload', userMiddleware, uploadProfilePicture);
profileRouter.post('/picture/save', userMiddleware, saveProfilePicture);
profileRouter.delete('/picture', userMiddleware, deleteProfilePicture); // Fixed path

module.exports = profileRouter;