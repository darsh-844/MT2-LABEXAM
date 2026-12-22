use("groceryDB");

db.items.insertMany([
  { id: 1, name: "Basmati Rice", category: "Grains", unit: "1 kg", price: 120, stock: 50 },
  { id: 2, name: "Toor Dal", category: "Pulses", unit: "1 kg", price: 160, stock: 0 },
  { id: 3, name: "Butter", category: "Dairy", unit: "100 g", price: 56, stock: 30 },
  { id: 4, name: "Milk", category: "Dairy", unit: "1 litre", price: 62, stock: 25 },
  { id: 5, name: "Wheat Flour", category: "Grains", unit: "5 kg", price: 240, stock: 0 },
  { id: 6, name: "Sugar", category: "Staples", unit: "1 kg", price: 48, stock: 35 }
]);


db.items.insertOne({
  id: 7,
  name: "Paneer",
  category: "Dairy",
  unit: "200 g",
  price: 85,
  stock: 20
});

db.items.find({ category: "Dairy" });


db.items.find(
  { price: { $gte: 50, $lte: 130 } },
  { _id: 0, name: 1, price: 1 }
);



db.items.find({
  category: { $in: ["Grains", "Staples"] },
  stock: { $gte: 1 }
}).sort({ price: 1 });


db.items.updateMany(
  { category: "Dairy" },
  { $inc: { price: 3 } }
);


db.items.updateOne(
  { id: 4 },
  { $addToSet: { tags: "fresh" } }
);


db.items.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8,
        name: "Cooking Oil",
        category: "Staples",
        unit: "1 litre",
        price: 145,
        stock: 18
      }
    }
  },
  {
    updateOne: {
      filter: { id: 1 },
      update: { $inc: { stock: -5 } }
    }
  },
  {
    updateOne: {
      filter: { id: 50 },
      update: {
        $set: { id: 50, price: 99 },
        $setOnInsert: {
          name: "New Grocery Item",
          category: "Staples",
          unit: "1 unit",
          stock: 0
        }
      },
      upsert: true
    }
  },
  {
    deleteMany: {
      filter: { stock: 0 }
    }
  }
]);

db.items.find().sort({ id: 1 });
