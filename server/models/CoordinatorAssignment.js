const mongoose = require("mongoose");
const assignmentSchema = new mongoose.Schema({

    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },

    coordinatorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },

    invitedEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    invitationStatus: {
        type: String,
        enum: ["PENDING", "ACCEPTED", "REVOKED", "EXPIRED"],
        default: "PENDING"
    },

    invitationTokenHash: {
        type: String,
        select: false
    },

    expiresAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});
assignmentSchema.pre("validate", function () {

    if (this.expiresAt && this.invitationStatus === "PENDING" &&
        this.expiresAt <= new Date()) {
        this.invitationStatus = "EXPIRED";
    }

    if (this.invitationStatus === "ACCEPTED" && !this.coordinatorId) {
        this.invalidate("coordinatorId", "Accepted assignments must have a coordinator.");
    }

});
assignmentSchema.index(
    { eventId: 1, coordinatorId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            coordinatorId: { $type: "objectId" }
        }
    }
);
const CoordinatorAssignment = mongoose.model(
    "CoordinatorAssignment",
    assignmentSchema
);

module.exports = CoordinatorAssignment;