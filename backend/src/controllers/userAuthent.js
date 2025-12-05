const redisClient = require("../config/redis");
const User =  require("../models/user")
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
const Submission = require("../models/submission")
const cloudinary = require('cloudinary').v2;
require('dotenv').config();
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const register = async (req,res)=>{
    
    try{
        // validate the data;

      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
      req.body.role = 'user'
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:'user'},process.env.JWT_KEY,{expiresIn: 60*60});
     const reply = {
        firstName: user.firstName,
        emailId: user.emailId,
        _id: user._id,
        role:user.role,
    }
    
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).json({
        user:reply,
        message:"Loggin Successfully"
    })
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}


const login = async (req,res)=>{

    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role:user.role,
            lastName: user.lastName, 
      
        profilePicture: user.profilePicture,
        profilePicturePublicId: user.profilePicturePublicId, 
        username: user.username, 
        bio: user.bio, 
        socialLinks: user.socialLinks || { 
            github: '',
            linkedin: '',
            website: ''
        },
        }

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).json({
            user:reply,
            message:"Loggin Successfully"
        })
    }
    catch(err){
        res.status(401).send("Error: "+err);
    }
}


// logOut feature

const logout = async(req,res)=>{

    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);


        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);
    //    Token add kar dung Redis ke blockList
    //    Cookies ko clear kar dena.....

    res.cookie("token",null,{expires: new Date(Date.now())});
    res.send("Logged Out Succesfully");

    }
    catch(err){
       res.status(503).send("Error: "+err);
    }
}

const adminRegister = async (req, res) => { 

  try {

    // Validate input data (e.g., email, password, etc.)
    validate(req.body); 

    const { firstName, emailId, password } = req.body;
    // Hash password before saving
    req.body.password = await bcrypt.hash(password, 10);

    // Ensure role is 'employee', not something from user input
    req.body.role = 'admin';

    // Create the new employee
    const user = await User.create(req.body);

    res.status(201).json({
      message: "Employee registered successfully by admin",
      user: {
        id: user._id,
        firstName: user.firstName,
        emailId: user.emailId,
        role: user.role
      }
    });
  } catch (err) {
    res.status(400).send("Error: " + err);
  }
};

const deleteProfile = async (req, res) => {
  try {
    const userId = req.result._id;

    // 1. Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send("User not found");
    }

    // 2. Delete profile picture from Cloudinary if exists
    if (user.profilePicturePublicId) {
      await cloudinary.uploader.destroy(user.profilePicturePublicId);
    }

    // 3. Delete user from DB
    await User.findByIdAndDelete(userId);

    // 4. Optional: Delete submissions
    // await Submission.deleteMany({ userId });

    res.status(200).send("Deleted Successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
};


const googlelogin=async (req, res) => {

    // Successful authentication, generate your JWT and set cookie
    const token =  jwt.sign({_id:req.user._id , emailId:req.user.emailId, role:req.user.role},process.env.JWT_KEY,{expiresIn: 60*60});
    res.cookie('token',token,{maxAge: 60*60*1000, httpOnly: true, secure: process.env.NODE_ENV === 'production'});
    res.redirect('http://localhost:5173/'); // Redirect to your frontend home page
  }

  const githublogin=async (req, res) => {
      // Successful authentication, generate your JWT and set cookie
      const token =  jwt.sign({_id:req.user._id , emailId:req.user.emailId, role:req.user.role},process.env.JWT_KEY,{expiresIn: 60*60});
      res.cookie('token',token,{maxAge: 60*60*1000, httpOnly: true, secure: process.env.NODE_ENV === 'production'});
      res.redirect('http://localhost:5173/'); // Redirect to your frontend home page
    }

// In your user controller - Make sure you're returning all updated fields
const updateUserProfile = async (req, res) => {
  try {
    const userId = req.result._id;
    const { firstName, lastName, bio, socialLinks, username } = req.body;

    // Basic validation
    if (username) {
      const existingUser = await User.findOne({ username, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ message: "Username already taken" });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(bio !== undefined && { bio }),
          ...(socialLinks && { socialLinks }),
          ...(username && { username })
        }
      },
      { new: true, runValidators: true }
    ).select('-password -googleId -githubId'); // Exclude sensitive fields

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        _id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        emailId: updatedUser.emailId,
        username: updatedUser.username,
        bio: updatedUser.bio,
        socialLinks: updatedUser.socialLinks,
        profilePicture: updatedUser.profilePicture,
        profilePicturePublicId: updatedUser.profilePicturePublicId,
        role: updatedUser.role,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};


const forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ emailId: req.body.emailId });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is OAuth only (Optional: decide if you want to allow them to set a password)
        if (!user.password && (user.googleId || user.githubId)) {
             return res.status(400).json({ message: "This account uses Social Login. Please login with Google/GitHub." });
        }

        // Get Reset Token
        const resetToken = user.getResetPasswordToken();

        await user.save({ validateBeforeSave: false });

        // Create Reset URL (Frontend URL)
        const resetUrl = `https://thinkcode.in/reset-password/${resetToken}`;

        const message = `You have requested a password reset. Please go to this link to reset your password: \n\n ${resetUrl}`;

        try {
            await sendEmail({
                email: user.emailId,
                subject: 'ThinkCode Password Reset',
                message
            });

            res.status(200).json({ success: true, message: `Email sent to ${user.emailId}` });
        } catch (error) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(500).json({ message: "Email could not be sent" });
        } 

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 2. Reset Password Controller
const resetPassword = async (req, res) => {
    try {
        // Get token from params and hash it to match DB
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(req.params.token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() } // Check if token is not expired
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or Expired Token" });
        }

        // Set new password
        user.password = await bcrypt.hash(req.body.password, 10);
        
        // Clear reset fields
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        // Log the user in directly, or send success response
        res.status(200).json({ success: true, message: "Password updated successfully! Please login." });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
module.exports = {register, login,logout,adminRegister,deleteProfile,googlelogin,githublogin,updateUserProfile ,forgotPassword, resetPassword};