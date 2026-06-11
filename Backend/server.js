const express = require("express");
const fs = require("fs");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

// ==================== FILE PATHS ====================
const USERS_FILE = "./data/users.json";
const ORDERS_FILE = "./data/orders.json";
const ADMIN_FILE = "./data/admin.json";
const REVIEWS_FILE = "./data/reviews.json";

// ==================== MIDDLEWARE ====================
app.use(cors());
app.use(bodyParser.json());

// ✅ Serve frontend files
app.use(express.static("public"));
// ==================== CUSTOMER MODULE ====================

// ✅ Register
app.post("/register", (req, res) => {
  const { name, email, phone, password, address } = req.body;

  if (!name || !email || !phone || !password || !address) {
    return res.status(400).json({ message: "All fields are required" });
  }

  let users = [];
  if (fs.existsSync(USERS_FILE)) {
    users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  }

  const exists = users.find((u) => u.email === email);
  if (exists) return res.status(400).json({ message: "Email already registered" });

  users.push({ name, email, phone, password, address });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  res.json({ message: "Registration successful!" });
});


app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) return res.status(400).json({ message: "Invalid credentials" });
  res.json({ message: "Login successful", user });
});


app.get("/profile/:email", (req, res) => {
  const email = req.params.email;
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  const user = users.find((u) => u.email === email);

  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});


app.put("/profile/:email", (req, res) => {
  const email = req.params.email;
  const { name, phone, address } = req.body;

  let users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  const index = users.findIndex((u) => u.email === email);

  if (index === -1) return res.status(404).json({ message: "User not found" });

  users[index].name = name;
  users[index].phone = phone;
  users[index].address = address;

  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  res.json({ message: "Profile updated successfully!" });
});


app.post("/orders", (req, res) => {
  const { email, items, total, orderedOn } = req.body;

  if (!email || !items || items.length === 0) {
    return res.status(400).json({ message: "Invalid order data" });
  }

  let orders = [];
  if (fs.existsSync(ORDERS_FILE)) {
    orders = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
  }

  const orderId = Date.now();
  orders.push({ orderId, email, items, total, orderedOn });
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));

  res.json({ message: "Order placed successfully!", orderId });
});


app.get("/orders/:email", (req, res) => {
  const email = req.params.email;
  if (!fs.existsSync(ORDERS_FILE)) return res.json([]);

  const orders = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
  const userOrders = orders.filter(o => o.email === email);
  res.json(userOrders);
});


app.post("/reviews", (req, res) => {
  const { email, dish, rating, comment, date } = req.body;

  if (!email || !dish || !rating || !comment) {
    return res.status(400).json({ message: "All fields are required" });
  }

  let reviews = [];
  if (fs.existsSync(REVIEWS_FILE)) {
    reviews = JSON.parse(fs.readFileSync(REVIEWS_FILE, "utf8"));
  }

  const newReview = {
    id: Date.now(),
    email,
    dish,
    rating,
    comment,
    date
  };

  reviews.push(newReview);
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2));

  res.json({ message: "Review submitted successfully!" });
});


app.post("/admin/login", (req, res) => {
  const { email, password } = req.body;

  if (!fs.existsSync(ADMIN_FILE)) {
    return res.status(404).json({ message: "Admin data file not found" });
  }

  const admins = JSON.parse(fs.readFileSync(ADMIN_FILE, "utf8"));
  const admin = admins.find(a => a.email === email && a.password === password);

  if (!admin) {
    return res.status(401).json({ message: "Invalid admin credentials" });
  }
  res.json({
    message: "✅ Admin login successful",
    admin: {
      id: admin.id,
      username: admin.username,
      fullname: admin.fullname,
      email: admin.email
    }
  });
});


app.get("/admin/users", (req, res) => {
  if (!fs.existsSync(USERS_FILE)) return res.json([]);
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  res.json(users);
});


app.get("/admin/orders", (req, res) => {
  if (!fs.existsSync(ORDERS_FILE)) return res.json([]);
  const orders = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
  res.json(orders);
});




app.get("/admin/reviews", (req, res) => {
  try {
    const reviews = JSON.parse(fs.readFileSync(REVIEWS_FILE, "utf-8"));
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: "Error reading reviews file" });
  }
});

app.get("/admin/users", (req, res) => {
  if (!fs.existsSync(USERS_FILE)) return res.json([]);
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  res.json(users);
});


app.delete("/admin/users/:email", (req, res) => {
  const email = decodeURIComponent(req.params.email); 

  if (!fs.existsSync(USERS_FILE)) {
    return res.status(404).json({ message: "Users file not found" });
  }

  let users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  const index = users.findIndex(u => u.email === email);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users.splice(index, 1);
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  res.json({ message: "User deleted successfully!" });
});


app.get("/admin/profile/:email", (req, res) => {
  const email = req.params.email;
  if (!fs.existsSync(ADMIN_FILE)) return res.status(404).json({ message: "Admin file not found" });

  const admins = JSON.parse(fs.readFileSync(ADMIN_FILE, "utf8"));
  const admin = admins.find(a => a.email === email);

  if (!admin) return res.status(404).json({ message: "Admin not found" });
  res.json(admin);
});


app.put("/admin/profile/:email", (req, res) => {
  const { email } = req.params;
  const { fullname, username, password } = req.body;

  fs.readFile(ADMIN_FILE, "utf8", (err, data) => {
    if (err) return res.status(500).json({ message: "Failed to read admin data." });

    let admins = JSON.parse(data);
    const index = admins.findIndex(a => a.email === email);

    if (index === -1) return res.status(404).json({ message: "Admin not found." });

    admins[index].fullname = fullname;
    admins[index].username = username;
    admins[index].password = password;

    fs.writeFile(ADMIN_FILE, JSON.stringify(admins, null, 2), (err) => {
      if (err) return res.status(500).json({ message: "Error saving admin data." });
      res.json({ message: "Profile updated successfully!" });
    });
  });
});



app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
