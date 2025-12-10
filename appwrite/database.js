// appwrite/database.js
import { databases, IDs, ID, Query } from "./config"; // ✅ Import 'databases' (not 'db')

console.log("🔧 Database module loaded");
console.log("📦 databases object:", databases);
console.log("📊 IDs:", IDs);

// GET CURRENT USER'S PRODUCTS
// Add this function to your database.js file
export const getProductById = (id) => {
  console.log("🔍 Getting product by ID:", id);
  return databases.getDocument(IDs.database, IDs.products, id);
};
export const getCurrentUserProducts = (userId) => {
  console.log("📞 getCurrentUserProducts called for user:", userId);
  console.log("📁 Database:", IDs.database);
  console.log("📂 Collection:", IDs.products);
  
  if (!databases) {
    console.error("❌ ERROR: databases is undefined!");
    throw new Error("Appwrite databases service not initialized");
  }
  
  if (!userId) {
    console.error("❌ ERROR: userId is required");
    throw new Error("User ID is required to fetch products");
  }
  
  try {
    const result = databases.listDocuments(
      IDs.database, 
      IDs.products,
      [
        Query.equal('userId', userId)
      ]
    );
    
    console.log("✅ Products fetch initiated");
    return result;
  } catch (error) {
    console.error("❌ Error in getCurrentUserProducts:", error);
    console.error("❌ Error message:", error.message);
    throw error;
  }
};

// CREATE PRODUCT
export const addProduct = (data, user) => {
  console.log("➕ addProduct called");
  console.log("📝 Data:", data);
  console.log("👤 User:", user?.email);
  
  if (!databases) {
    console.error("❌ ERROR: databases is undefined!");
    throw new Error("Appwrite databases service not initialized");
  }
  
  if (!user || !user.$id) {
    console.error("❌ ERROR: User is required");
    throw new Error("User must be logged in to add product");
  }
  
  const productData = {
    name: data.name,
    price: Number(data.price),
    stock: Number(data.stock),
    description: data.description || "",
    userId: user.$id,
    userEmail: user.email
  };
  
  console.log("📤 Creating product:", productData);
  
  try {
    const result = databases.createDocument(
      IDs.database, 
      IDs.products, 
      ID.unique(), 
      productData
    );
    
    console.log("✅ Product created successfully");
    return result;
  } catch (error) {
    console.error("❌ Error creating product:", error);
    throw error;
  }
};

// DELETE PRODUCT
export const deleteProduct = (id) => {
  console.log("🗑️ Deleting product:", id);
  
  if (!databases) {
    throw new Error("Appwrite databases service not initialized");
  }
  
  return databases.deleteDocument(IDs.database, IDs.products, id);
};

// UPDATE PRODUCT
export const updateProduct = (id, data) => {
  console.log("✏️ Updating product:", id);
  
  if (!databases) {
    throw new Error("Appwrite databases service not initialized");
  }
  
  return databases.updateDocument(IDs.database, IDs.products, id, data);
};

// GET ALL PRODUCTS (for admin use)
export const getAllProducts = () => {
  console.log("📋 Getting all products");
  
  if (!databases) {
    throw new Error("Appwrite databases service not initialized");
  }
  
  return databases.listDocuments(IDs.database, IDs.products);
};