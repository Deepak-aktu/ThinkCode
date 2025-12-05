const mongoose = require('mongoose');
const {Schema} = mongoose;
const crypto = require('crypto');
const userSchema = new Schema({
    firstName: {
        type: String,
        required: true, // Consider if you want this required for OAuth
        minLength: 3,
        maxLength: 20
    },
  profilePicture: { type: String }, 
    profilePicturePublicId: { type: String },
    lastName: {
        type: String,
        minLength: 3,
        maxLength: 20,
    },
    emailId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        // immutable: true, // You might want to remove this if you allow updating email, or if GitHub doesn't provide it
    },
    age: {
        type: Number,
        min: 6,
        max: 80,
    },
     // --- NEW FIELDS FOR SETTINGS ---
    username: {
        type: String,
        unique: true,
        sparse: true, // Important: Allows null values for existing users
        trim: true,
        minLength: 3,
        maxLength: 30
    },
    bio: {
        type: String,
        maxLength: 250,
        default: ""
    },
    socialLinks: {
        github: { type: String, default: "" },
        linkedin: { type: String, default: "" },
        website: { type: String, default: "" }
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    problemSolved: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: 'problem',
           
        }],
    },
    likedProblems: [{
        type: Schema.Types.ObjectId,
        ref: 'problem'
    }],
    dislikedProblems: [{
        type: Schema.Types.ObjectId,
        ref: 'problem'
    }],
    password: {
        type: String,
        // Make password optional for OAuth users
        required: function() { return !this.googleId && !this.githubId; }
    },
    // --- New OAuth Fields ---
    googleId: {
        type: String,
        unique: true,
        sparse: true // Allows null values, good for existing users without Google ID
    },
    githubId: {
        type: String,
        unique: true,
        sparse: true // Allows null values
    }
    // -------------------------
    ,
    resetPasswordToken: String,
    resetPasswordExpire: Date
}, {
    timestamps: true
});

userSchema.post('findOneAndDelete', async function (userInfo) {
    if (userInfo) {
        await mongoose.model('submission').deleteMany({ userId: userInfo._id });
    }
});

userSchema.methods.getResetPasswordToken = function () {
    // 1. Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // 2. Hash token and set to resetPasswordToken field
    this.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // 3. Set expire (15 minutes)
    this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    return resetToken;
};

const User = mongoose.model("user", userSchema);
module.exports = User;


