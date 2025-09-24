import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useUser } from "../contexts/UserContext";

export default function VerifyOtpPage() {
  const { email } = useLocalSearchParams();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const router = useRouter();
  const { login } = useUser();

  // Countdown effect for resend
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp) {
      Alert.alert("Missing Field", "Please enter the OTP sent to your email.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("http://192.168.50.89:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Verification Successful", "Your account has been created.");

        // Create user object for context
        const userData = {
          _id: data._id,
          id: data._id,
          name: data.name,
          email: data.email,
          role: data.role
        };

        // Save user to context
        await login(userData);

        // Navigate based on role
        if (data.role === "Client") {
          router.push("/client-dashboard");
        } else if (data.role === "Freelancer") {
          router.push("/freelancer-dashboard");
        } else {
          router.push("/login"); // fallback
        }
      } else {
        Alert.alert("Verification Failed", data.message || "Invalid OTP.");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      Alert.alert("Error", "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    try {
      setLoading(true);
      const res = await fetch("http://192.168.50.89:5000/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert("OTP Sent", data.message || "OTP resent successfully.");
        setCooldown(60); // 60 seconds cooldown
      } else {
        Alert.alert("Error", data.message || "Could not resend OTP.");
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      Alert.alert("Error", "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit code sent to{"\n"}
          <Text style={styles.email}>{email}</Text>
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter OTP"
          value={otp}
          onChangeText={setOtp}
          keyboardType="numeric"
          maxLength={6}
        />

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleVerifyOtp}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Please wait..." : "Verify"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.resendButton, cooldown > 0 && { opacity: 0.5 }]}
          onPress={handleResendOtp}
          disabled={cooldown > 0 || loading}
        >
          <Text style={styles.resendText}>
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f8f9fa",
  },
  innerContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 25,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
    color: "#333",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    marginBottom: 20,
  },
  email: {
    fontWeight: "bold",
    color: "#000",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#000",
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "600",
  },
  resendButton: {
    paddingVertical: 10,
  },
  resendText: {
    color: "#007bff",
    fontSize: 14,
    textAlign: "center",
  },
});

