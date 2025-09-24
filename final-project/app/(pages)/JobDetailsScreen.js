import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function JobDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useUser();
  const { jobId } = route.params;

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch job details with applications
  const fetchJobDetails = async () => {
    if (!jobId || !user) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/${jobId}`);
      const data = await response.json();

      if (response.ok) {
        setJob(data.job);
        setApplications(data.job.applications || []);
      } else {
        Alert.alert("Error", data.message || "Failed to fetch job details");
      }
    } catch (error) {
      console.error("Error fetching job details:", error);
      Alert.alert("Error", "Unable to fetch job details");
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh job details
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobDetails();
    setRefreshing(false);
  };

  // Delete job
  const handleDeleteJob = () => {
    Alert.alert(
      "Delete Job",
      "Are you sure you want to delete this job? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: deleteJob,
        },
      ]
    );
  };

  const deleteJob = async () => {
    if (!jobId || !user) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/${jobId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          clientId: user._id || user.id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Job deleted successfully", [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert("Error", data.message || "Failed to delete job");
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      Alert.alert("Error", "Unable to delete job");
    } finally {
      setIsDeleting(false);
    }
  };

  // Assign freelancer to job
  const handleAssignFreelancer = (freelancerId) => {
    Alert.alert(
      "Assign Freelancer",
      "Are you sure you want to assign this freelancer to the job?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Assign",
          onPress: () => assignFreelancer(freelancerId),
        },
      ]
    );
  };

  const assignFreelancer = async (freelancerId) => {
    if (!jobId || !user) return;

    try {
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/${jobId}/assign`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          freelancerId: freelancerId,
          clientId: user._id || user.id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Freelancer assigned successfully");
        // Refresh job details to show updated status
        await fetchJobDetails();
      } else {
        Alert.alert("Error", data.message || "Failed to assign freelancer");
      }
    } catch (error) {
      console.error("Error assigning freelancer:", error);
      Alert.alert("Error", "Unable to assign freelancer");
    }
  };

  // Start chat with freelancer
  const handleStartChat = async (freelancerId, freelancerName) => {
    if (!jobId || !user) return;

    try {
      const response = await fetch("http://192.168.50.89:5000/api/chat/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobId: jobId,
          clientId: user._id || user.id,
          freelancerId: freelancerId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Chat Started", `Chat room created with ${freelancerName}`, [
          {
            text: "OK",
            onPress: () => {
              // Navigate to chat list screen
              navigation.navigate("ChatListScreen");
            }
          }
        ]);
        // Refresh job details to show updated status
        await fetchJobDetails();
      } else {
        Alert.alert("Error", data.message || "Failed to start chat");
      }
    } catch (error) {
      console.error("Error starting chat:", error);
      Alert.alert("Error", "Unable to start chat");
    }
  };

  // Open existing chat
  const handleOpenChat = async (freelancerId, freelancerName) => {
    // Find existing chat for this job and freelancer
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/chat/user/${user._id || user.id}`);
      const data = await response.json();

      if (response.ok) {
        const chat = data.chats.find(c => 
          c.job._id === jobId && 
          c.freelancer._id === freelancerId
        );

        if (chat) {
          navigation.navigate("ChatListScreen");
        } else {
          Alert.alert("Error", "Chat room not found");
        }
      } else {
        Alert.alert("Error", "Failed to find chat room");
      }
    } catch (error) {
      console.error("Error opening chat:", error);
      Alert.alert("Error", "Unable to open chat");
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [jobId, user]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading job details...</Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#ff6b6b" />
        <Text style={styles.errorText}>Job not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Job Information */}
        <View style={styles.jobCard}>
          <View style={styles.jobHeader}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(job.status) }]}>
              <Text style={styles.statusText}>{job.status}</Text>
            </View>
          </View>

          <Text style={styles.jobDescription}>{job.description}</Text>

          <View style={styles.jobDetails}>
            {job.budget && (
              <Text style={styles.detailText}>💰 Budget: ${job.budget}</Text>
            )}
            {job.category && (
              <Text style={styles.detailText}>📂 Category: {job.category}</Text>
            )}
            {job.skills && job.skills.length > 0 && (
              <Text style={styles.detailText}>
                🛠️ Skills: {job.skills.join(", ")}
              </Text>
            )}
            {job.deadline && (
              <Text style={styles.detailText}>
                📅 Deadline: {new Date(job.deadline).toLocaleDateString()}
              </Text>
            )}
            <Text style={styles.detailText}>
              📅 Posted: {new Date(job.createdAt).toLocaleDateString()}
            </Text>
          </View>

          {/* Delete Button (only for Open jobs) */}
          {job.status === "Open" && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDeleteJob}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={20} color="#fff" />
                  <Text style={styles.deleteButtonText}>Delete Job</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Applications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Applications ({applications.length})
          </Text>

          {applications.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No applications yet</Text>
              <Text style={styles.emptySubtext}>
                Freelancers will appear here when they apply for your job
              </Text>
            </View>
          ) : (
            applications.map((application, index) => (
              <View key={index} style={styles.applicationCard}>
                <View style={styles.applicationHeader}>
                  <View style={styles.freelancerInfo}>
                    <Ionicons name="person-circle-outline" size={40} color="#007AFF" />
                    <View style={styles.freelancerDetails}>
                      <Text style={styles.freelancerName}>
                        {application.freelancer?.name || "Unknown Freelancer"}
                      </Text>
                      <Text style={styles.freelancerEmail}>
                        {application.freelancer?.email || "No email"}
                      </Text>
                      
                      {/* Freelancer Skills */}
                      {application.freelancer?.skills && application.freelancer.skills.length > 0 && (
                        <Text style={styles.freelancerSkills}>
                          🛠️ Skills: {application.freelancer.skills.join(", ")}
                        </Text>
                      )}
                      
                      {/* Freelancer Experience */}
                      {application.freelancer?.experience && (
                        <Text style={styles.freelancerExperience}>
                          💼 Experience: {application.freelancer.experience}
                        </Text>
                      )}
                      
                      {/* Freelancer Rating */}
                      {application.freelancer?.rating > 0 && (
                        <Text style={styles.freelancerRating}>
                          ⭐ Rating: {application.freelancer.rating}/5
                        </Text>
                      )}
                      
                      {/* Freelancer Stats */}
                      {(application.freelancer?.completedJobs > 0 || application.freelancer?.totalJobs > 0) && (
                        <Text style={styles.freelancerStats}>
                          📊 Jobs: {application.freelancer.completedJobs || 0} completed, {application.freelancer.totalJobs || 0} total
                        </Text>
                      )}
                      
                      <Text style={styles.applicationDate}>
                        Applied: {new Date(application.appliedAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getApplicationStatusColor(application.status) }]}>
                    <Text style={styles.statusText}>{application.status}</Text>
                  </View>
                </View>

                {application.message && (
                  <Text style={styles.applicationMessage}>
                    "{application.message}"
                  </Text>
                )}

                {job.status === "Open" && application.status === "Pending" && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.chatButton}
                      onPress={() => handleStartChat(application.freelancer._id, application.freelancer.name)}
                    >
                      <Ionicons name="chatbubble-outline" size={16} color="#fff" />
                      <Text style={styles.chatButtonText}>Start Chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.assignButton}
                      onPress={() => handleAssignFreelancer(application.freelancer._id)}
                    >
                      <Ionicons name="checkmark-outline" size={16} color="#fff" />
                      <Text style={styles.assignButtonText}>Assign</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {application.status === "Chat" && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.chatActiveButton}
                      onPress={() => handleOpenChat(application.freelancer._id, application.freelancer.name)}
                    >
                      <Ionicons name="chatbubble" size={16} color="#fff" />
                      <Text style={styles.chatActiveButtonText}>Open Chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.assignButton}
                      onPress={() => handleAssignFreelancer(application.freelancer._id)}
                    >
                      <Ionicons name="checkmark-outline" size={16} color="#fff" />
                      <Text style={styles.assignButtonText}>Assign</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// Helper functions
const getStatusColor = (status) => {
  switch (status) {
    case "Open":
      return "#28a745";
    case "In Progress":
      return "#ffc107";
    case "Completed":
      return "#6c757d";
    case "Cancelled":
      return "#dc3545";
    default:
      return "#6c757d";
  }
};

const getApplicationStatusColor = (status) => {
  switch (status) {
    case "Pending":
      return "#ffc107";
    case "Accepted":
      return "#28a745";
    case "Rejected":
      return "#dc3545";
    default:
      return "#6c757d";
  }
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: "#666",
    marginTop: 10,
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 15,
    backgroundColor: "#007AFF",
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  headerRight: {
    width: 34,
  },
  container: {
    flex: 1,
    padding: 15,
  },
  jobCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  jobDescription: {
    fontSize: 16,
    color: "#555",
    lineHeight: 24,
    marginBottom: 15,
  },
  jobDetails: {
    marginBottom: 20,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dc3545",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
    backgroundColor: "#fff",
    borderRadius: 12,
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
  },
  applicationCard: {
    backgroundColor: "#fff",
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
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  freelancerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  freelancerDetails: {
    marginLeft: 12,
    flex: 1,
  },
  freelancerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  freelancerEmail: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  freelancerSkills: {
    fontSize: 12,
    color: "#007AFF",
    marginTop: 3,
    fontWeight: "500",
  },
  freelancerExperience: {
    fontSize: 12,
    color: "#28a745",
    marginTop: 2,
    fontWeight: "500",
  },
  freelancerRating: {
    fontSize: 12,
    color: "#ffc107",
    marginTop: 2,
    fontWeight: "500",
  },
  freelancerStats: {
    fontSize: 12,
    color: "#6c757d",
    marginTop: 2,
    fontWeight: "500",
  },
  applicationDate: {
    fontSize: 12,
    color: "#999",
    marginTop: 5,
  },
  applicationMessage: {
    fontSize: 14,
    color: "#555",
    fontStyle: "italic",
    marginTop: 10,
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 15,
  },
  assignButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#28a745",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  assignButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 5,
  },
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginRight: 8,
  },
  chatButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 5,
  },
  chatActiveButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6c757d",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginRight: 8,
  },
  chatActiveButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 5,
  },
});
