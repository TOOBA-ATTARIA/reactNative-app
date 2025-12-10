import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Animated } from "react-native";
import { Link, useRouter } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { account } from "../appwrite/config";
import * as Haptics from 'expo-haptics';

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    checkUser();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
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

  const handlePress = (route) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(route);
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { greeting: "🌅 Rise and shine!", color: "#FBBF24" };
    if (hour < 17) return { greeting: "☀️ Productive day ahead", color: "#F59E0B" };
    if (hour < 21) return { greeting: "🌙 Evening dashboard", color: "#8B5CF6" };
    return { greeting: "🌃 Late night management", color: "#1E40AF" };
  };

  const timeData = getTimeOfDay();

  const quickActions = [
    {
      id: 1,
      title: "Browse Products",
      icon: "grid-outline",
      color: "#8B5CF6",
      gradient: ["#A78BFA", "#8B5CF6"],
      route: "/products"
    },
    {
      id: 2,
      title: "Add New",
      icon: "add-circle-outline",
      color: "#10B981",
      gradient: ["#34D399", "#10B981"],
      route: "/products/add"
    },
    {
      id: 3,
      title: "Analytics",
      icon: "trending-up-outline",
      color: "#F59E0B",
      gradient: ["#FBBF24", "#F59E0B"],
      route: "/analytics"
    },
    {
      id: 4,
      title: "Settings",
      icon: "settings-outline",
      color: "#3B82F6",
      gradient: ["#60A5FA", "#3B82F6"],
      route: "/settings"
    }
  ];

  const metrics = [
    { id: 1, label: "Total Products", value: "48", change: "+8%", icon: "cube-outline", color: "#8B5CF6" },
    { id: 2, label: "Active Orders", value: "16", change: "+12%", icon: "cart-outline", color: "#10B981" },
    { id: 3, label: "Monthly Revenue", value: "$8.2K", change: "+24%", icon: "cash-outline", color: "#F59E0B" },
    { id: 4, label: "Customer Growth", value: "1.8K", change: "+18%", icon: "people-outline", color: "#3B82F6" },
  ];

  const insights = [
    { id: 1, text: "Update product images for better conversions", icon: "image-outline", color: "#8B5CF6" },
    { id: 2, text: "Check inventory for low stock items", icon: "alert-circle-outline", color: "#EF4444" },
    { id: 3, text: "Review today's sales performance", icon: "bar-chart-outline", color: "#10B981" },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      
      <Animated.ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        
        {/* Header with Animated Background */}
        <Animated.View 
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.timeGreeting}>{timeData.greeting}</Text>
              <Text style={styles.welcomeText}>
                {user ? `Welcome back, ${user.name?.split(' ')[0] || 'Admin'}` : 'Store Dashboard'}
              </Text>
            </View>
            
            {!user ? (
              <TouchableOpacity 
                style={styles.loginButton}
                onPress={() => handlePress("/login")}
                activeOpacity={0.8}
              >
                <Ionicons name="log-in-outline" size={20} color="#fff" />
                <Text style={styles.loginButtonText}>Sign In</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.avatarButton}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={16} color="#94A3B8" />
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
          </View>
        </Animated.View>

        {/* Quick Stats */}
        <Animated.View 
          style={[
            styles.statsContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.statsGrid}>
            {metrics.map((metric) => (
              <View key={metric.id} style={styles.metricCard}>
                <View style={[styles.metricIconContainer, { backgroundColor: `${metric.color}20` }]}>
                  <Ionicons name={metric.icon} size={20} color={metric.color} />
                </View>
                <Text style={styles.metricValue}>{metric.value}</Text>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <View style={[styles.changeBadge, { backgroundColor: `${metric.color}20` }]}>
                  <Text style={[styles.changeText, { color: metric.color }]}>{metric.change}</Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Quick Actions Grid */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity 
                key={action.id}
                style={styles.actionCard}
                onPress={() => handlePress(action.route)}
                activeOpacity={0.9}
              >
                <View style={[styles.actionIconContainer, {
                  backgroundColor: action.gradient[0] + '20'
                }]}>
                  <Ionicons name={action.icon} size={28} color={action.color} />
                </View>
                <Text style={styles.actionTitle}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Main CTA */}
        <TouchableOpacity 
          style={styles.mainCta}
          onPress={() => handlePress(user ? "/products" : "/login")}
          activeOpacity={0.9}
        >
          <View style={styles.ctaContent}>
            <View style={styles.ctaIcon}>
              <MaterialCommunityIcons 
                name={user ? "view-dashboard" : "login"} 
                size={32} 
                color="#fff" 
              />
            </View>
            <View style={styles.ctaText}>
              <Text style={styles.ctaTitle}>
                {user ? 'Go to Dashboard' : 'Get Started Now'}
              </Text>
              <Text style={styles.ctaSubtitle}>
                {user 
                  ? 'Manage your products and sales' 
                  : 'Sign in to access all features'
                }
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Smart Insights */}
        <View style={styles.insightsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Smart Insights</Text>
            <Ionicons name="bulb-outline" size={20} color="#F59E0B" />
          </View>
          
          <View style={styles.insightsList}>
            {insights.map((insight) => (
              <View key={insight.id} style={styles.insightItem}>
                <View style={[styles.insightIcon, { backgroundColor: `${insight.color}20` }]}>
                  <Ionicons name={insight.icon} size={18} color={insight.color} />
                </View>
                <Text style={styles.insightText}>{insight.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.activityCards}>
            <View style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <View style={[styles.activityIcon, { backgroundColor: '#10B98120' }]}>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#10B981" />
                </View>
                <Text style={styles.activityTime}>Just now</Text>
              </View>
              <Text style={styles.activityTitle}>New product added</Text>
              <Text style={styles.activityDesc}>"Wireless Earbuds" added to catalog</Text>
            </View>
            
            <View style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <View style={[styles.activityIcon, { backgroundColor: '#8B5CF620' }]}>
                  <Ionicons name="cart-outline" size={20} color="#8B5CF6" />
                </View>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
              <Text style={styles.activityTitle}>Order completed</Text>
              <Text style={styles.activityDesc}>Order #ORD-7894 successfully processed</Text>
            </View>
          </View>
        </View>

        {/* Login Callout */}
        {!user && (
          <View style={styles.loginCallout}>
            <View style={styles.loginCalloutContent}>
              <Feather name="shield" size={40} color="#8B5CF6" />
              <View style={styles.loginCalloutText}>
                <Text style={styles.loginCalloutTitle}>Secure Store Management</Text>
                <Text style={styles.loginCalloutDesc}>
                  Sign in to securely manage your products, track sales, and grow your business
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.loginCalloutButton}
                onPress={() => handlePress("/login")}
                activeOpacity={0.9}
              >
                <Text style={styles.loginCalloutButtonText}>Secure Login →</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerContent}>
            <Text style={styles.footerLogo}>StoreFlow</Text>
            <Text style={styles.footerTagline}>Modern E-commerce Management</Text>
            <View style={styles.footerLinks}>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Privacy</Text>
              </TouchableOpacity>
              <Text style={styles.footerDot}>•</Text>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Terms</Text>
              </TouchableOpacity>
              <Text style={styles.footerDot}>•</Text>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Help</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: "#1E293B",
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  timeGreeting: {
    fontSize: 16,
    color: "#F59E0B",
    fontWeight: "600",
    marginBottom: 4,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#F8FAFC",
    lineHeight: 34,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#8B5CF6",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#8B5CF6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  avatarButton: {
    padding: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#8B5CF6",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateText: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "500",
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginTop: -20,
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  metricIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 8,
  },
  changeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  changeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  actionsSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: "48%",
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#F8FAFC",
    textAlign: "center",
  },
  mainCta: {
    backgroundColor: "#8B5CF6",
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 24,
    padding: 28,
    shadowColor: "#8B5CF6",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  ctaContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ctaIcon: {
    marginRight: 20,
  },
  ctaText: {
    flex: 1,
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 6,
  },
  ctaSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
  },
  insightsSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  insightsList: {
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 24,
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  insightText: {
    flex: 1,
    fontSize: 15,
    color: "#F8FAFC",
    lineHeight: 22,
  },
  activitySection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  viewAll: {
    fontSize: 14,
    color: "#8B5CF6",
    fontWeight: "600",
  },
  activityCards: {
    gap: 16,
  },
  activityCard: {
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 24,
  },
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  activityTime: {
    fontSize: 12,
    color: "#94A3B8",
  },
  activityTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  activityDesc: {
    fontSize: 14,
    color: "#94A3B8",
    lineHeight: 20,
  },
  loginCallout: {
    marginHorizontal: 24,
    marginBottom: 24,
    backgroundColor: "#1E293B",
    borderRadius: 24,
    padding: 30,
    borderWidth: 1,
    borderColor: "#334155",
  },
  loginCalloutContent: {
    alignItems: "center",
  },
  loginCalloutText: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 24,
  },
  loginCalloutTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
    textAlign: "center",
  },
  loginCalloutDesc: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 22,
  },
  loginCalloutButton: {
    backgroundColor: "#8B5CF6",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    width: '100%',
  },
  loginCalloutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  footerContent: {
    alignItems: "center",
    paddingTop: 30,
    borderTopWidth: 1,
    borderTopColor: "#334155",
  },
  footerLogo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  footerTagline: {
    fontSize: 14,
    color: "#94A3B8",
    marginBottom: 20,
  },
  footerLinks: {
    flexDirection: "row",
    alignItems: "center",
  },
  footerLink: {
    fontSize: 13,
    color: "#94A3B8",
    paddingHorizontal: 12,
  },
  footerDot: {
    fontSize: 13,
    color: "#475569",
  },
});