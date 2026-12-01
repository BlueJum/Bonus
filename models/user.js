let mongoose = require('mongoose');
const { transformAuthInfo } = require('passport');
let passportLocalMongoose = require('passport-local-mongoose').default;
const { MissingPasswordError } = require('passport-local-mongoose/dist/lib/errors');


let User = mongoose.Schema({
    username:
    {
        type:String,
        default:"",
        trim:true,
        required: 'Username is required'
    },
    /*password:
    {

    },*/
    email:
    {
        type:String,
        default:"",
        trim:true,
        required: 'Email is required'
    },
    googleId:
    {
        type:String,
        default:""
    },
    githubId:
    {
        type:String,
        default:""
    },
    displayName:
    {
        type:String,
        default:"",
        trim:true,
        required: 'Display name is required'
    },
    created:
    {
        type:Date,
        default:Date.now
    },
    updated:
    {
        type:Date,
        default:Date.now
    }
},
{
    Collection:'user'
})
let options = ({MissingPasswordError:'Wrong/Missing password'});
User.plugin(passportLocalMongoose,options);
module.exports.User=mongoose.model('User',User);
