const mongoose = require("mongoose");

// Schema = the shape and rules of every event document
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "title is required"], trim: true },
    category: {
      type: String,
      required: [true, "category is required"],
      enum: {
        values: ["Technical", "Cultural", "Sports", "Business"],
        message: "category must be Technical, Cultural, Sports or Business",
      },
    },
    description: { type: String, default: "", trim: true },
    date: { type: String, required: [true, "date is required"] },
    location: { type: String, required: [true, "location is required"], trim: true },
    seats: { type: Number, default: 0, min: [0, "seats cannot be negative"] },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Model = the object we use to talk to the "events" collection
module.exports = mongoose.model("Event", eventSchema);
