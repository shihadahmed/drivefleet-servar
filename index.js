const dns = require("node:dns");
const express = require("express");
const dotenv = require("dotenv");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
const helmet = require("helmet");
const { toNodeHandler } = require("better-auth/node");
const requireAuth = require("./lib/verifyToken");

dotenv.config();

dns.setDefaultResultOrder("ipv4first");
dns.setServers([
  process.env.PRIMARY_DNS || "8.8.8.8",
  process.env.SECONDARY_DNS || "8.8.4.4",
]);

const { auth } = require("./lib/auth");

const app = express();
const port = process.env.PORT || 8080;
const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
const dbName = process.env.DB_NAME || "drivefleet";

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: clientUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  })
);

app.use(express.json());

app.use("/api/auth", toNodeHandler(auth));

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    await client.db("admin").command({ ping: 1 });
    console.log(
      `Pinged deployment. Successfully connected to MongoDB Database: "${dbName}"`
    );

    const db = client.db(dbName);
    const vehiclesCollection = db.collection("vehicles");
    const brandCollection = db.collection("brands");
    const bookingsCollection = db.collection("bookings");

    app.get("/api/brands", async (req, res) => {
      try {
        const brands = await brandCollection.find({}).toArray();
        res.send({ success: true, data: brands });
      } catch (err) {
        res.status(500).send({ success: false, message: err.message });
      }
    });

    app.get("/api/vehicles", async (req, res) => {
      try {
        const email = req.query.email;
        let query = {};

        if (email) {
          query = {
            $or: [{ userEmail: email }, { email: email }, { "user.email": email }],
          };
        }

        const vehicles = await vehiclesCollection.find(query).toArray();
        res.send({ success: true, data: vehicles });
      } catch (err) {
        res.status(500).send({ success: false, message: err.message });
      }
    });

    app.get("/api/my-cars", async (req, res) => {
      try {
        const email = req.query.email;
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

    // Protected Route: Add Vehicle
    app.post("/api/vehicles", requireAuth, async (req, res) => {
      try {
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

    // Protected Route: Update Vehicle
    app.put("/api/vehicles/:id", requireAuth, async (req, res) => {
      try {
        const id = req.params.id;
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

    // Protected Route: Delete Vehicle
    app.delete("/api/vehicles/:id", requireAuth, async (req, res) => {
      try {
        const id = req.params.id;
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

    app.get("/api/bookings", async (req, res) => {
      try {
        const email = req.query.email;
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

    app.get("/api/my-bookings", async (req, res) => {
      try {
        const email = req.query.email;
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

    app.get("/api/bookings/:id", async (req, res) => {
      try {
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

        res.send({ success: true, data: booking });
      } catch (err) {
        res.status(500).send({ success: false, message: err.message });
      }
    });

    // Protected Route: Create Booking
    app.post("/api/bookings", requireAuth, async (req, res) => {
      try {
        const bookingData = req.body;

        if (!bookingData.userEmail) {
          return res.status(400).send({
            success: false,
            message: "User email is required for creating a booking!",
          });
        }

        bookingData.createdAt = new Date();
        bookingData.status = bookingData.status || "CONFIRMED";

        const result = await bookingsCollection.insertOne(bookingData);

        res.status(201).send({
          success: true,
          message: "Booking created successfully!",
          data: result,
        });
      } catch (err) {
        res.status(500).send({ success: false, message: err.message });
      }
    });

    // Protected Route: Delete Booking
    app.delete("/api/bookings/:id", requireAuth, async (req, res) => {
      try {
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
          return res.status(400).send({
            success: false,
            message: "Invalid booking ID format",
          });
        }

        const result = await bookingsCollection.deleteOne({
          _id: new ObjectId(id),
        });

        if (result.deletedCount === 1) {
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

  } catch (error) {
    console.error("MongoDB Connection Error:", error);
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("DriveFleet Server is Running...");
});

app.listen(port, () => {
  console.log(`DriveFleet server listening on port ${port}`);
});