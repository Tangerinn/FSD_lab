# Experiment – 5
## Integration of MongoDB and Mongoose with RESTful APIs
*Using Node.js, Express.js, MongoDB Atlas, Mongoose and Postman*

**Name:** ____________  **Class:** ________  **Roll No.:** ______  **Date:** __________

---

## 1. Aim
To integrate MongoDB with an existing RESTful API using Mongoose, implement persistent CRUD operations, and test the APIs using Postman.

## 2. Problem Statement
Extend the existing Event Management System API by replacing in-memory data storage with MongoDB. Configure MongoDB Atlas, connect the Express application using Mongoose, implement CRUD operations, test the APIs using Postman, and display database records in the React frontend.

---

## 3. Theory Questions

### Q1. What is MongoDB Atlas, and why is it used?
MongoDB Atlas is MongoDB's fully managed cloud database service (Database-as-a-Service). It runs MongoDB clusters on AWS, Google Cloud or Azure without us having to install or maintain a database server.
It is used because:
- **No setup/maintenance** – provisioning, patching, upgrades and backups are handled automatically.
- **Free tier (M0)** – ideal for learning and small projects.
- **Accessible anywhere** – the app connects over the internet with a connection string.
- **Security** – built-in authentication (database users), IP access lists and TLS encryption.
- **High availability & scalability** – data is replicated across a 3-node replica set and can be scaled up when needed.
- **Monitoring tools** – Data Explorer to browse collections, plus performance metrics.

### Q2. What is Mongoose? Explain the purpose of schemas and models.
**Mongoose** is an ODM (Object Data Modeling) library for MongoDB and Node.js. It provides a structured layer on top of the native MongoDB driver – schemas, validation, type casting, query helpers and middleware.

- **Schema** – defines the *structure and rules* of documents in a collection: field names, data types, required fields, default values, enums, min/max, etc. MongoDB itself is schema-less, so the schema enforces consistency at the application level.
- **Model** – a constructor compiled from a schema (`mongoose.model("Event", eventSchema)`). It represents a collection (`events`) and provides the methods used to create, read, update and delete documents (`find`, `create`, `findByIdAndUpdate`, …).

### Q3. What is the purpose of MONGODB_URI and mongoose.connect()?
- **`MONGODB_URI`** is an environment variable holding the database connection string, e.g.
  `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eventhub`. It specifies the protocol, credentials, cluster host, database name and options. Keeping it in an environment variable keeps credentials out of source code and lets the same code connect to different databases (dev/prod).
- **`mongoose.connect(process.env.MONGODB_URI)`** opens a connection (a connection pool) between the Node.js application and MongoDB. It returns a Promise; once resolved, all models can run queries. If it fails (wrong password, IP not allowed), the error is caught and the server exits.

### Q4. Differentiate between in-memory storage and MongoDB storage.

| Aspect | In-memory storage (JS array) | MongoDB storage |
|---|---|---|
| Location | RAM of the Node.js process | Database server on disk (Atlas cloud) |
| Persistence | Lost when the server restarts/crashes | Permanent – survives restarts |
| Sharing | Only one server instance can see it | Many servers/apps can share the same data |
| Capacity | Limited by RAM | Large, scalable storage |
| IDs | Manually generated (1, 2, 3…) | Auto-generated unique `ObjectId` |
| Querying | Manual `filter`, `find` on arrays | Rich query language, indexes, sorting |
| Validation | Must be hand-written | Schema validation via Mongoose |
| Operations | Synchronous | Asynchronous (Promises / async-await) |
| Use case | Prototyping, testing | Real production applications |

### Q5. Explain the purpose of find(), findById(), create(), findByIdAndUpdate() and findByIdAndDelete().

| Method | Purpose | HTTP route |
|---|---|---|
| `Model.find(filter)` | Returns an array of all documents matching the filter (`{}` = all). | `GET /api/events` |
| `Model.findById(id)` | Returns one document with the given `_id`, or `null` if none. | `GET /api/events/:id` |
| `Model.create(data)` | Validates the data against the schema and inserts a new document; returns the saved document. | `POST /api/events` |
| `Model.findByIdAndUpdate(id, update, options)` | Finds a document by `_id` and updates it. Option `returnDocument: "after"` returns the updated document and `runValidators: true` applies schema validation. | `PUT /api/events/:id` |
| `Model.findByIdAndDelete(id)` | Finds a document by `_id` and removes it; returns the deleted document or `null`. | `DELETE /api/events/:id` |

### Q6. What is MongoDB ObjectId?
`ObjectId` is the default 12-byte unique identifier MongoDB assigns to the `_id` field of each document, shown as a 24-character hexadecimal string (e.g. `6736a1f2c4e8b91a2f3d4e5a`). It consists of:
- 4 bytes – timestamp (seconds since Unix epoch) of creation,
- 5 bytes – random value unique to the machine/process,
- 3 bytes – incrementing counter.

So it is globally unique without a central counter, and roughly sortable by creation time. In the API, invalid ObjectId strings are rejected with `mongoose.isValidObjectId()` and a 400 response.

