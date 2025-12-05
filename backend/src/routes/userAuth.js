const express = require('express');
const authRouter =  express.Router();
const {register, login, logout, adminRegister, deleteProfile,googlelogin, githublogin,updateUserProfile,forgotPassword,resetPassword} = require('../controllers/userAuthent');
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require('../middleware/adminMiddleware');
const { getUserProfile } = require('../controllers/profileController');
const jwt = require('jsonwebtoken');
const passport = require('passport'); 
require('../config/passport'); 

// Traditional Register/Login/Logout routes (keep existing)
authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', userMiddleware, logout);
authRouter.post('/admin/register', adminMiddleware ,adminRegister);
authRouter.delete('/deleteProfile',userMiddleware,deleteProfile);
authRouter.get('/profile', userMiddleware, getUserProfile);
authRouter.put('/update', userMiddleware, updateUserProfile)

authRouter.post('/forgot-password',forgotPassword);
authRouter.put('/reset-password/:token',resetPassword);

authRouter.get('/check', userMiddleware, (req, res) => {
    const reply = {
        firstName: req.result.firstName,
        lastName: req.result.lastName, // Add this
        emailId: req.result.emailId,
        _id: req.result._id,
        role: req.result.role,
        profilePicture: req.result.profilePicture,
        profilePicturePublicId: req.result.profilePicturePublicId, // Add this
        username: req.result.username, // Add this - CRITICAL
        bio: req.result.bio, // Add this
        socialLinks: req.result.socialLinks || { // Add this with default
            github: '',
            linkedin: '',
            website: ''
        },
        createdAt: req.result.createdAt // Add this if needed
    }
    res.status(200).json({
        user: reply,
        message: "Valid User"
    });
});
// it open the google auth page to choose email id bro
authRouter.get('/auth/google',passport.authenticate('google', { scope: ['profile', 'email'] }));

authRouter.get('/auth/google/callback',passport.authenticate('google', { failureRedirect: 'http://localhost:5173/login' }),googlelogin);


authRouter.get('/auth/github',passport.authenticate('github', { scope: ['user:email'] })); 

authRouter.get('/auth/github/callback',passport.authenticate('github', { failureRedirect: 'http://localhost:5173/login' }), githublogin);


module.exports = authRouter; 



