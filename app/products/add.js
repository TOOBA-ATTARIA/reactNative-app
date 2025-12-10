import { useState } from "react";
import {
  View,
  TextInput,
  Alert,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator
} from "react-native";
import { addProduct } from "../../appwrite/database";
import { account } from "../../appwrite/config";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function AddProduct() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    description: ""
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    } else if (formData.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    
    // Price validation
    const priceValue = parseFloat(formData.price);
    if (!formData.price.trim()) {
      newErrors.price = "Price is required";
    } else if (isNaN(priceValue)) {
      newErrors.price = "Price must be a valid number";
    } else if (priceValue < 0) {
      newErrors.price = "Price cannot be negative";
    } else if (priceValue > 1000000) {
      newErrors.price = "Price cannot exceed 1,000,000";
    }
    
    // Stock validation
    const stockValue = parseInt(formData.stock);
    if (!formData.stock.trim()) {
      newErrors.stock = "Stock quantity is required";
    } else if (isNaN(stockValue)) {
      newErrors.stock = "Stock must be a valid number";
    } else if (stockValue < 0) {
      newErrors.stock = "Stock cannot be negative";
    } else if (stockValue > 1000) {
      newErrors.stock = "Stock cannot exceed 1000";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

// app/products/add.js - handleSave function
const handleSave = async () => {
  if (!validateForm()) return;
  
  console.log("🔄 Starting to save product...");
  
  setLoading(true);
  try {
    // Get current user
    console.log("👤 Getting current user...");
    const currentUser = await account.get();
    console.log("✅ Current user:", currentUser.email);
    
    // Convert values
    const priceValue = parseFloat(formData.price);
    const stockValue = parseInt(formData.stock);
    
    // Add product with user info
    console.log("📤 Calling addProduct...");
    const result = await addProduct(
      {
        name: formData.name.trim(),
        price: priceValue,
        stock: stockValue,
        description: formData.description.trim()
      },
      currentUser
    );
    
    console.log("✅ Product added:", result);
    
    Alert.alert(
      "✅ Success",
      "Product added successfully!",
      [
        { 
          text: "OK", 
          onPress: () => router.back()
        }
      ]
    );
    
  } catch (error) {
    console.error("❌ Add product error:", error);
    console.error("❌ Full error:", error);
    
    Alert.alert(
      "❌ Error", 
      error.message || "Failed to add product"
    );
  } finally {
    setLoading(false);
  }
};
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const formatPrice = (value) => {
    // Remove any non-numeric characters except decimal point
    const cleaned = value.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    
    return cleaned;
  };

  const formatStock = (value) => {
    // Remove any non-numeric characters
    return value.replace(/[^0-9]/g, '');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Header */}
      

        {/* Form */}
        <View style={styles.formContainer}>
          {/* Product Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Product Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              placeholder="e.g., iPhone 15 Pro"
              value={formData.name}
              onChangeText={(value) => handleChange('name', value)}
              maxLength={64}
            />
            {errors.name ? (
              <Text style={styles.errorText}>{errors.name}</Text>
            ) : (
              <Text style={styles.helperText}>
                Enter product name (2-64 characters)
              </Text>
            )}
          </View>

          {/* Price */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Price (PKR) <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.inputWithIcon}>
              <Text style={styles.currencySymbol}>₨</Text>
              <TextInput
                style={[styles.input, errors.price && styles.inputError, styles.priceInput]}
                placeholder="0.00"
                value={formData.price}
                onChangeText={(value) => handleChange('price', formatPrice(value))}
                keyboardType="decimal-pad"
                maxLength={10}
              />
            </View>
            {errors.price ? (
              <Text style={styles.errorText}>{errors.price}</Text>
            ) : (
              <Text style={styles.helperText}>
                Enter price (0 - 1,000,000 PKR)
              </Text>
            )}
          </View>

          {/* Stock Quantity */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Stock Quantity <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="cube-outline" size={20} color="#6B7280" />
              <TextInput
                style={[styles.input, errors.stock && styles.inputError, styles.stockInput]}
                placeholder="0"
                value={formData.stock}
                onChangeText={(value) => handleChange('stock', formatStock(value))}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
            {errors.stock ? (
              <Text style={styles.errorText}>{errors.stock}</Text>
            ) : (
              <Text style={styles.helperText}>
                Available quantity (0 - 1000)
              </Text>
            )}
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Add product details, features, specifications..."
              value={formData.description}
              onChangeText={(value) => handleChange('description', value)}
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
            />
            <Text style={styles.counterText}>
              {formData.description.length}/500 characters
            </Text>
          </View>

          {/* Preview Card */}
          {formData.name && (
            <View style={styles.previewCard}>
              <Text style={styles.previewTitle}>Preview</Text>
              <View style={styles.previewContent}>
                <Text style={styles.previewName}>{formData.name}</Text>
                {formData.price && (
                  <Text style={styles.previewPrice}>
                    ₨ {parseFloat(formData.price || 0).toLocaleString()}
                  </Text>
                )}
                {formData.stock && (
                  <Text style={styles.previewStock}>
                    Stock: {parseInt(formData.stock || 0)} units
                  </Text>
                )}
                {formData.description && (
                  <Text style={styles.previewDescription} numberOfLines={2}>
                    {formData.description}
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer with Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.saveButton,
            (!formData.name || !formData.price || !formData.stock) && styles.saveButtonDisabled
          ]}
          onPress={handleSave}
          disabled={loading || !formData.name || !formData.price || !formData.stock}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Save Product</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
  },
  headerRight: {
    width: 40,
  },
  formContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  required: {
    color: "#DC2626",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#1F2937",
  },
  inputError: {
    borderColor: "#DC2626",
    backgroundColor: "#FEF2F2",
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingLeft: 8,
  },
  stockInput: {
    flex: 1,
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingLeft: 12,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  helperText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
  },
  errorText: {
    fontSize: 12,
    color: "#DC2626",
    marginTop: 6,
  },
  counterText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "right",
    marginTop: 6,
  },
  previewCard: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  previewContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
  },
  previewName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
  },
  previewPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: "#7C3AED",
    marginBottom: 4,
  },
  previewStock: {
    fontSize: 14,
    color: "#059669",
    marginBottom: 8,
  },
  previewDescription: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    gap: 12,
    marginBottom:30,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  saveButton: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    backgroundColor: "#7C3AED",
    borderRadius: 10,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});