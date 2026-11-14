const express = require("express");
const mongoose = require("mongoose");
const Event = require("../models/Event");

const router = express.Router();

// Reject ids that are not valid MongoDB ObjectIds (400 instead of a crash)
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: `"${req.params.id}" is not a valid event id` });
  }
  next();
}

// Escape special characters so user search text is treated as plain text
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET all events  (optional ?category=Sports&search=react)
router.get("/", async (req, res) => {
  const { category, search } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i"); // i = ignore case
    filter.$or = [{ title: regex }, { location: regex }];
  }

  const events = await Event.find(filter).sort({ _id: 1 });
  res.status(200).json(events);
});

// GET one event by id
router.get("/:id", checkId, async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: `Event with id ${req.params.id} not found` });
  }
  res.status(200).json(event);
});

// POST create an event
router.post("/", async (req, res) => {
  const { title, category, description, date, location, seats } = req.body || {};
  const event = await Event.create({ title, category, description, date, location, seats });
  res.status(201).json(event);
});

// PUT update an event
router.put("/:id", checkId, async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Request body cannot be empty" });
  }
  const { title, category, description, date, location, seats } = req.body;
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { title, category, description, date, location, seats },
    { returnDocument: "after", runValidators: true } // return updated doc + apply schema rules
  );
  if (!event) {
    return res.status(404).json({ error: `Event with id ${req.params.id} not found` });
  }
  res.status(200).json(event);
});

// DELETE an event
router.delete("/:id", checkId, async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) {
    return res.status(404).json({ error: `Event with id ${req.params.id} not found` });
  }
  res.status(200).json({ message: "Event deleted successfully", event });
});

module.exports = router;