### Q7. Why should database credentials be stored securely in a .env file?
- **Security** – the username/password in the connection string grant full access to the database. Hard-coding them in source code exposes them to anyone who sees the code (GitHub, screenshots, submissions).
- **Excluded from version control** – `.env` is listed in `.gitignore`, so it is never pushed; a `.env.example` with placeholders is shared instead.
- **Separation of config from code** – different environments (development, testing, production) can use different databases without changing code.
- **Easy rotation** – credentials can be changed in one place without editing or redeploying code.
- The `dotenv` package loads the file into `process.env` at startup.

---

## 4. Code

### 4.1 Project structure
```
exp_5/
├── server/
│   ├── config/db.js          # Mongoose connection
│   ├── models/Event.js       # Schema + model
│   ├── routes/eventRoutes.js # 5 CRUD routes
│   ├── seed.js               # inserts starter events
│   ├── server.js             # Express app + error handling
│   ├── .env                  # MONGODB_URI, PORT (NOT committed)
│   └── .env.example
├── client/ (React + Vite + Tailwind)
│   └── src/context/EventContext.jsx  # fetches events from API
└── postman/EventAPI_Exp5.postman_collection.json
```

### 4.2 MongoDB Atlas configuration & `.env`
Atlas steps: Create free M0 cluster → Database Access: create DB user → Network Access: add current IP → Connect → Drivers → copy connection string → add database name `eventhub`.

`server/.env` (real values hidden):
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-address>/eventhub?retryWrites=true&w=majority
PORT=5000
```
`server/.gitignore`:
```
.env
node_modules/
```

### 4.3 Mongoose connection – `config/db.js`
```js
const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: database "${mongoose.connection.name}"`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
module.exports = connectDB;
```
`server.js`:
```js
require("dotenv").config();
const connectDB = require("./config/db");
// ...
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
```

### 4.4 Event schema and model – `models/Event.js`
```js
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
  { timestamps: true }
);
module.exports = mongoose.model("Event", eventSchema);
```

### 4.5 Five CRUD operations – `routes/eventRoutes.js`
```js
// GET all
router.get("/", async (req, res) => {
  const events = await Event.find(filter).sort({ _id: 1 });
  res.status(200).json(events);
});

// GET by id
router.get("/:id", checkId, async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ error: `Event with id ${req.params.id} not found` });
  res.status(200).json(event);
});

// POST create
router.post("/", async (req, res) => {
  const { title, category, description, date, location, seats } = req.body || {};
  const event = await Event.create({ title, category, description, date, location, seats });
  res.status(201).json(event);
});

// PUT update
router.put("/:id", checkId, async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id,
    { title, category, description, date, location, seats },
    { returnDocument: "after", runValidators: true });
  if (!event) return res.status(404).json({ error: `Event with id ${req.params.id} not found` });
  res.status(200).json(event);
});

// DELETE
router.delete("/:id", checkId, async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ error: `Event with id ${req.params.id} not found` });
  res.status(200).json({ message: "Event deleted successfully", event });
});
```

### 4.6 Request validation & error handling
```js
// Invalid ObjectId -> 400
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ error: `"${req.params.id}" is not a valid event id` });
  next();
}

// server.js – unknown route + central error handler
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Invalid JSON in request body" });
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(", ") });
  }
  if (err.name === "CastError")
    return res.status(400).json({ error: "Invalid value for " + err.path });
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});
```
| Case | Status | Example response |
|---|---|---|
| Missing required fields | 400 | `category is required, date is required, location is required` |
| Invalid id (`/api/events/abc`) | 400 | `"abc" is not a valid event id` |
| Valid id but not found | 404 | `Event with id ... not found` |
| Malformed JSON | 400 | `Invalid JSON in request body` |
| Unknown route | 404 | `Route not found` |

### 4.7 React frontend integration – `client/src/context/EventContext.jsx`
```jsx
const API_URL = "http://localhost:5000";

useEffect(() => {
  fetch(`${API_URL}/api/events`)
    .then((res) => { if (!res.ok) throw new Error("Server error"); return res.json(); })
    .then((data) => { setEvents(data); setLoading(false); })
    .catch(() => { setError("Could not load events. Is the server running on port 5000?"); setLoading(false); });
}, []);
```
Events are rendered using MongoDB's `_id` as the key:
```jsx
{filteredEvents.map((event) => (
  <EventCard key={event._id} {...event} id={event._id} />
))}
```
CORS is enabled in `server.js` with `app.use(cors())` so the React app (port 5173) can call the API (port 5000).

---

## 5. Screenshots
*(Hide the password/connection string in every screenshot.)*

**A. MongoDB Configuration**
1. MongoDB Atlas cluster and `eventhub.events` collection – *[screenshot]*
2. Server terminal showing `MongoDB connected: database "eventhub"` – *[screenshot]*

**B. Postman API Testing**
3. GET – all events – *[screenshot]*
4. GET – event by ID – *[screenshot]*
5. POST – create event (201) – *[screenshot]*
6. PUT – update event (200) – *[screenshot]*
7. DELETE – delete event (200) – *[screenshot]*
8. Invalid request – error handling (400/404) – *[screenshot]*

**C. Frontend Integration**
9. React Events page showing events from MongoDB – *[screenshot]*

---

## 6. Conclusion
The Event Management API was migrated from in-memory storage to MongoDB Atlas using Mongoose. A schema with validation rules and a model were created, all five CRUD operations were implemented with proper status codes and error handling, credentials were secured in a `.env` file, the APIs were tested in Postman, and the React frontend successfully displayed data stored persistently in MongoDB.

