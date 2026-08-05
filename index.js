const dns = require("node:dns");
const express = require("express");
const dotenv = require("dotenv");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
const helmet = require("helmet");
const { toNodeHandler } = require("better-auth/node");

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

// 1. Helmet configuration (Allow Cross-Origin requests)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// 2. CORS Policy
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  })
);

// 3. Body Parser (Important to place before auth and routes)
app.use(express.json());

// 4. Better Auth Middleware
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

    const db = client.db(dbName);
    const vehiclesCollection = db.collection("vehicles");
    const brandCollection = db.collection("brands");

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
        const vehicles = await vehiclesCollection.find({}).toArray();
        res.send({ success: true, data: vehicles });
      } catch (err) {
        res.status(500).send({ success: false, message: err.message });
      }
    });

    app.post("/api/vehicles", async (req, res) => {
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

    app.delete("/api/vehicles/:id", async (req, res) => {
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

    await client.db("admin").command({ ping: 1 });
    console.log(
      `Pinged deployment. Successfully connected to MongoDB Database: "${dbName}"`
    );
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