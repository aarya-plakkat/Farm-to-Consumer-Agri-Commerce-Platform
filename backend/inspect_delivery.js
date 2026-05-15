const mongoose = require("mongoose");
const Deliveryman = require("./model/Deliveryman");
require("dotenv").config();

const URL2 = process.env.MONGODB_URL2;
const conn2 = mongoose.createConnection(URL2);

conn2.on("connected", async () => {
    console.log("Connected to DB2");

    // Use the same getDeliverymanModel logic or just register it manually
    const DeliverymanModel = conn2.model("Deliveryman", Deliveryman.schema);

    const email = "demodelivery@gmail.com";
    const user = await DeliverymanModel.findOne({ email });

    if (user) {
        console.log("Found user:", JSON.stringify(user, null, 2));
        console.log("Password field type:", typeof user.password);
    } else {
        console.log("User not found");
    }

    conn2.close();
});
