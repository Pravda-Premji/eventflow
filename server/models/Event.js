const mongoose = require("mongoose");
const eventSchema = new mongoose.Schema({

    eventType: {
        type: String,
        enum: ["MAIN", "SUB"],
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    organizerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    parentEventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        default: null
    },

    capacity: {
    type: Number,
    required: true,
    min: 1
},

registeredCount: {
    type: Number,
    default: 0,
    min: 0
},

startDate: {
    type: Date,
    required: true
},

endDate: {
    type: Date,
    required: true
},

registrationDeadline: {
    type: Date,
    required: true
},
status: {
    type: String,
    enum: ["DRAFT", "PUBLISHED", "CANCELLED"],
    default: "DRAFT"
}
}, {
    timestamps: true
});

eventSchema.pre("validate", function () {

    if (this.endDate <= this.startDate) {
        this.invalidate("endDate", "End date must be after start date.");
    }

    if (this.eventType === "MAIN" && this.parentEventId) {
        this.invalidate("parentEventId", "Main events cannot have a parent event.");
    }

    if (this.eventType === "SUB" && !this.parentEventId) {
        this.invalidate("parentEventId", "Sub-events must belong to a main event.");
    }

});

// Export Event Model
const Event = mongoose.model("Event", eventSchema);

module.exports = Event;