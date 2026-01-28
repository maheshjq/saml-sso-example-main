// Simple SAML SSO Example - Node.js Implementation
// Required packages:
// npm install express body-parser ejs passport passport-saml express-session

const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const passport = require('passport');
const { Strategy } = require('passport-saml');
const fs = require('fs');
const path = require('path');

// Create the Express application
const app = express();

// Configure middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.set('view engine', 'ejs');

// Session configuration
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: true
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// SAML Strategy Configuration
// SAML Strategy Configuration
const samlStrategy = new Strategy({
  // Identity Provider's SSO URL - where users get redirected to authenticate
  entryPoint: 'http://localhost:3001/saml/sso', // Updated to match our mock IdP
  
  // Service Provider's callback URL - where IdP sends the SAML response after authentication
  callbackUrl: 'http://localhost:3000/auth/saml/callback',
  
  // Issuer - identifies your application to the IdP
  issuer: 'your-app-entity-id',
  
  // For demonstration purposes, we're disabling certificate validation
  // In production, you would use proper certificates
  cert: '', // Empty string to bypass the required certificate check
  
  // Disable security features for demo purposes only
  wantAssertionsSigned: false,
  validateInResponseTo: false,
  disableRequestedAuthnContext: true
}, (profile, done) => {
  // This function processes the SAML response from the IdP
  // 'profile' contains user information sent by the IdP
  
  // In a real application, you would:
  // 1. Validate the user exists in your system or create them
  // 2. Associate the SAML identity with your user
  // 3. Load any additional user data from your database
  
  return done(null, {
    id: profile.nameID,
    email: profile.email || profile['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
    name: profile.displayName || profile['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
    // Other attributes from the SAML assertion
    attributes: profile
  });
});

passport.use(samlStrategy);

// Serialize user to session
passport.serializeUser((user, done) => {
  done(null, user);
});

// Deserialize user from session
passport.deserializeUser((user, done) => {
  done(null, user);
});

// Home page - shows login button or user info if logged in
app.get('/', (req, res) => {
  res.render('home', { user: req.user });
});

// Initiates the SAML authentication request
app.get('/login', passport.authenticate('saml', {
  failureRedirect: '/login-failed',
  failureFlash: true
}));

// SAML Assertion Consumer Service (ACS) endpoint - processes the SAML response
app.post('/auth/saml/callback',
  passport.authenticate('saml', {
    failureRedirect: '/login-failed',
    failureFlash: true
  }),
  (req, res) => {
    // Successful authentication
    res.redirect('/');
  }
);

// Metadata endpoint - helpful for IdP configuration
app.get('/metadata', (req, res) => {
  const metadata = samlStrategy.generateServiceProviderMetadata();
  res.type('application/xml');
  res.send(metadata);
});

// Logout route
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/');
    }
    // Could also handle SAML logout (SLO) if your IdP supports it
    res.redirect('/');
  });
});

// Protected route example - requires authentication
app.get('/profile', ensureAuthenticated, (req, res) => {
  res.render('profile', { user: req.user });
});

// Middleware to ensure user is authenticated
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).send('An error occurred');
});

// Start server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});