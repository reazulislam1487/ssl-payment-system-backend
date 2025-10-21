import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { MongoClient, ObjectId, ServerApiVersion } from "mongodb";
import axios from "axios";

dotenv.config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.8mkbsqo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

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
    const db = client.db("SSLCommerz");
    const paymentsCollection = db.collection("payments");

    // Example route
    app.get("/", (req, res) => {
      res.send("Hello!");
    });
    // All Routes

    // Create Post
    app.post("/initiate-payment", async (req, res) => {
      const payments = req.body;
      console.log(payments);
      const tran_id = new ObjectId().toLocaleString();
      const initiate = {
        store_id: process.env.STORE_ID,
        store_passwd: process.env.STORE_PASS,
        total_amount: payments.amount,
        currency: "BDT",
        tran_id,
        success_url: "http://localhost:5173/success",
        fail_url: "http://localhost:5173/fail",
        cancel_url: "http://localhost:5173/cancel",
        ipn_url: "http://localhost:5173/ipn",
        shipping_method: "Courier",
        product_name: "Computer.",
        product_category: "Electronic",
        product_profile: "general",
        cus_name: payments.name,
        cus_email: payments.email,
        cus_add1: "Dhaka",
        cus_add2: "Dhaka",
        cus_city: "Dhaka",
        cus_state: "Dhaka",
        cus_postcode: "1000",
        cus_country: "Bangladesh",
        cus_phone: "01711111111",
        cus_fax: "01711111111",
        ship_name: "Customer Name",
        ship_add1: "Dhaka",
        ship_add2: "Dhaka",
        ship_city: "Dhaka",
        ship_state: "Dhaka",
        ship_postcode: 1000,
        ship_country: "Bangladesh",
      };
      try {
        const isInitialData = await axios({
          url: "https://sandbox.sslcommerz.com/gwprocess/v4/api.php",
          method: "POST",
          data: initiate,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        });
        const GatewayPageURL = isInitialData?.data?.GatewayPageURL;
        res.json({ url: GatewayPageURL });
      } catch (err) {
        console.log(err);
      }
    });
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err);
  }
}

run().catch(console.dir);

// Server Listen
app.listen(PORT, () => {
  console.log("🚀 Server running on port", PORT);
});
