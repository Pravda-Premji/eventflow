const mongoose = require("mongoose");
const registrationSchema = new mongoose.Schema({
    eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true
},
participantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
},
registrationStatus: {
    type: String,
    enum: ["REGISTERED", "CANCELLED"],
    default: "REGISTERED"
},
qrToken: {
    type: String,
    required: true,
    unique: true
},
attendanceStatus: {
    type: String,
    enum: ["NOT_MARKED", "PRESENT"],
    default: "NOT_MARKED"
},
checkedInAt: {
    type: Date,
    default: null
},

}, {
    timestamps: true
});
registrationSchema.index(
    { eventId: 1, participantId: 1 },
    { unique: true }
);
const Registration = mongoose.model("Registration", registrationSchema);

module.exports = Registration;