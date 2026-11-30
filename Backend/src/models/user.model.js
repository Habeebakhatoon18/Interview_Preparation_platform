const mongoose = require("mongoose")
const plans = require("../config/plans")


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [ true, "username already taken" ],
        required: true,
    },

    email: {
        type: String,
        unique: [ true, "Account already exists with this email address" ],
        required: true,
    },

    password: {
        type: String,
        required: true
    },

    plan: {
        type: String,
        enum: Object.keys(plans),
        default: "free"
    }
})

const userModel = mongoose.model("users", userSchema)

module.exports = userModel