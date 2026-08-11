const dns = require("node:dns");
const express = require("express");
const dotenv = require("dotenv");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const requireAuth = require("./lib/verifyToken");

dotenv.config();

dns.setDefaultResultOrder("ipv4first");
dns.setServers([
  process.env.PRIMARY_DNS || "8.8.8.8",
  process.env.SECONDARY_DNS || "8.8.4.4",
]);

const { getAuth } = require("./lib/auth");

const app = express();
const clientUrls = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);
const dbName = process.env.DB_NAME || "drivefleet";

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: clientUrls,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  })
);

app.use(compression());

app.use(express.json());

app.use("/api/auth", async (req, res, next) => {
  try {
    const auth = await getAuth();
    const { toNodeHandler } = await import("better-auth/node");
    return toNodeHandler(auth)(req, res, next);
  } catch (err) {
    return next(err);
  }
});

const uri = process.env.MONGODB_URI;

let client;
let clientPromise;

if (!process.env.MONGODB_URI) {
  throw new Error("Please add your Mongo URI to .env");
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });
  clientPromise = client.connect();
}

async function getDb() {
  const connectedClient = await clientPromise;
  return connectedClient.db(dbName);
}

app.get("/", (req, res) => {
  res.send("DriveFleet Server is Running...");
});

app.get("/api/brands", async (req, res) => {
  try {
    const db = await getDb();
    const brandCollection = db.collection("brands");
    const brands = await brandCollection
      .find({}, { projection: { name: 1, brand: 1, logo: 1, imageUrl: 1 } })
      .toArray();
    res.set("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=86400");
    res.send({ success: true, data: brands });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.get("/api/vehicles", async (req, res) => {
  try {
    const db = await getDb();
    const vehiclesCollection = db.collection("vehicles");
    const vehicles = await vehiclesCollection
      .find(
        {},
        {
          projection: {
            brand: 1,
            modelName: 1,
            name: 1,
            carType: 1,
            category: 1,
            imageUrl: 1,
            rentPrice: 1,
            pricePerDay: 1,
            transmission: 1,
            fuelSystem: 1,
            fuelType: 1,
            year: 1,
            seatCapacity: 1,
            seats: 1,
            location: 1,
            status: 1,
          },
        }
      )
      .toArray();
    res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
    res.send({ success: true, data: vehicles });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.get("/api/my-cars", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const vehiclesCollection = db.collection("vehicles");
    const email = req.user?.email;
    let query = {};

    if (email) {
      query = {
        $or: [{ userEmail: email }, { email: email }, { "user.email": email }],
      };
    }

    const vehicles = await vehiclesCollection.find(query).toArray();
    res.send({ success: true, data: vehicles, count: vehicles.length });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.get("/api/vehicles/:id", async (req, res) => {
  try {
    const db = await getDb();
    const vehiclesCollection = db.collection("vehicles");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid vehicle ID format",
      });
    }

    const query = { _id: new ObjectId(id) };
    const vehicle = await vehiclesCollection.findOne(query);

    if (!vehicle) {
      return res.status(404).send({
        success: false,
        message: "Vehicle not found!",
      });
    }

    res.send({ success: true, data: vehicle });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.post("/api/vehicles", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const vehiclesCollection = db.collection("vehicles");
    const vehicleData = req.body;
    vehicleData.createdAt = new Date();

    const result = await vehiclesCollection.insertOne(vehicleData);

    res.status(201).send({
      success: true,
      message: "Vehicle added successfully!",
      data: result,
    });
  } catch (err) {
    res.status(500).send({
      success: false,
      message: err.message,
    });
  }
});

app.put("/api/vehicles/:id", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const vehiclesCollection = db.collection("vehicles");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid vehicle ID format",
      });
    }

    const existing = await vehiclesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existing) {
      return res.status(404).send({
        success: false,
        message: "Vehicle not found!",
      });
    }

    const ownerEmail = existing.userEmail || existing.email || existing.user?.email;
    if (
      !ownerEmail ||
      !req.user?.email ||
      ownerEmail.toLowerCase() !== req.user.email.toLowerCase()
    ) {
      return res.status(403).send({
        success: false,
        message: "You don't have permission to update this vehicle!",
      });
    }

    const updatedData = req.body;
    delete updatedData._id;

    const filter = { _id: new ObjectId(id) };
    const updateDoc = {
      $set: updatedData,
    };

    const result = await vehiclesCollection.updateOne(filter, updateDoc);
    if (result.modifiedCount > 0) {
      res.send({ success: true, message: "Vehicle updated successfully!" });
    } else {
      res.status(400).send({ success: false, message: "No changes made." });
    }
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.delete("/api/vehicles/:id", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const vehiclesCollection = db.collection("vehicles");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid vehicle ID format",
      });
    }

    const existing = await vehiclesCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!existing) {
      return res.status(404).send({
        success: false,
        message: "Vehicle not found!",
      });
    }

    const ownerEmail = existing.userEmail || existing.email || existing.user?.email;
    if (
      !ownerEmail ||
      !req.user?.email ||
      ownerEmail.toLowerCase() !== req.user.email.toLowerCase()
    ) {
      return res.status(403).send({
        success: false,
        message: "You don't have permission to delete this vehicle!",
      });
    }

    const query = { _id: new ObjectId(id) };
    const result = await vehiclesCollection.deleteOne(query);

    if (result.deletedCount === 1) {
      res.send({ success: true, message: "Vehicle deleted successfully!" });
    } else {
      res.status(404).send({ success: false, message: "Vehicle not found!" });
    }
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.get("/api/bookings", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const bookingsCollection = db.collection("bookings");
    const email = req.user?.email;
    let query = {};

    if (email) {
      query = {
        $or: [{ userEmail: email }, { email: email }, { "user.email": email }],
      };
    }

    const bookings = await bookingsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    res.send({ success: true, data: bookings });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.get("/api/my-bookings", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const bookingsCollection = db.collection("bookings");
    const email = req.user?.email;
    let query = {};

    if (email) {
      query = {
        $or: [{ userEmail: email }, { email: email }, { "user.email": email }],
      };
    }

    const bookings = await bookingsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    res.send({ success: true, data: bookings, count: bookings.length });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.get("/api/bookings/:id", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const bookingsCollection = db.collection("bookings");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid booking ID format",
      });
    }

    const booking = await bookingsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!booking) {
      return res.status(404).send({
        success: false,
        message: "Booking not found!",
      });
    }

    const ownerEmail = booking.userEmail || booking.email || booking.user?.email;
    if (
      !ownerEmail ||
      !req.user?.email ||
      ownerEmail.toLowerCase() !== req.user.email.toLowerCase()
    ) {
      return res.status(403).send({
        success: false,
        message: "You don't have permission to view this booking!",
      });
    }

    res.send({ success: true, data: booking });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.post("/api/bookings", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const bookingsCollection = db.collection("bookings");
    const vehiclesCollection = db.collection("vehicles");
    const bookingData = req.body;

    const userEmail = req.user?.email;
    const vehicleId = bookingData.vehicleId;

    if (!userEmail) {
      return res.status(401).send({
        success: false,
        message: "Unauthorized! Please log in first.",
      });
    }

    if (!vehicleId) {
      return res.status(400).send({
        success: false,
        message: "Vehicle ID is required for creating a booking!",
      });
    }

    let vehicleQuery;
    if (ObjectId.isValid(vehicleId)) {
      vehicleQuery = { _id: new ObjectId(vehicleId) };
    } else {
      vehicleQuery = { $or: [{ id: vehicleId }, { vehicleId }] };
    }

    const vehicle = await vehiclesCollection.findOne(vehicleQuery);

    if (!vehicle) {
      return res.status(404).send({
        success: false,
        message: "Vehicle not found!",
      });
    }

    const vehicleStatus = (vehicle.status || "").toLowerCase();
    const isAvailable =
      vehicleStatus === "available immediately" || vehicleStatus === "available";

    if (!isAvailable) {
      return res.status(409).send({
        success: false,
        message: "This vehicle is not available for booking right now.",
      });
    }

    const pickUpDate = bookingData.pickUpDate;
    const dropOffDate = bookingData.dropOffDate;

    if (!pickUpDate || !dropOffDate) {
      return res.status(400).send({
        success: false,
        message: "Pick-up and drop-off dates are required for booking!",
      });
    }

    const conflict = await bookingsCollection.findOne({
      vehicleId,
      status: { $in: ["CONFIRMED", "PENDING"] },
      pickUpDate: { $lte: dropOffDate },
      dropOffDate: { $gte: pickUpDate },
    });

    if (conflict) {
      return res.status(409).send({
        success: false,
        message: "This vehicle is already booked during your selected dates!",
      });
    }

    bookingData.userEmail = userEmail;
    bookingData.vehicleId = vehicleId;
    bookingData.createdAt = new Date();
    bookingData.status = bookingData.status || "CONFIRMED";

    const result = await bookingsCollection.insertOne(bookingData);

    if (vehicle._id && ObjectId.isValid(vehicle._id)) {
      await vehiclesCollection.updateOne(
        { _id: new ObjectId(vehicle._id) },
        { $set: { status: "Booked" } }
      );
    }

    res.status(201).send({
      success: true,
      message: "Booking created successfully!",
      data: result,
    });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.delete("/api/bookings/:id", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const bookingsCollection = db.collection("bookings");
    const vehiclesCollection = db.collection("vehicles");
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid booking ID format",
      });
    }

    const booking = await bookingsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!booking) {
      return res.status(404).send({
        success: false,
        message: "Booking not found!",
      });
    }

    const ownerEmail = booking.userEmail || booking.email || booking.user?.email;
    if (
      !ownerEmail ||
      !req.user?.email ||
      ownerEmail.toLowerCase() !== req.user.email.toLowerCase()
    ) {
      return res.status(403).send({
        success: false,
        message: "You can't cancel someone else's booking!",
      });
    }

    const result = await bookingsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 1) {
      const vehicleId = booking.vehicleId;
      if (vehicleId) {
        const activeBooking = await bookingsCollection.findOne({
          vehicleId,
          status: { $in: ["CONFIRMED", "PENDING"] },
          _id: { $ne: new ObjectId(id) },
        });

        if (!activeBooking) {
          if (ObjectId.isValid(vehicleId)) {
            await vehiclesCollection.updateOne(
              { _id: new ObjectId(vehicleId) },
              { $set: { status: "Available Immediately" } }
            );
          } else {
            await vehiclesCollection.updateOne(
              { $or: [{ id: vehicleId }, { vehicleId }] },
              { $set: { status: "Available Immediately" } }
            );
          }
        }
      }

      res.send({
        success: true,
        message: "Booking cancelled successfully!",
      });
    } else {
      res.status(404).send({
        success: false,
        message: "Booking not found!",
      });
    }
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

app.post("/api/contact", async (req, res) => {
  try {
    const db = await getDb();
    const contactsCollection = db.collection("contacts");
    const { name, email, subject, message } = req.body || {};

    if (!name || !email || !subject || !message) {
      return res.status(400).send({
        success: false,
        message: "All fields (name, email, subject, message) are required!",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email))) {
      return res.status(400).send({
        success: false,
        message: "Please provide a valid email address!",
      });
    }

    const result = await contactsCollection.insertOne({
      name: String(name),
      email: String(email),
      subject: String(subject),
      message: String(message),
      status: "NEW",
      createdAt: new Date(),
    });

    res.set("Cache-Control", "no-store");
    res.status(201).send({
      success: true,
      message: "Message sent successfully!",
      data: { id: result.insertedId },
    });
  } catch (err) {
    res.status(500).send({ success: false, message: err.message });
  }
});

const port = process.env.PORT || 8080;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`DriveFleet Server is running on http://localhost:${port}`);
  });
}

module.exports = app;