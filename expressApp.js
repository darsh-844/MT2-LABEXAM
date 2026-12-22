import express from "express";

const app = express();
const PORT = 4000;
const STORE_NAME = "Neighbourhood Grocery Store";
const STORE_HOURS = "Monday to Saturday: 8:00 AM - 9:00 PM; Sunday: 9:00 AM - 1:00 PM";

app.use(express.json());

let items = [
  { id: 1, name: "Basmati Rice", category: "Grains", unit: "1 kg", price: 120, stock: 50 },
  { id: 2, name: "Toor Dal", category: "Pulses", unit: "1 kg", price: 160, stock: 0 },
  { id: 3, name: "Butter", category: "Dairy", unit: "100 g", price: 56, stock: 30 }
];

const isPositiveNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isNonNegativeNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const requiredFields = ["id", "name", "category", "unit", "price", "stock"];

function validateNewItem(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object";
  }

  const missing = requiredFields.filter(
    (field) => body[field] === undefined || body[field] === null || body[field] === ""
  );
  if (missing.length) {
    return `Missing required field(s): ${missing.join(", ")}`;
  }
  if (!Number.isInteger(body.id) || body.id <= 0) {
    return "id must be a positive integer";
  }
  if (typeof body.name !== "string" || typeof body.category !== "string" ||
    typeof body.unit !== "string" || !body.name.trim() ||
    !body.category.trim() || !body.unit.trim()) {
    return "name, category and unit must be non-empty strings";
  }
  if (!isPositiveNumber(body.price)) {
    return "price must be a positive number";
  }
  if (!isNonNegativeNumber(body.stock)) {
    return "stock must be a non-negative number";
  }
  return null;
}

app.get("/", (_req, res) => {
  res.status(200).type("html").send(`
    <!doctype html>
    <html lang="en">
      <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${STORE_NAME}</title>
      </head>
      <body>
        <h1>Welcome to ${STORE_NAME}!</h1>
        <p>Fresh groceries and everyday essentials at your neighbourhood store.</p>
        <p><a href="/timings">View store timings</a> | <a href="/items">View items (JSON)</a></p>
      </body>
    </html>
  `);
});

app.get("/timings", (_req, res) => {
  res.status(200).type("html").send(`
    <!doctype html>
    <html lang="en">
      <head><meta charset="UTF-8"><title>Store Timings</title></head>
      <body>
        <h1>${STORE_NAME}</h1>
        <h2>Opening Hours</h2>
        <p>${STORE_HOURS}</p>
        <a href="/">Back to home</a>
      </body>
    </html>
  `);
});

app.get("/items", (_req, res) => {
  res.status(200).json(items);
});

app.get("/items/low-stock", (_req, res) => {
  const lowStockItems = items.filter((item) => item.stock < 10);
  res.status(200).json(lowStockItems);
});

app.get("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((entry) => entry.id === id);

  if (!Number.isInteger(id) || !item) {
    return res.status(404).json({ message: "Item not found" });
  }
  return res.status(200).json(item);
});

app.post("/items", (req, res) => {
  const validationError = validateNewItem(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  if (items.some((item) => item.id === req.body.id)) {
    return res.status(409).json({ message: "An item with this id already exists" });
  }

  const newItem = {
    id: req.body.id,
    name: req.body.name.trim(),
    category: req.body.category.trim(),
    unit: req.body.unit.trim(),
    price: req.body.price,
    stock: req.body.stock
  };

  items.push(newItem);
  return res.status(201).json({
    message: "Item added successfully",
    item: newItem
  });
});


app.put("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((entry) => entry.id === id);

  if (!Number.isInteger(id) || !item) {
    return res.status(404).json({ message: "Item not found" });
  }
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ message: "Request body must be a JSON object" });
  }

  const allowedFields = ["name", "category", "unit", "price", "stock"];
  const suppliedFields = Object.keys(req.body);
  if (suppliedFields.length === 0) {
    return res.status(400).json({ message: "Provide at least one field to update" });
  }
  if (suppliedFields.some((field) => !allowedFields.includes(field))) {
    return res.status(400).json({ message: "Only name, category, unit, price and stock can be updated; id cannot be changed" });
  }

  const updated = { ...item, ...req.body, id: item.id };
  if (("name" in req.body && (typeof updated.name !== "string" || !updated.name.trim())) ||
    ("category" in req.body && (typeof updated.category !== "string" || !updated.category.trim())) ||
    ("unit" in req.body && (typeof updated.unit !== "string" || !updated.unit.trim()))) {
    return res.status(400).json({ message: "name, category and unit must be non-empty strings" });
  }
  if ("price" in req.body && !isPositiveNumber(updated.price)) {
    return res.status(400).json({ message: "price must be a positive number" });
  }
  if ("stock" in req.body && !isNonNegativeNumber(updated.stock)) {
    return res.status(400).json({ message: "stock must be a non-negative number" });
  }

  if (typeof updated.name === "string") updated.name = updated.name.trim();
  if (typeof updated.category === "string") updated.category = updated.category.trim();
  if (typeof updated.unit === "string") updated.unit = updated.unit.trim();

  Object.assign(item, updated);
  return res.status(200).json({ message: "Item updated successfully", item });
});

app.delete("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = items.findIndex((entry) => entry.id === id);

  if (!Number.isInteger(id) || index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }

  const [deletedItem] = items.splice(index, 1);
  return res.status(200).json({
    message: "Item deleted successfully",
    item: deletedItem
  });
  
});


app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
