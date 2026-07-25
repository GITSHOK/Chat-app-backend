import mongoose from "mongoose";

const groupSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
    },

    inviteCode: {
        type: String,
        unique: true,
        required: true,
    },

    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }
    ]

}, {
    timestamps: true,
});

export default mongoose.model("Group", groupSchema);