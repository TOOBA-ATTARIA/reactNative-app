import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Dimensions, Modal, Alert } from "react-native";
import { Link, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { account } from "../appwrite/config";

const { width } = Dimensions.get('window');

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await account.get();
      setUser(userData);
    } catch (error) {
      console.log("No active session");
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await account.deleteSession("current");
      setUser(null);
      setShowLogoutModal(false);
      Alert.alert("Success", "Logged out successfully");
      router.replace("/");
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to logout");
    }
  };

  // Handle card press with login check
  const handleCardPress = (route) => {
    if (!user && (route === "/products/add" || route === "/profile" || route === "/analytics")) {
      // Redirect to login if not logged in for protected routes
      router.push("/login");
    } else {
      router.push(route);
    }
  };

  // Dashboard cards
  const cards = [
    {
      id: 1,
      title: "Manage Products",
      subtitle: "View and edit your inventory",
      icon: "cube",
      color: "#7C3AED",
      accent: "#8B5CF6",
      route: "/products",
      iconType: "ionicons",
      protected: false // Public route
    },
    {
      id: 2,
      title: "Add New Product",
      subtitle: "Create a new listing",
      icon: "plus-circle",
      color: "#10B981",
      accent: "#34D399",
      route: "/products/add",
      iconType: "feather",
      protected: true // Requires login
    },
  ];

  // Quick stats
  const stats = [
    { id: 1, value: user ? "28" : "0", label: "Products", color: "#7C3AED", icon: "cube-outline" },
    { id: 2, value: user ? "12" : "0", label: "Active", color: "#10B981", icon: "checkmark-circle-outline" },
    { id: 3, value: user ? "$1.8K" : "$0", label: "Revenue", color: "#F59E0B", icon: "cash-outline" },
  ];

  // Recent activities - show only if logged in
  const activities = user ? [
    { id: 1, text: "Product 'Wireless Headphones' added", time: "2h ago", icon: "add", color: "#7C3AED" },
    { id: 2, text: "Order #789 completed successfully", time: "5h ago", icon: "checkmark", color: "#10B981" },
    { id: 3, text: "Inventory updated - 3 items", time: "1d ago", icon: "refresh", color: "#F59E0B" },
  ] : [
    { id: 1, text: "Create an account to get started", time: "Now", icon: "person-add", color: "#7C3AED" },
    { id: 2, text: "Login to manage your products", time: "Now", icon: "log-in", color: "#10B981" },
    { id: 3, text: "Start adding your first product", time: "Now", icon: "cube", color: "#F59E0B" },
  ];

  // Logout Modal
  const LogoutModal = () => (
    <Modal
      animationType="fade"
      transparent={true}
      visible={showLogoutModal}
      onRequestClose={() => setShowLogoutModal(false)}
    >
      <TouchableOpacity 
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalContent}>
         

          <TouchableOpacity 
            style={[styles.modalOption, styles.logoutOption]}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text style={[styles.modalOptionText, { color: '#EF4444' }]}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.modalCancel}
            onPress={() => setShowLogoutModal(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.logo}>StoreFlow</Text>
            <Text style={styles.tagline}>Manage Your Store</Text>
          </View>
          
          {/* Login/Signup Button or User Profile */}
          {!user ? (
            <TouchableOpacity 
              style={styles.authButton}
              onPress={() => router.push("/login")}
            >
              <Ionicons name="log-in-outline" size={18} color="#7C3AED" />
              <Text style={styles.authButtonText}>Login</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.userButton}
              onPress={() => setShowLogoutModal(true)}
            >
              <View style={styles.userInitial}>
                <Text style={styles.userInitialText}>
                  {user?.name?.charAt(0) || "U"}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeTitle}>
              {user ? `Hello, ${user.name?.split(' ')[0] || 'Admin'}` : 'Welcome to StoreFlow'}
            </Text>
            <Text style={styles.welcomeText}>
              {user 
                ? 'Manage your products and track sales easily' 
                : 'Sign in to access your store dashboard'
              }
            </Text>
          </View>
          <View style={styles.welcomeIcon}>
            <MaterialCommunityIcons name="storefront-outline" size={40} color="#7C3AED" />
          </View>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsContainer}>
            {stats.map((stat) => (
              <View key={stat.id} style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: stat.color + '15' }]}>
                  <Ionicons name={stat.icon} size={20} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Main Dashboard Cards */}
        <View style={styles.cardsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.cardsContainer}>
            {cards.map((card) => (
              <TouchableOpacity 
                key={card.id} 
                style={[styles.card, { borderLeftColor: card.color }]}
                onPress={() => handleCardPress(card.route)}
              >
                <View style={styles.cardContent}>
                  <View style={[styles.cardIcon, { backgroundColor: card.color + '15' }]}>
                    {card.iconType === 'ionicons' ? (
                      <Ionicons name={card.icon} size={24} color={card.color} />
                    ) : card.iconType === 'fontawesome5' ? (
                      <FontAwesome5 name={card.icon} size={20} color={card.color} />
                    ) : (
                      <Ionicons name={card.icon} size={24} color={card.color} />
                    )}
                  </View>
                  <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>{card.title}</Text>
                    <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Login Banner - Only shows when not logged in */}
        {!user && (
          <TouchableOpacity 
            style={styles.loginBanner}
            onPress={() => router.push("/login")}
          >
            <View style={styles.loginBannerContent}>
              <View style={styles.bannerIcon}>
                <Ionicons name="lock-open-outline" size={28} color="#fff" />
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.bannerTitle}>Unlock Your Store</Text>
                <Text style={styles.bannerSubtitle}>Login to manage your products</Text>
              </View>
              <Ionicons name="arrow-forward" size={24} color="#fff" />
            </View>
          </TouchableOpacity>
        )}

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {user ? 'Recent Activity' : 'Getting Started'}
            </Text>
            {user && (
              <TouchableOpacity>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.activityList}>
            {activities.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={[styles.activityDot, { backgroundColor: activity.color }]} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>{activity.text}</Text>
                  <Text style={styles.activityTime}>{activity.time}</Text>
                </View>
                <Ionicons name={activity.icon} size={16} color={activity.color} />
              </View>
            ))}
          </View>
        </View>

        {/* Bottom CTA */}
        <View style={styles.bottomCta}>
          <Text style={styles.ctaTitle}>Need Assistance?</Text>
          <Text style={styles.ctaText}>Check our guides or contact support</Text>
          
          <View style={styles.ctaButtons}>
            <TouchableOpacity style={styles.ctaButton}>
              <MaterialCommunityIcons name="book-open-outline" size={20} color="#64748B" />
              <Text style={styles.ctaButtonText}>Documentation</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.ctaButton}>
              <Ionicons name="chatbubble-outline" size={20} color="#64748B" />
              <Text style={styles.ctaButtonText}>Support</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2024 StoreFlow</Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>

      </ScrollView>

      {/* Logout Modal */}
      <LogoutModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  logo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E293B",
  },
  tagline: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
  },
  authButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  authButtonText: {
    color: "#7C3AED",
    fontSize: 14,
    fontWeight: "600",
  },
  userButton: {
    padding: 4,
  },
  userInitial: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#7C3AED",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userInitialText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  welcomeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  welcomeContent: {
    flex: 1,
    marginRight: 16,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
  },
  welcomeIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#7C3AED15",
    justifyContent: "center",
    alignItems: "center",
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    width: (width - 60) / 3,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  cardsSection: {
    marginBottom: 24,
  },
  cardsContainer: {
    gap: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#64748B",
  },
  loginBanner: {
    backgroundColor: "#7C3AED",
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#7C3AED",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  loginBannerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bannerIcon: {
    marginRight: 16,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },
  activitySection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  viewAll: {
    fontSize: 14,
    color: "#7C3AED",
    fontWeight: "600",
  },
  activityList: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: "#1E293B",
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: "#94A3B8",
  },
  bottomCta: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  ctaTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 8,
  },
  ctaText: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 20,
    lineHeight: 20,
  },
  ctaButtons: {
    flexDirection: "row",
    gap: 12,
  },
  ctaButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  ctaButtonText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "500",
  },
  footer: {
    alignItems: "center",
    paddingVertical: 30,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 14,
    color: "#94A3B8",
    marginBottom: 4,
  },
  footerVersion: {
    fontSize: 12,
    color: "#CBD5E1",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "flex-end",
    paddingBottom: 30,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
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
  modalOptionText: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "500",
  },
  modalCancel: {
    marginTop: 8,
    paddingVertical: 16,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
  },
  modalCancelText: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "600",
  },
});