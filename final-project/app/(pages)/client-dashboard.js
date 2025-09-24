import React from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function ClientDashboard() {
  const navigation = useNavigation();
  const { user } = useUser();

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Welcome back</Text>
            <Text style={styles.name}>{user?.name || "User"}</Text>
          </View>
          <Ionicons name="person-circle-outline" size={48} color="#000" />
        </View>

        {/* Wallet */}
        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>Wallet Balance</Text>
          <Text style={styles.walletBalance}>0.00 ETH</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="add-circle-outline" size={24} color="#000" />
            <Text style={styles.actionText}>New Contract</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate("ProjectsScreen")}
          >
            <Ionicons name="list-outline" size={24} color="#000" />
            <Text style={styles.actionText}>My Projects</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityCard}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#000" />
          <View style={styles.activityText}>
            <Text style={styles.activityTitle}>Contract Completed</Text>
            <Text style={styles.activitySubtitle}>Website Development</Text>
          </View>
        </View>
        <View style={styles.activityCard}>
          <Ionicons name="alert-circle-outline" size={20} color="#000" />
          <View style={styles.activityText}>
            <Text style={styles.activityTitle}>Milestone Due</Text>
            <Text style={styles.activitySubtitle}>Mobile App Design</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home-outline" size={24} color="#007AFF" />
          <Text style={[styles.navText, { color: "#007AFF" }]}>Home</Text>
        </TouchableOpacity>

        {/* 👇 Navigate to ProjectsScreen */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("ProjectsScreen")}
        >
          <Ionicons name="briefcase-outline" size={24} color="#333" />
          <Text style={styles.navText}>Projects</Text>
        </TouchableOpacity>

        {/* Navigate to WalletScreen */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("WalletScreen")}
        >
          <Ionicons name="wallet-outline" size={24} color="#333" />
          <Text style={styles.navText}>Wallet</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("ChatListScreen")}
        >
          <Ionicons name="chatbubble-outline" size={24} color="#333" />
          <Text style={styles.navText}>Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("ProfileScreen")}
        >
          <Ionicons name="person-outline" size={24} color="#333" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    padding: 16,
    paddingBottom: 80, // space for navbar
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  welcome: {
    fontSize: 16,
    color: "#555",
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
  },
  walletCard: {
    backgroundColor: "#f9f9f9",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  walletLabel: {
    fontSize: 14,
    color: "#777",
  },
  walletBalance: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 5,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  actionButton: {
    backgroundColor: "#f9f9f9",
    flex: 0.48,
    paddingVertical: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  actionText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  activityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  activityText: {
    marginLeft: 10,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  activitySubtitle: {
    fontSize: 12,
    color: "#777",
  },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    backgroundColor: "#fff",
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    color: "#333",
    marginTop: 2,
  },
});

