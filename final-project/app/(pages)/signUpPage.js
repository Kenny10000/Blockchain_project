import React, { useState } from "react";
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
import { useRouter } from "expo-router";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("client");
  const router = useRouter();

  const handleRoleChange = (role) => {
    setSelectedRole(role);
  };

  const handleSignUp = async () => {
  if (!name || !email || !password) {
    Alert.alert("Missing Fields", "Please fill in all fields.");
    return;
  }

  try {
    const response = await fetch("http://192.168.50.89:5000/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        password,
        role: selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1),
      }),
    });

    const data = await response.json();

    if (response.ok) {
      Alert.alert(
        "OTP Sent",
        "Check your email for the verification code.",
        [
          {
            text: "OK",
            onPress: () => {
              // router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
              router.push({
  pathname: '/verify-otp',
  params: { email }
});
            },
          },
        ]
      );
    } else {
      Alert.alert("Signup Failed", data.message || "Something went wrong.");
    }
  } catch (error) {
    console.error("Signup error:", error);
    Alert.alert("Error", "Unable to connect to the server.");
  }
};

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Text style={styles.title}>Create Your Account</Text>

      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="John Doe"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="your@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="••••••••"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <View style={styles.roleContainer}>
        <TouchableOpacity
          style={[styles.roleButton, selectedRole === "freelancer" && styles.roleSelected]}
          onPress={() => handleRoleChange("freelancer")}
        >
          <Text style={[styles.roleText, selectedRole === "freelancer" && styles.roleTextSelected]}>
            Freelancer
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleButton, selectedRole === "client" && styles.roleSelected]}
          onPress={() => handleRoleChange("client")}
        >
          <Text style={[styles.roleText, selectedRole === "client" && styles.roleTextSelected]}>
            Client
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.signUpButton} onPress={handleSignUp}>
        <Text style={styles.signUpText}>Sign Up</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#f9fafb",
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
    color: "#111827",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#374151",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    fontSize: 14,
    backgroundColor: "#ffffff",
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    backgroundColor: "#f3f4f6",
  },
  roleSelected: {
    backgroundColor: "#000000",
  },
  roleText: {
    textAlign: "center",
    fontWeight: "500",
    color: "#000000",
  },
  roleTextSelected: {
    color: "#ffffff",
  },
  signUpButton: {
    backgroundColor: "#000000",
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  signUpText: {
    textAlign: "center",
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 16,
  },
});
