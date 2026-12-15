const mongoose = require("mongoose");
const verificationTokenSchema = new mongoose.Schema({
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
},
tokenHash: {
    type: String,
    required: true,
    unique: true
},
expiresAt: {
    type: Date,
    required: true
},
}, {
    timestamps: true
});
const VerificationToken = mongoose.model(
    "VerificationToken",
    verificationTokenSchema
);

module.exports = VerificationToken;