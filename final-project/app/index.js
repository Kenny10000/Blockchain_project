import { useRouter } from 'expo-router';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.imagePlaceholder}>
        <Text style={styles.imageText}>Blockchain Illustration</Text>
      </View>
      <Text style={styles.title}>Secure Escrow Platform</Text>
      <Text style={styles.subtitle}>
        Blockchain-powered escrow services for freelancers and clients
      </Text>
      <TouchableOpacity
        style={styles.signUpButton}
        onPress={() => router.push('/(pages)/signUpPage')}
      >
        <Text style={styles.signUpText}>Get Started</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => router.push('/(pages)/loginPage')}
      >
        <Text style={styles.loginText}>Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    backgroundColor: "#ffffff",
    alignItems: "center",
  },
  imagePlaceholder: {
    width: width * 0.8,
    height: 180,
    backgroundColor: "#e5e7eb",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },
  imageText: {
    color: "#9ca3af",
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  signUpButton: {
    backgroundColor: "#000000",
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 16,
    width: "100%",
  },
  signUpText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  loginButton: {
    borderWidth: 1,
    borderColor: "#000000",
    paddingVertical: 14,
    borderRadius: 8,
    width: "100%",
  },
  loginText: {
    color: "#000000",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
});