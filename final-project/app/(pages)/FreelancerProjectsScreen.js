import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRoute, useNavigation, useFocusEffect } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function FreelancerProjectsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useUser();

  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedDescriptions, setExpandedDescriptions] = useState({});

  // Fetch all available jobs from database
  const fetchJobs = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const freelancerId = user._id || user.id;
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/all?status=Open&freelancerId=${freelancerId}`);
      const data = await response.json();

      if (response.ok) {
        setJobs(data.jobs);
      } else {
        console.error('Failed to fetch jobs:', data.message);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh jobs
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
    setRefreshing(false);
  };

  // Fetch jobs when component mounts or user changes
  useEffect(() => {
    fetchJobs();
  }, [user]);

  // Refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchJobs();
    }, [user])
  );

  const applyForJob = async (jobId, jobTitle) => {
    if (!user) {
      Alert.alert("Error", "You must be logged in to apply for jobs.");
      return;
    }

    try {
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/${jobId}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          freelancerId: user._id || user.id,
          message: `I'm interested in working on this ${jobTitle} project.`
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Application Sent ✅", `You applied for ${jobTitle}`);
        // Refresh jobs to update the list
        fetchJobs();
      } else {
        Alert.alert("Error", data.message || "Failed to apply for job.");
      }
    } catch (error) {
      console.error("Apply for job error:", error);
      Alert.alert("Error", "Unable to connect to the server.");
    }
  };

  // Handle opening chat for freelancer - navigate to chat list
  const handleOpenChat = async (jobId, jobTitle) => {
    // Navigate to chat list screen instead of directly to chat
    navigation.navigate("ChatListScreen");
  };

  // Handle toggling description visibility
  const toggleDescription = (jobId) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [jobId]: !prev[jobId]
    }));
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Available Jobs</Text>
      </View>

      {/* Job List */}
      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <Text style={styles.emptyText}>Loading jobs...</Text>
        ) : jobs.length > 0 ? (
          jobs.map((job) => (
            <View key={job._id} style={styles.jobCard}>
              <View style={styles.jobHeader}>
                <View style={styles.jobTitleContainer}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.jobClient}>Posted by {job.client?.name || "Unknown"}</Text>
                </View>
                <TouchableOpacity
                  style={styles.descriptionToggle}
                  onPress={() => toggleDescription(job._id)}
                >
                  <Text style={styles.eyeIcon}>👁️</Text>
                </TouchableOpacity>
              </View>
              
              {/* Description Toggle */}
              {expandedDescriptions[job._id] && (
                <View style={styles.descriptionContainer}>
                  <Text style={styles.jobDescription}>
                    {job.description || "No description available"}
                  </Text>
                </View>
              )}
              
              {job.budget && (
                <Text style={styles.budgetText}>💰 Budget: ${job.budget}</Text>
              )}
              {job.category && (
                <Text style={styles.categoryText}>📂 {job.category}</Text>
              )}
              <Text style={styles.dateText}>
                📅 {new Date(job.createdAt).toLocaleDateString()}
              </Text>
              
              {/* Application Status Button */}
              {job.hasApplied ? (
                <View style={styles.appliedContainer}>
                  <View style={[styles.statusBadge, { backgroundColor: getApplicationStatusColor(job.applicationStatus) }]}>
                    <Text style={styles.statusText}>{getApplicationStatusText(job.applicationStatus)}</Text>
                  </View>
                  {job.applicationDate && (
                    <Text style={styles.appliedDateText}>
                      Applied: {new Date(job.applicationDate).toLocaleDateString()}
                    </Text>
                  )}
                  
                  {/* Chat Button for Chat status */}
                  {job.applicationStatus === "Chat" && (
                    <TouchableOpacity
                      style={styles.chatButton}
                      onPress={() => handleOpenChat(job._id, job.title)}
                    >
                      <Ionicons name="chatbubble-outline" size={16} color="#fff" />
                      <Text style={styles.chatButtonText}>Open Chat</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={() => applyForJob(job._id, job.title)}
                >
                  <Text style={styles.applyButtonText}>Apply</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No jobs available yet.</Text>
        )}
      </ScrollView>

      {/* Bottom Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation.navigate("freelancer-dashboard")}
        >
          <Ionicons name="home-outline" size={24} color="#333" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        {/* Projects Highlighted */}
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="briefcase-outline" size={24} color="#007AFF" />
          <Text style={[styles.navText, { color: "#007AFF" }]}>Projects</Text>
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

// Helper functions for application status display
const getApplicationStatusColor = (status) => {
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

const getApplicationStatusText = (status) => {
  switch (status) {
    case "Pending":
      return "Applied";
    case "Chat":
      return "In Chat";
    case "Accepted":
      return "Assigned";
    case "Rejected":
      return "Rejected";
    default:
      return "Applied";
  }
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#007AFF",
    alignItems: "center",
  },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  container: { flex: 1, padding: 15, marginBottom: 60 },
  jobCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  jobTitleContainer: {
    flex: 1,
    marginRight: 10,
  },
  jobTitle: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  jobClient: { fontSize: 12, color: "#666" },
  descriptionToggle: {
    backgroundColor: "#fff3cd",
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ffeaa7",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 40,
  },
  eyeIcon: {
    fontSize: 16,
  },
  descriptionContainer: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 6,
    marginVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#007AFF",
  },
  jobDescription: {
    fontSize: 13,
    color: "#444",
    lineHeight: 18,
  },
  budgetText: { fontSize: 12, color: "#28a745", fontWeight: "600", marginBottom: 4 },
  categoryText: { fontSize: 12, color: "#6c757d", marginBottom: 4 },
  dateText: { fontSize: 11, color: "#777", marginBottom: 10 },
  applyButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  appliedContainer: {
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 4,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  appliedDateText: {
    fontSize: 11,
    color: "#999",
  },
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 8,
    alignSelf: "center",
  },
  chatButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 5,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
    color: "#666",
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
