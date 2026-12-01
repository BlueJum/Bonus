let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');
const passport = require('passport');
let DB = require('../config/db');
let userModel = require('../models/user');
let User = userModel.User;

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'InDueTime',
    displayName: req.user ? req.user.displayName:''
   });
});

//Login
router.get('/login',(req, res, next) => {
    if(!req.user)
    {
        res.render('auth/login',{
            title:'Login',
            message: req.flash('loginMessage'),
            displayName: req.user ? req.user.displayName:''
        })
    }
    else{
        return res.redirect('/');
    }
})
router.post('/login', (req,res,next)=>{
  passport.authenticate('local',(err,user,info)=>{
    if(err){
      return next(err);
    }
    if(!user){
      req.flash('loginMessage','AuthenticationError');
      return res.redirect('/login');
    }
    req.login(user,(err)=>{
      if(err){
        return next(err);
      }
    return res.redirect('/assignments')
    });
  })(req,res,next)
})

//Register
router.get('/register',(req, res, next) => {
    if(!req.user)
    {
        res.render('auth/register',{
            title:'Registeration',
            message: req.flash('registerMessage'),
            displayName: req.user ? req.user.displayName:''
        })
    }
    else{
        return res.redirect('/');
    }
})
router.post('/register',async(req,res,next)=>{
  try{
    let newUser = new User({
      username: req.body.username,
      //password: req.body.password,
      email:req.body.email,
      displayName:req.body.displayName
    });
    await User.register(newUser, req.body.password);
    req.flash('registrationMessage', 'Registration successful');
    return res.redirect('/assignments');
  }
  catch(err){
    console.log('Error inserting the new user: ', err);
    if(err.name=="UserExistsError"){
      req.flash('registerMessage','User already exists');
    }
    else{
      req.flash('registrationMessage', 'Registration error');
    }
    return res.redirect('/register')
  }
})
//Logout
router.get('/logout',(req,res,next)=>{
  req.logout((err)=>{
    if(err){
      return next(err);
    }
  })
  res.redirect('/');
})

// Google: send the user to Google, then Google sends them back to the callback
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/assignments'));

// GitHub: send the user to GitHub, then GitHub sends them back to the callback
router.get('/auth/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get('/auth/github/callback',
    passport.authenticate('github', { failureRedirect: '/login' }),
    (req, res) => res.redirect('/assignments'));

module.exports = router;
