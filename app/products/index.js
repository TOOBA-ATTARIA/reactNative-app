import { useEffect, useState, useCallback, useRef } from "react";
import {
  View,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  RefreshControl,
  Modal,
  SafeAreaView
} from "react-native";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { account, ADMIN_API_KEY } from "../../appwrite/config";
import ProductCard from "../../components/ProductCard";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUserProducts, deleteProduct } from "../../appwrite/database";

export default function Products() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const router = useRouter();
  const swipeableRefs = useRef({});

  // Handle delete product
  const handleDeleteProduct = useCallback(async (product) => {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProduct(product.$id);

              // Remove from local state
              setItems(prev => prev.filter(item => item.$id !== product.$id));

              Alert.alert("Success", "Product deleted successfully");
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", error.message || "Failed to delete product");
            }
          }
        }
      ]
    );
  }, []);

  // Handle edit product
  const handleEditProduct = useCallback((product) => {
    router.push(`/products/${product.$id}/edit`);
  }, []);

  // Close other swipeables when one opens
  const handleSwipeableOpen = useCallback((id) => {
    Object.keys(swipeableRefs.current).forEach(key => {
      if (key !== id && swipeableRefs.current[key]?.close) {
        swipeableRefs.current[key].close();
      }
    });
  }, []);

  const loadProducts = async () => {
    try {
      console.log("🔄 loadProducts started");

      if (!user) {
        console.log("❌ User not logged in");
        return;
      }

      console.log("👤 Current User ID:", user.$id);
      console.log("👤 Current User Email:", user.email);

      // Get products for current user only
      console.log("📞 Calling getCurrentUserProducts...");
      const res = await getCurrentUserProducts(user.$id);

      console.log("📦 Appwrite response:", res);
      console.log("📊 Total documents:", res?.total || 0);

      if (res && Array.isArray(res.documents) && res.documents.length > 0) {
        setItems(res.documents);
        console.log(`✅ Loaded ${res.documents.length} products`);
      } else {
        console.log("📭 No products found for this user");
        setItems([]);
      }

    } catch (error) {
      console.error("❌ Failed to load products:", error);
      Alert.alert("Error", "Failed to load your products. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadUser = async () => {
    try {
      const userData = await account.get();
      setUser(userData);
    } catch (error) {
      console.log("No active session");
      router.replace("/login");
    }
  };

  useEffect(() => {
    loadUser();
    loadProducts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadUser();
    loadProducts();
  };

  // Main logout function
  const logout = async () => {
    setLogoutLoading(true);
    try {
      await account.deleteSession("current");
      Alert.alert("Success", "Logged out successfully");
      router.replace("/login");
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to logout");
    } finally {
      setLogoutLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: logout }
      ]
    );
  };

  // Switch Account Function
  const handleSwitchAccount = async () => {
    setShowAccountMenu(false);
    Alert.alert(
      "Switch Account",
      "Do you want to login with a different account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Switch",
          onPress: async () => {
            try {
              await account.deleteSession("current");
              router.replace("/login");
            } catch (error) {
              Alert.alert("Error", "Failed to logout");
            }
          }
        }
      ]
    );
  };

  // Add new account
  const handleAddNewAccount = () => {
    setShowAccountMenu(false);
    Alert.alert(
      "Add New Account",
      "Do you want to login with a different account?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Add Account",
          onPress: async () => {
            try {
              await account.deleteSession("current");
              router.replace("/login");
            } catch (error) {
              Alert.alert("Error", "Failed to logout");
            }
          }
        }
      ]
    );
  };

  // DELETE ACCOUNT FUNCTION
  const deleteUserAccount = async (userId) => {
    try {
      if (!ADMIN_API_KEY) {
        throw new Error("Admin API key not configured.");
      }

      console.log("Deleting user account with ID:", userId);

      const response = await fetch(
        `https://sgp.cloud.appwrite.io/v1/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'X-Appwrite-Project': 'ecommerceapp1111',
            'X-Appwrite-Key': ADMIN_API_KEY
          },
          credentials: 'omit'
        }
      );

      console.log("Delete response status:", response.status);

      if (response.ok) {
        console.log("Account deleted successfully");
        return { success: true, message: 'Account deleted successfully' };
      } else {
        const errorText = await response.text();
        console.error("Delete failed:", errorText);
        throw new Error(`Failed to delete account: ${errorText}`);
      }
    } catch (error) {
      console.error('Admin delete error:', error);
      throw error;
    }
  };

  // Handle delete account button press
  const handleDeleteAccount = async () => {
    Alert.alert(
      "⚠️ Delete Account",
      "This action is irreversible and will delete:\n\n• Your account permanently\n• All your listed products\n• Cannot be recovered",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Forever",
          style: "destructive",
          onPress: async () => {
            setLogoutLoading(true);
            try {
              const currentUser = await account.get();
              const userId = currentUser.$id;
              const userEmail = currentUser.email;

              console.log("Starting deletion for user:", userEmail);

              // Delete user's products first
              let deletedCount = 0;
              for (const product of items) {
                try {
                  await deleteProduct(product.$id);
                  deletedCount++;
                  console.log("Deleted product:", product.$id);
                } catch (e) {
                  console.log("Failed to delete product:", e.message);
                }
              }

              console.log(`Deleted ${deletedCount} products`);

              // Delete user account
              try {
                console.log("Attempting to delete user account...");
                await deleteUserAccount(userId);

                Alert.alert(
                  "✅ Account Deleted",
                  `Account has been permanently deleted.\n${deletedCount} products removed.`,
                  [{ text: "OK", onPress: () => router.replace("/login") }]
                );

              } catch (adminError) {
                console.error("Admin API error:", adminError.message);

                // Fallback: Just logout
                await account.deleteSessions();

                Alert.alert(
                  "⚠️ Account Removed",
                  `Account deletion attempted.\nYou have been logged out.\n${deletedCount} products deleted.`,
                  [{ text: "OK", onPress: () => router.replace("/login") }]
                );
              }

            } catch (error) {
              console.error("Delete process error:", error);
              Alert.alert("Error", error.message || "Failed to process deletion");
            } finally {
              setLogoutLoading(false);
            }
          }
        }
      ]
    );
  };

  // Account Menu Modal
  const AccountMenuModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showAccountMenu}
      onRequestClose={() => setShowAccountMenu(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Account Options</Text>
            <TouchableOpacity onPress={() => setShowAccountMenu(false)}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Switch Account Button */}
          <TouchableOpacity
            style={styles.modalOption}
            onPress={() => {
              setShowAccountMenu(false);
              handleSwitchAccount();
            }}
          >
            <Ionicons name="swap-horizontal" size={22} color="#7C3AED" />
            <Text style={styles.modalOptionText}>Switch Account</Text>
          </TouchableOpacity>

          {/* Add Account Button */}
          <TouchableOpacity
            style={styles.modalOption}
            onPress={() => {
              setShowAccountMenu(false);
              handleAddNewAccount();
            }}
          >
            <Ionicons name="person-add" size={22} color="#7C3AED" />
            <Text style={styles.modalOptionText}>Add New Account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalOption, styles.logoutOption]}
            onPress={() => {
              setShowAccountMenu(false);
              handleLogout();
            }}
          >
            <Ionicons name="log-out-outline" size={22} color="#DC2626" />
            <Text style={[styles.modalOptionText, { color: '#DC2626' }]}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalOption, styles.deleteOption]}
            onPress={() => {
              setShowAccountMenu(false);
              handleDeleteAccount();
            }}
          >
            <Ionicons name="trash-outline" size={22} color="#DC2626" />
            <Text style={[styles.modalOptionText, { color: '#DC2626' }]}>Delete Account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setShowAccountMenu(false)}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>Loading your products...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header Section - Fixed at top */}
        <View style={styles.headerContainer}>
          <View style={styles.headerCard}>
            <TouchableOpacity
              style={styles.profileCard}
              onPress={() => setShowAccountMenu(true)}
            >
              <View style={styles.avatarSection}>
                <View style={styles.avatar}>
                  <Ionicons name="person" size={36} color="#7C3AED" />
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.welcomeText}>
                    {user?.name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}
                  </Text>
                  <Text style={styles.emailText}>{user?.email}</Text>
                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Ionicons name="cube" size={14} color="#7C3AED" />
                      <Text style={styles.statsText}>{items.length} Products</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.accountButton}
                      onPress={() => setShowAccountMenu(true)}
                    >
                      <Ionicons name="chevron-down" size={16} color="#6B7280" />
                      <Text style={styles.accountButtonText}>Account</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            {/* Quick Actions */}
            <View style={styles.quickActions}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push("/products/add")}
              >
                <Ionicons name="add-circle" size={20} color="#fff" />
                <Text style={styles.primaryButtonText}>Add New Product</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.refreshButton}
                onPress={onRefresh}
                disabled={refreshing}
              >
                <Ionicons
                  name="refresh"
                  size={20}
                  color="#7C3AED"
                  style={refreshing && styles.rotating}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Products Section - Scrollable */}
        <View style={styles.productsContainer}>
          <FlatList
            data={items}
            keyExtractor={(item) => item.$id}
            renderItem={({ item }) => (
              <ProductCard
                item={item}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
                ref={(ref) => {
                  if (ref) {
                    swipeableRefs.current[item.$id] = ref;
                  } else {
                    delete swipeableRefs.current[item.$id];
                  }
                }}
                onSwipeableOpen={() => handleSwipeableOpen(item.$id)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="cube-outline" size={80} color="#D1D5DB" />
                <Text style={styles.emptyStateTitle}>No products yet</Text>
                <Text style={styles.emptyStateText}>
                  Start by adding your first product to showcase
                </Text>
                <TouchableOpacity
                  style={styles.emptyStateButton}
                  onPress={() => router.push("/products/add")}
                >
                  <Ionicons name="add-circle" size={18} color="#fff" />
                  <Text style={styles.emptyStateButtonText}>Add First Product</Text>
                </TouchableOpacity>
              </View>
            }
            ListHeaderComponent={
              <View style={styles.productsSectionHeader}>
                <Text style={styles.sectionTitle}>Your Products</Text>
                <Text style={styles.productCount}>{items.length} items</Text>
              </View>
            }
            contentContainerStyle={[
              styles.listContentContainer,
              items.length === 0 && styles.emptyListContainer
            ]}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* Fixed Bottom Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.bottomBarButton}
            onPress={() => router.push("/products/add")}
          >
            <Ionicons name="add" size={22} color="#7C3AED" />
            <Text style={styles.bottomBarText}>Add</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bottomBarButton}
            onPress={() => setShowAccountMenu(true)}
          >
            <Ionicons name="person" size={22} color="#6B7280" />
            <Text style={styles.bottomBarText}>Account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bottomBarButton}
            onPress={onRefresh}
            disabled={refreshing}
          >
            <Ionicons
              name="refresh"
              size={22}
              color={refreshing ? "#7C3AED" : "#6B7280"}
              style={refreshing && styles.rotating}
            />
            <Text style={styles.bottomBarText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Account Menu Modal */}
        <AccountMenuModal />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  headerContainer: {
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  profileCard: {
    marginBottom: 20,
  },
  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#F3E8FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    borderWidth: 2,
    borderColor: "#7C3AED",
  },
  userInfo: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  emailText: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statsText: {
    fontSize: 13,
    color: "#7C3AED",
    fontWeight: "600",
  },
  accountButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
  },
  accountButtonText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  quickActions: {
    flexDirection: "row",
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#7C3AED",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  refreshButton: {
    width: 50,
    height: 50,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  rotating: {
    transform: [{ rotate: "360deg" }],
  },
  // Products Container
  productsContainer: {
    flex: 1,
    marginTop: 8,
  },
  productsSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  productCount: {
    fontSize: 13,
    color: "#6B7280",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontWeight: "500",
  },
  listContentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Extra space for bottom bar
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    marginTop: 50,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginTop: 20,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyStateButton: {
    backgroundColor: "#7C3AED",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    gap: 8,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyStateButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  // Fixed Bottom Bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom:50,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 5,
  },
  bottomBarButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  bottomBarText: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    marginBottom: 12,
    gap: 12,
  },
  logoutOption: {
    backgroundColor: "#FEF2F2",
  },
  deleteOption: {
    backgroundColor: "#FEF2F2",
  },
  modalOptionText: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "500",
  },
  cancelButton: {
    marginTop: 20,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    padding: 20,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: "#6B7280",
  },
});