let createError = require('http-errors');
let express = require('express');
let path = require('path');
let cookieParser = require('cookie-parser');
let logger = require('morgan');
let GoogleStrategy = require('passport-google-oauth20').Strategy;
let cors = require('cors');
let session = require('express-session');
let passport = require('passport');
let passportLocal = require('passport-local');
let localStrategy = passportLocal.Strategy;
let flash = require('connect-flash');
let GitHubStrategy = require('passport-github2').Strategy;

let indexRouter = require('../routes/index');
let usersRouter = require('../routes/users');
let assignmentRouter = require('../routes/assignment');

let app = express();

/* Importing mongoose */
const mongoose = require('mongoose');
let DB = require('./db');
mongoose.connect(DB.URI);
let mongoDB = mongoose.connection;
mongoDB.on('error',console.error.bind(console,'Connection Error'));
mongoDB.once('open',()=>{
  console.log('Connected to MongoDB')
});
//Session
app.use(session({
  secret:"Someseret",
  saveUninitialized:false,
  resave:false
}))
let userModel = require('../models/user');
let User = userModel.User;
//Initialize falsh
app.use(flash());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
passport.use(User.createStrategy());

// Google login: find the user by Google id, or create one the first time
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.BASE_URL + '/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ googleId: profile.id });
    if (!user) {
      user = await User.create({
        googleId: profile.id,
        username: 'google_' + profile.id,   // unique username so the prof's serializer works
        displayName: profile.displayName,
        email: profile.emails && profile.emails.length ? profile.emails[0].value : ''
      });
    }
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

// GitHub login: find the user by GitHub id, or create one the first time
passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: process.env.BASE_URL + '/auth/github/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ githubId: profile.id });
    if (!user) {
      user = await User.create({
        githubId: profile.id,
        username: 'github_' + profile.id,   // unique username so the prof's serializer works
        // many GitHub users have no display name, so fall back to their username
        displayName: profile.displayName || profile.username,
        // GitHub users can hide their email, so it may be empty
        email: profile.emails && profile.emails.length ? profile.emails[0].value : ''
      });
    }
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

//Initialize the passport
app.use(passport.initialize());
app.use(passport.session());

// Makes the logged-in user's name available in every view (empty when logged out)
app.use(function(req, res, next) {
  res.locals.displayName = req.user ? req.user.displayName : '';
  next();
});



/* view engine setup */
app.set('views', path.join(__dirname, '../views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.static(path.join(__dirname, '../node_modules')));

app.use('/', indexRouter);
app.use('/assignments', assignmentRouter);
app.use('/users', usersRouter);


/* catch 404 and forward to error handler */
app.use(function(req, res, next) {
  next(createError(404));
});

/* error handler */
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error',{title:'Error'});
});

mongoDB.once('open',()=>{
  console.log('Connected to', mongoDB.host, 'database:', mongoDB.name)
})

module.exports = app;
