require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Restaurant = require("./models/Restaurant");
const Table = require("./models/Table");
const MenuCategory = require("./models/MenuCategory");
const MenuItem = require("./models/MenuItem");
const Booking = require("./models/Booking");
const Order = require("./models/Order");

const seedDemoData = async () => {
  try {
    await connectDB();
    console.log("Connected to MongoDB. Starting database seed...");

    const hashedPassword = await bcrypt.hash("password123", 10);

    // 1. Create or Find Super Admin
    let admin = await User.findOne({ email: "admin@restaurant.com" });
    if (!admin) {
      admin = await User.create({
        fullName: "Super Admin",
        email: "admin@restaurant.com",
        phone: "9999999999",
        password: hashedPassword,
        role: "SUPER_ADMIN",
        isVerified: true,
        isActive: true,
      });
      console.log("✅ Super Admin created: admin@restaurant.com");
    } else {
      admin.role = "SUPER_ADMIN";
      admin.password = hashedPassword;
      await admin.save();
      console.log("ℹ️ Super Admin updated: admin@restaurant.com");
    }

    // 2. Create or Find Restaurant Owner
    let owner = await User.findOne({ email: "owner@spicediner.com" });
    if (!owner) {
      owner = await User.create({
        fullName: "Chef Rajesh Sharma",
        email: "owner@spicediner.com",
        phone: "9876543210",
        password: hashedPassword,
        role: "RESTAURANT_OWNER",
        isVerified: true,
        isActive: true,
      });
      console.log("✅ Restaurant Owner created: owner@spicediner.com");
    } else {
      owner.role = "RESTAURANT_OWNER";
      owner.password = hashedPassword;
      await owner.save();
    }

    // 3. Create or Find Customer
    let customer = await User.findOne({ email: "customer@gmail.com" });
    if (!customer) {
      customer = await User.create({
        fullName: "Aarav Patel",
        email: "customer@gmail.com",
        phone: "9812345678",
        password: hashedPassword,
        role: "CUSTOMER",
        isVerified: true,
        isActive: true,
      });
      console.log("✅ Customer created: customer@gmail.com");
    }

    // 4. Create Approved Restaurant
    let restaurant = await Restaurant.findOne({ name: "The Grand Spice Bistro" });
    if (!restaurant) {
      restaurant = await Restaurant.create({
        name: "The Grand Spice Bistro",
        description: "An authentic royal Indian dining sanctuary offering aromatic delicacies, clay tandoor specials, and an exquisite heritage ambiance.",
        address: "Block A, Inner Circle, Connaught Place",
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        cuisine: "North Indian",
        images: ["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"],
        owner: owner._id,
        approvalStatus: "APPROVED",
        approvedAt: new Date(),
        approvedBy: admin._id,
        isActive: true,
      });
      owner.restaurantId = restaurant._id;
      await owner.save();
      console.log("✅ Approved Restaurant created: The Grand Spice Bistro");
    }

    // 5. Create Pending Restaurant (to showcase Admin Approvals!)
    let pendingOwner = await User.findOne({ email: "pendingowner@cafe.com" });
    if (!pendingOwner) {
      pendingOwner = await User.create({
        fullName: "Vikram Malhotra",
        email: "pendingowner@cafe.com",
        phone: "9123456780",
        password: hashedPassword,
        role: "RESTAURANT_OWNER",
        isVerified: true,
        isActive: true,
      });
    }

    let pendingRestaurant = await Restaurant.findOne({ name: "Urban Brew & Roastery" });
    if (!pendingRestaurant) {
      pendingRestaurant = await Restaurant.create({
        name: "Urban Brew & Roastery",
        description: "Artisanal espresso coffee, freshly baked sourdough pastries, and cozy study nook seating.",
        address: "Lane 5, Koregaon Park",
        city: "Pune",
        state: "Maharashtra",
        country: "India",
        cuisine: "Cafe & Bakery",
        images: ["https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80"],
        owner: pendingOwner._id,
        approvalStatus: "PENDING",
        isActive: true,
      });
      console.log("✅ Pending Restaurant created for Admin Approval showcase: Urban Brew & Roastery");
    }

    // 6. Create Tables for Restaurant
    const existingTables = await Table.find({ restaurantId: restaurant._id });
    let table1;
    if (existingTables.length === 0) {
      table1 = await Table.create({
        restaurantId: restaurant._id,
        tableNumber: "T-1",
        capacity: 4,
        floor: "Ground Floor - Window",
        status: "AVAILABLE",
        isActive: true,
      });
      await Table.create({
        restaurantId: restaurant._id,
        tableNumber: "T-2",
        capacity: 2,
        floor: "Terrace Garden",
        status: "AVAILABLE",
        isActive: true,
      });
      await Table.create({
        restaurantId: restaurant._id,
        tableNumber: "T-3",
        capacity: 6,
        floor: "Main Dining Hall",
        status: "AVAILABLE",
        isActive: true,
      });
      console.log("✅ Tables created for restaurant");
    } else {
      table1 = existingTables[0];
    }

    // 7. Create Menu Categories
    let starterCat = await MenuCategory.findOne({ restaurantId: restaurant._id, categoryName: "Starters & Tandoor" });
    if (!starterCat) {
      starterCat = await MenuCategory.create({
        restaurantId: restaurant._id,
        categoryName: "Starters & Tandoor",
        description: "Freshly roasted clay oven appetizers",
        displayOrder: 1,
      });
    }

    let mainCat = await MenuCategory.findOne({ restaurantId: restaurant._id, categoryName: "Royal Main Course" });
    if (!mainCat) {
      mainCat = await MenuCategory.create({
        restaurantId: restaurant._id,
        categoryName: "Royal Main Course",
        description: "Rich gravies prepared with authentic fragrant spices",
        displayOrder: 2,
      });
    }

    // 8. Create Menu Items
    const existingItems = await MenuItem.find({ restaurantId: restaurant._id });
    if (existingItems.length === 0) {
      await MenuItem.create({
        restaurantId: restaurant._id,
        categoryId: starterCat._id,
        itemName: "Paneer Tikka Angara",
        price: 290,
        isVeg: true,
        description: "Charcoal grilled cottage cheese chunks infused with royal saffron & curd marinade",
        preparationTime: 20,
        isAvailable: true,
      });

      await MenuItem.create({
        restaurantId: restaurant._id,
        categoryId: starterCat._id,
        itemName: "Murgh Malai Tikka",
        price: 360,
        isVeg: false,
        description: "Tender chicken fillets marinated in rich cream, cashew paste, and mild herbs",
        preparationTime: 25,
        isAvailable: true,
      });

      await MenuItem.create({
        restaurantId: restaurant._id,
        categoryId: mainCat._id,
        itemName: "Dal Makhani Grand",
        price: 260,
        isVeg: true,
        description: "Black urad lentils slow-cooked overnight over live charcoal with churned butter",
        preparationTime: 15,
        isAvailable: true,
      });

      await MenuItem.create({
        restaurantId: restaurant._id,
        categoryId: mainCat._id,
        itemName: "Butter Chicken Aslam",
        price: 390,
        isVeg: false,
        description: "Boneless chicken roasted in tandoor and immersed in a buttery makhani gravy",
        preparationTime: 25,
        isAvailable: true,
      });
      console.log("✅ Menu items created");
    }

    // 9. Create a Sample Reservation
    const existingBooking = await Booking.findOne({ restaurantId: restaurant._id });
    if (!existingBooking && table1) {
      await Booking.create({
        restaurantId: restaurant._id,
        tableId: table1._id,
        customerId: customer._id,
        bookingCode: "BK-" + Math.floor(100000 + Math.random() * 900000),
        bookingDate: new Date(),
        bookingTime: "20:00",
        guests: 4,
        bookingStatus: "CONFIRMED",
        specialRequest: "Anniversary dinner - quiet table requested",
        isActive: true,
      });
      console.log("✅ Sample reservation created");
    }

    console.log("==========================================");
    console.log("🎉 DEMO DATA SEEDED SUCCESSFULLY!");
    console.log("==========================================");
    console.log("Admin Account:   admin@restaurant.com   | password123");
    console.log("Owner Account:   owner@spicediner.com   | password123");
    console.log("Customer Account: customer@gmail.com    | password123");
    console.log("==========================================");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
};

seedDemoData();
