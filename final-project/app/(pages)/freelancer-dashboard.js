import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function FreelancerDashboard() {
  const navigation = useNavigation();
  const { user } = useUser();
  
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch freelancer applications
  const fetchApplications = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/freelancer/${user._id || user.id}`);
      const data = await response.json();

      if (response.ok) {
        setApplications(data.applications || []);
      } else {
        console.error('Failed to fetch applications:', data.message);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh applications
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchApplications();
    setRefreshing(false);
  };

  // Fetch applications when component mounts or user changes
  useEffect(() => {
    fetchApplications();
  }, [user]);

  // Refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchApplications();
    }, [user])
  );

  // Handle application press - navigate to chat list if status is Chat, otherwise to projects
  const handleApplicationPress = async (application) => {
    if (application.application.status === "Chat") {
      // Navigate to chat list screen
      navigation.navigate("ChatListScreen");
    } else {
      // Navigate to projects screen for other statuses
      navigation.navigate("FreelancerProjectsScreen");
    }
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView 
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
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

        {/* My Applications Section */}
        <Text style={styles.sectionTitle}>My Applications</Text>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading applications...</Text>
          </View>
        ) : applications.length > 0 ? (
          applications.map((application) => (
            <TouchableOpacity
              key={application.jobId}
              style={styles.applicationCard}
              onPress={() => handleApplicationPress(application)}
            >
              <View style={styles.applicationHeader}>
                <Ionicons name="briefcase-outline" size={20} color="#000" />
                <View style={styles.applicationInfo}>
                  <Text style={styles.jobTitle}>{application.jobTitle}</Text>
                  <Text style={styles.clientName}>Client: {application.client?.name || "Unknown"}</Text>
                  {application.jobBudget && (
                    <Text style={styles.jobBudget}>💰 Budget: ${application.jobBudget}</Text>
                  )}
                  {application.jobCategory && (
                    <Text style={styles.jobCategory}>📂 {application.jobCategory}</Text>
                  )}
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(application.application.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(application.application.status)}</Text>
                </View>
              </View>
              <Text style={styles.applicationDate}>
                Applied: {new Date(application.application.appliedAt).toLocaleDateString()}
              </Text>
              {application.application.message && (
                <Text style={styles.applicationMessage}>
                  "{application.application.message}"
                </Text>
              )}
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No applications yet</Text>
            <Text style={styles.emptySubtext}>
              Apply for jobs to see them here
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigation.navigate("FreelancerProjectsScreen")}
            >
              <Text style={styles.browseButtonText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home-outline" size={24} color="#007AFF" />
          <Text style={[styles.navText, { color: "#007AFF" }]}>Home</Text>
        </TouchableOpacity>

        {/* 👇 FreelancerProjectsScreen link */}
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("FreelancerProjectsScreen")}
        >
          <Ionicons name="briefcase-outline" size={24} color="#333" />
          <Text style={styles.navText}>Projects</Text>
        </TouchableOpacity>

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

// Helper functions for status display
const getStatusColor = (status) => {
  switch (status) {
    case "Pending":
      return "#ffc107";
    case "Chat":
      return "#007AFF";
    case "Accepted":
      return "#28a745";
    case "Rejected":
      return "#dc3545";
    default:
      return "#6c757d";
  }
};

const getStatusText = (status) => {
  switch (status) {
    case "Pending":
      return "Pending";
    case "Chat":
      return "In Chat";
    case "Accepted":
      return "Assigned";
    case "Rejected":
      return "Rejected";
    default:
      return "Unknown";
  }
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  container: { padding: 16, paddingBottom: 80 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  welcome: { fontSize: 16, color: "#555" },
  name: { fontSize: 18, fontWeight: "bold" },
  walletCard: {
    backgroundColor: "#f9f9f9",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },
  walletLabel: { fontSize: 14, color: "#777" },
  walletBalance: { fontSize: 20, fontWeight: "bold", marginTop: 5 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  loadingContainer: {
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  applicationCard: {
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  applicationHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  applicationInfo: {
    flex: 1,
    marginLeft: 10,
  },
  jobTitle: { 
    fontSize: 16, 
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  clientName: { 
    fontSize: 12, 
    color: "#666",
    marginBottom: 2,
  },
  jobBudget: { 
    fontSize: 12, 
    color: "#28a745",
    fontWeight: "500",
    marginBottom: 2,
  },
  jobCategory: { 
    fontSize: 12, 
    color: "#6c757d",
    marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  statusText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  applicationDate: {
    fontSize: 11,
    color: "#999",
    marginTop: 5,
  },
  applicationMessage: {
    fontSize: 12,
    color: "#555",
    fontStyle: "italic",
    marginTop: 8,
    padding: 8,
    backgroundColor: "#fff",
    borderRadius: 6,
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 10,
    fontWeight: "500",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 5,
    textAlign: "center",
    marginBottom: 20,
  },
  browseButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  browseButtonText: {
    color: "#fff",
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
  navItem: { alignItems: "center" },
  navText: { fontSize: 12, color: "#333", marginTop: 2 },
});
