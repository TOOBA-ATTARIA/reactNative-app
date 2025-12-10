
import { useEffect, useState } from "react";
import { account } from "../appwrite/config";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import {
  View,
  TextInput,
  Text,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Check active session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const user = await account.get();
        console.log("✅ Already logged in as:", user.email);
        router.replace("/products");
      } catch (err) {
        console.log("ℹ️ No active session");
      }
    };
    checkSession();
  }, []);

  // Email/Password login
  const loginNow = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      console.log("Attempting login with email:", email);
      
      const session = await account.createEmailPasswordSession({
        email: email.trim(),
        password: password
      });
      
      console.log("Session created:", session);
      
      const user = await account.get();
      console.log("✅ Logged in as:", user.email);
      
      Alert.alert("Success", "Login successful!");
      router.replace("/products");
    } catch (e) {
      console.error("Full login error:", e);
      Alert.alert("Login failed", e.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  // Sign up function
  const signUpNow = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters");
      return;
    }

    Alert.alert(
      "Create Account",
      `Do you want to create an account with:\nEmail: ${email}\nPassword: ${"*".repeat(password.length)}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Create Account",
          onPress: async () => {
            setLoading(true);
            try {
              console.log("Creating account for:", email);
              
              await account.create(
                'unique()',
                email.trim(),
                password,
                email.split('@')[0]
              );
              
              await account.createEmailPasswordSession({
                email: email.trim(),
                password: password
              });
              
              const user = await account.get();
              console.log("✅ Account created and logged in:", user.email);
              
              Alert.alert("Success", "Account created successfully!");
              router.replace("/products");
            } catch (e) {
              console.error("Sign up error:", e);
              Alert.alert("Sign up failed", e.message || "Failed to create account");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    console.log("🚀 Starting Google OAuth...");

    try {
      const redirectUrl = Linking.createURL("oauth2redirect");
      console.log("Redirect URL:", redirectUrl);

      const authUrl =
        `https://sgp.cloud.appwrite.io/v1/account/tokens/oauth2/google?` +
        `project=ecommerceapp1111&` +
        `success=${encodeURIComponent(redirectUrl)}&` +
        `failure=${encodeURIComponent(redirectUrl)}`;

      console.log("🔗 Manual OAuth URL:", authUrl);

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

      console.log("📋 Browser result:", result.type);
      console.log("🔗 Returned URL:", result.url || "empty");

      if (result.type === "success" && result.url) {
        const urlString = result.url;
        const cleanUrl = urlString.endsWith('#') ? urlString.slice(0, -1) : urlString;
        const queryStart = cleanUrl.indexOf('?');
        
        if (queryStart !== -1) {
          const queryString = cleanUrl.substring(queryStart + 1);
          const params = new URLSearchParams(queryString);
          const secret = params.get('secret');
          const userId = params.get('userId');

          console.log("📦 Extracted params:", { userId, secret });

          if (userId && secret) {
            await account.createSession(userId, secret);
            const user = await account.get();
            console.log("✅ Logged in as:", user.email);
            Alert.alert("Welcome", `Logged in as ${user.email}`);
            router.replace("/products");
            return;
          }
        }
        Alert.alert("Error", "No authentication data found");
      } else {
        Alert.alert("Cancelled", "Google login was cancelled");
      }
    } catch (error) {
      console.error("❌ OAuth error:", error);
      Alert.alert("Error", error.message || "Failed to start Google login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Modern Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.welcomeSection}>
              <Text style={styles.welcomeText}>Welcome to</Text>
              <Text style={styles.appTitle}>ShopAdmin Pro</Text>
              <Text style={styles.tagline}>Manage your e-commerce store with ease</Text>
            </View>
            <View style={styles.graphicContainer}>
              <View style={styles.graphicCircle}>
                <Ionicons name="storefront" size={80} color="#fff" />
              </View>
            </View>
          </View>
          
          <View style={styles.shapeContainer}>
            <View style={[styles.shape, styles.shape1]} />
            <View style={[styles.shape, styles.shape2]} />
            <View style={[styles.shape, styles.shape3]} />
          </View>
        </View>

        {/* Login Form Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Sign In</Text>
            <Text style={styles.cardSubtitle}>Access your admin dashboard</Text>
          </View>

          {/* Email Input */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail" size={22} color="#7C3AED" style={styles.inputIcon} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
                placeholderTextColor="#A0AEC0"
              />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed" size={22} color="#7C3AED" style={styles.inputIcon} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                style={styles.input}
                secureTextEntry={!showPassword}
                editable={!loading}
                placeholderTextColor="#A0AEC0"
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons 
                  name={showPassword ? "eye-off" : "eye"} 
                  size={22} 
                  color="#A0AEC0" 
                />
              </TouchableOpacity>
            </View>
           
          </View>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginButton, loading && styles.buttonDisabled]}
            onPress={loginNow}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="arrow-forward-circle" size={24} color="#fff" />
                <Text style={styles.loginButtonText}>Sign In</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Sign Up Button */}
          <TouchableOpacity
            style={[styles.signupButton, loading && styles.buttonDisabled]}
            onPress={signUpNow}
            disabled={loading}
          >
            <Ionicons name="person-add" size={22} color="#7C3AED" />
            <Text style={styles.signupButtonText}>Create New Account</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Button */}
          <TouchableOpacity
            style={[styles.googleButton, loading && styles.buttonDisabled]}
            onPress={loginWithGoogle}
            disabled={loading}
          >
            <View style={styles.googleIconContainer}>
              <Ionicons name="logo-google" size={22} color="#DB4437" />
            </View>
            <Text style={styles.googleButtonText}>Sign in with Google</Text>
          </TouchableOpacity>

          {/* Quick Tips */}
          
        </View>

        {/* Footer */}
       
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    backgroundColor: "#7C3AED",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  welcomeSection: {
    flex: 1,
    paddingRight: 20,
  },
  welcomeText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
    fontFamily: 'Inter-Regular',
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'Inter-Black',
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'Inter-Medium',
  },
  graphicContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  graphicCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  shapeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  shape: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  shape1: {
    width: 80,
    height: 80,
    top: 40,
    right: 30,
    transform: [{ rotate: '45deg' }],
  },
  shape2: {
    width: 60,
    height: 60,
    bottom: 30,
    left: 20,
    transform: [{ rotate: '15deg' }],
  },
  shape3: {
    width: 40,
    height: 40,
    top: 100,
    left: 40,
    transform: [{ rotate: '-30deg' }],
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -30,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  cardHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  cardTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#64748B',
    fontFamily: 'Inter-Medium',
  },
  inputWrapper: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    height: '100%',
    fontFamily: 'Inter-Regular',
  },
  eyeIcon: {
    padding: 8,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  forgotPasswordText: {
    color: '#7C3AED',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'Inter-Medium',
  },
  loginButton: {
    backgroundColor: '#7C3AED',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 16,
    gap: 10,
    shadowColor: '#7C3AED',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  signupButton: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 14,
    gap: 10,
  },
  signupButtonText: {
    color: '#475569',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#64748B',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'Inter-Medium',
  },
  googleButton: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  googleIconContainer: {
    position: 'absolute',
    left: 16,
  },
  googleButtonText: {
    color: '#475569',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  tipsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  tipItem: {
    alignItems: 'center',
    flex: 1,
    padding: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 32,
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  footerLink: {
    color: '#7C3AED',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  footerBadgeText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
    fontFamily: 'Inter-Medium',
  },
});