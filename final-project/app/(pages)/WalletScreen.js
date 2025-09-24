// WalletScreen.js
import React from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function WalletScreen() {
  const navigation = useNavigation();

  const transactions = [
    { id: 1, title: "Payment from Client A", amount: "+$500", type: "credit" },
    { id: 2, title: "Withdrawal to Bank", amount: "-$200", type: "debit" },
    { id: 3, title: "Payment from Client B", amount: "+$350", type: "credit" },
  ];

  const handleConnectWallet = () => {
    // Later you can integrate WalletConnect or MetaMask SDK here
    Alert.alert("Connect Wallet", "Web3 wallet connection coming soon!");
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Wallet Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Wallet Balance</Text>
          <Text style={styles.balanceAmount}>$0.00</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="arrow-up-circle-outline" size={22} color="#fff" />
              <Text style={styles.actionText}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="arrow-down-circle-outline" size={22} color="#fff" />
              <Text style={styles.actionText}>Receive</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="add-circle-outline" size={22} color="#fff" />
              <Text style={styles.actionText}>Add Funds</Text>
            </TouchableOpacity>
          </View>

          {/* Connect Wallet Button */}
          <TouchableOpacity style={styles.connectButton} onPress={handleConnectWallet}>
            <Ionicons name="link-outline" size={20} color="#fff" />
            <Text style={styles.connectText}>Connect Wallet</Text>
          </TouchableOpacity>
        </View>

        {/* Transactions */}
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.map((tx) => (
          <View key={tx.id} style={styles.transactionItem}>
            <Ionicons
              name={tx.type === "credit" ? "arrow-down-outline" : "arrow-up-outline"}
              size={20}
              color={tx.type === "credit" ? "green" : "red"}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.txTitle}>{tx.title}</Text>
              <Text style={styles.txDate}>Sep 10, 2025</Text>
            </View>
            <Text
              style={[
                styles.txAmount,
                { color: tx.type === "credit" ? "green" : "red" },
              ]}
            >
              {tx.amount}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("client-dashboard")}
        >
          <Ionicons name="home-outline" size={24} color="#333" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="briefcase-outline" size={24} color="#333" />
          <Text style={styles.navText}>Projects</Text>
        </TouchableOpacity>

        {/* Wallet Highlighted */}
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="wallet-outline" size={24} color="#007AFF" />
          <Text style={[styles.navText, { color: "#007AFF" }]}>Wallet</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("ChatScreen")}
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
    padding: 20,
    paddingBottom: 100, // space for navbar
  },
  balanceCard: {
    backgroundColor: "#000",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  balanceLabel: {
    color: "#aaa",
    fontSize: 14,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginVertical: 10,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
    padding: 10,
    backgroundColor: "#007AFF",
    borderRadius: 10,
  },
  actionText: {
    marginTop: 4,
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  connectButton: {
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#34C759",
    paddingVertical: 12,
    borderRadius: 12,
  },
  connectText: {
    marginLeft: 8,
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  txTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  txDate: {
    fontSize: 12,
    color: "#777",
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "600",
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
