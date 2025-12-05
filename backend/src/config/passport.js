const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github').Strategy;
const User = require('../models/user'); 

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// Google Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/user/auth/google/callback" // This must match what you set in Google Cloud
},
async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
            done(null, user);
        } else {
            // Check if a user with this email already exists (e.g., registered manually)
            user = await User.findOne({ emailId: profile.emails[0].value });
            if (user) {
                // Link Google ID to existing user
                user.googleId = profile.id;
                await user.save();
                done(null, user);
            } else {
                // Create new user
                user = await User.create({
                    googleId: profile.id,
                    firstName: profile.name.givenName,
                    lastName: profile.name.familyName,
                    emailId: profile.emails[0].value,
                    // No password needed for OAuth users
                    role: 'user' // Default role
                });
                done(null, user);
            }
        }
    } catch (err) {
        done(err, null);
    }
}));

// GitHub Strategy
passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "/user/auth/github/callback", // This must match what you set in GitHub
    scope: ['user:email'] // Request email access
},
async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await User.findOne({ githubId: profile.id });

        if (user) {
            done(null, user);
        } else {
            // GitHub email might be private, so check if profile.emails exists
            const email = profile.emails && profile.emails.length > 0 ? profile.emails[0].value : null;

            if (email) {
                user = await User.findOne({ emailId: email });
                if (user) {
                    user.githubId = profile.id;
                    await user.save();
                    done(null, user);
                } else {
                    user = await User.create({
                        githubId: profile.id,
                        firstName: profile.displayName || profile.username, // GitHub often uses username or display name
                        emailId: email,
                        role: 'user'
                    });
                    done(null, user);
                }
            } else {
                // Handle cases where GitHub email is not public
                // You might ask the user to provide an email or create a placeholder
                console.warn("GitHub email not found for user:", profile.username);
                // For simplicity, we'll create a user without an email or with a placeholder
                user = await User.create({
                    githubId: profile.id,
                    firstName: profile.displayName || profile.username,
                    emailId: `${profile.username}@github.com`, // Placeholder email
                    role: 'user'
                });
                done(null, user);
            }
        }
    } catch (err) {
        done(err, null);
    }
}));