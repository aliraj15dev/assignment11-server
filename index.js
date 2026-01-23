require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

// const admin = require("firebase-admin");

// const decoded = Buffer.from(process.env.FB_SERVICE_KEY, 'base64').toString('utf8')
// const serviceAccount = JSON.parse(decoded);

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount)
// });

//? Middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PW}@cluster0.7suxelv.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// admin.initializeApp({
//   credential: admin.credential.applicationDefault()
// });

// const verifyFBToken = async (req, res, next) => {
//     const token = req.headers.authorization;

//     if (!token) {
//         return res.status(401).send({ message: 'unauthorized access' })
//     }

//     try {
//         const idToken = token.split(' ')[1];
//         const decoded = await admin.auth().verifyIdToken(idToken);
//         console.log('decoded in the token', decoded);
//         req.decoded_email = decoded.email;
//         next();
//     }
//     catch (err) {
//         return res.status(401).send({ message: 'unauthorized access' })
//     }
// }

app.get("/", (req, res) => {
  res.send("LocalChefBazaar Server is Working");
});

async function run() {
  try {
    await client.connect();

    const myDB = client.db("LocalChefBazaar");
    const dailyMeals = myDB.collection("DailyMeals");
    const reviews = myDB.collection("reviews");
    const favorites = myDB.collection("favorites");
    const orders = myDB.collection("order_collection");
    const users = myDB.collection("users");

    app.get("/dailymeals", async (req, res) => {
      const cursor = dailyMeals.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    app.get("/dailymeals/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await dailyMeals.findOne(query);
      res.send(result);
    });

    app.get("/reviews", async (req, res) => {
      const cursor = reviews.find();
      const result = await cursor.limit(6).toArray();
      res.send(result);
    });

    app.get("/reviews/:foodId", async (req, res) => {
      const foodId = req.params.foodId;

      const query = { foodId };
      const result = await reviews.find(query).toArray();

      res.send(result);
    });

    app.get("/orders", async (req, res) => {
      const result = await orders.find().sort({ orderTime: -1 }).toArray();
      res.send(result);
    });

    app.get("/orders2", async (req, res) => {
      const result = await orders.find().sort({ orderTime: -1 }).toArray();
      res.send(result);
    });

    app.post("/reviews", async (req, res) => {
      const reviewData = req.body;

      const result = await reviews.insertOne(reviewData);
      res.send(result);
    });

    app.get("/favourite-meals", async (req, res) => {
      const cursor = favorites.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.post("/favorites", async (req, res) => {
      const favoriteData = req.body;

      const query = {
        userEmail: favoriteData.userEmail,
        mealId: favoriteData.mealId,
      };

      const alreadyAdded = await favorites.findOne(query);

      if (alreadyAdded) {
        return res.send({ message: "Already Added" });
      }

      const result = await favorites.insertOne(favoriteData);
      res.send(result);
    });

    app.post("/orders", async (req, res) => {
      const orderData = req.body;
      const result = await orders.insertOne(orderData);
      res.send(result);
    });

    app.get("/users", async (req, res) => {
      const cursor = users.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // app.post("/users", async (req, res) => {
    //   const user = req.body;
    //   user.role = "user";
    //   user.address = 'Dhaka'
    //   user.createdAt = new Date();

    //   const email = user.email;
    //   const userExist = await users.findOne({ email });

    //   if (userExist) {
    //     return res.send({ message: "User Exist" });
    //   }

    //   const result = await users.insertOne(user);
    //   res.send(result);
    // });

    app.post("/users", async (req, res) => {
      const user = req.body;

      const exists = await usersCollection.findOne({ email: user.email });
      if (exists) {
        return res.send({ message: "User already exists" });
      }

      const result = await usersCollection.insertOne(user);
      res.send(result);
    });

    app.get("/users/:email/role", async (req, res) => {
      const email = req.params.email;
      const query = { email };
      const user = await users.findOne(query);
      res.send({ role: user?.role || "user" });
    });

    app.patch("/users/:id", async (req, res) => {
      const id = req.params.id;
      const roleInfo = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          role: roleInfo.role,
        },
      };
      const result = await users.updateOne(query, update);
      res.send(result);
    });
  } finally {
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server in running on port: ${port}`);
});
