import cron from "node-cron";
import Inventory from "../models/inventory.model.js";
import sendEmail from "../utils/sendEmail.js";

const checkLowStock = cron.schedule("0 * * * *", async () => {
const inventoryItems = await Inventory.find();
const lowStockItems = inventoryItems.filter(
    (item) => item.quantity <= item.lowStockThreshold
)
if (lowStockItems.length === 0) {
    return;n
}
const message = lowStockItems.map((item) => {
    return `${item.name} - Available: ${item.quantity}, Threshold: ${item.lowStockThreshold}`;
}).join("\n");

await sendEmail({
    email: process.env.ADMIN_EMAIL,
    subject: "Low Stock Alert - Pizza Delivery",
    message
});
});

export default checkLowStock;