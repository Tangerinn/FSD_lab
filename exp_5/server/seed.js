// Run once with: npm run seed  -> fills the database with the 8 starter events
require("dotenv").config();
const mongoose = require("mongoose");
const Event = require("./models/Event");

const events = [
  { title: "Tech Fest 2026", category: "Technical", description: "A technology event for students.", date: "20 September 2026", location: "Mumbai", seats: 100 },
  { title: "React Workshop", category: "Technical", description: "Learn React from basics to advanced.", date: "25 September 2026", location: "Pune", seats: 40 },
  { title: "AI Conference", category: "Technical", description: "Explore the latest developments in AI.", date: "30 September 2026", location: "Bangalore", seats: 150 },
  { title: "Cultural Night", category: "Cultural", description: "Music, dance and drama performances.", date: "5 October 2026", location: "Mumbai", seats: 300 },
  { title: "Photography Walk", category: "Cultural", description: "Guided city photo walk with experts.", date: "10 October 2026", location: "Pune", seats: 30 },
  { title: "Inter-College Cricket", category: "Sports", description: "Knockout cricket tournament.", date: "15 October 2026", location: "Nagpur", seats: 60 },
  { title: "Football League", category: "Sports", description: "5-a-side football league.", date: "20 October 2026", location: "Bangalore", seats: 50 },
  { title: "Startup Pitch Day", category: "Business", description: "Pitch your idea to industry mentors.", date: "28 October 2026", location: "Mumbai", seats: 80 },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Event.deleteMany({});          // clear old data so we never duplicate
  await Event.insertMany(events);      // insert all 8 in one go
  console.log(`Seeded ${events.length} events`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
