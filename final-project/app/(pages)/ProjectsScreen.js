import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView, 
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function ProjectsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("active");

  const [activeProjects, setActiveProjects] = useState([]);
  const [completedProjects, setCompletedProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedDescriptions, setExpandedDescriptions] = useState({});

  // Fetch jobs from database
  const fetchJobs = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/jobs/client/${user._id || user.id}`);
      const data = await response.json();

      if (response.ok) {
        const activeJobs = data.jobs.filter(job => job.status === 'Open' || job.status === 'In Progress');
        const completedJobs = data.jobs.filter(job => job.status === 'Completed' || job.status === 'Cancelled');
        
        setActiveProjects(activeJobs);
        setCompletedProjects(completedJobs);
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

  // Handle toggling description visibility
  const toggleDescription = (projectId) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [projectId]: !prev[projectId]
    }));
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Projects</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("UploadJobScreen")}
          style={styles.postButton}
        >
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.postButtonText}>Post Job</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "active" && styles.activeTab]}
          onPress={() => setActiveTab("active")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "active" && styles.activeTabText,
            ]}
          >
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "completed" && styles.activeTab]}
          onPress={() => setActiveTab("completed")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "completed" && styles.activeTabText,
            ]}
          >
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      {/* Project List */}
      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <Text style={styles.emptyText}>Loading projects...</Text>
        ) : activeTab === "active" ? (
          activeProjects.length > 0 ? (
            activeProjects.map((project) => (
              <View key={project._id} style={styles.projectCard}>
                <View style={{ flex: 1 }}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.projectTitle}>{project.title}</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{project.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.projectClient}>
                    Posted by {project.client?.name || "You"}
                  </Text>
                  
                  {/* Description Toggle */}
                  <View style={styles.descriptionSection}>
                    <TouchableOpacity
                      style={styles.descriptionToggle}
                      onPress={() => toggleDescription(project._id)}
                    >
                      <Text style={styles.eyeIcon}>👁️</Text>
                      <Text style={styles.toggleText}>
                        {expandedDescriptions[project._id] ? 'Hide Description' : 'Show Description'}
                      </Text>
                    </TouchableOpacity>
                    
                    {expandedDescriptions[project._id] && (
                      <View style={styles.descriptionContainer}>
                        <Text style={styles.projectDescription}>
                          {project.description || "No description available"}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  {project.budget && (
                    <Text style={styles.budgetText}>💰 Budget: ${project.budget}</Text>
                  )}
                  {project.category && (
                    <Text style={styles.categoryText}>📂 {project.category}</Text>
                  )}
                  <Text style={styles.dateText}>
                    📅 {new Date(project.createdAt).toLocaleDateString()}
                  </Text>
                  
                  {/* Details Button */}
                  <TouchableOpacity
                    style={styles.detailsButton}
                    onPress={() => navigation.navigate("JobDetailsScreen", { jobId: project._id })}
                  >
                    <Ionicons name="eye-outline" size={16} color="#007AFF" />
                    <Text style={styles.detailsButtonText}>Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>
              No active projects. Post a job to get started!
            </Text>
          )
        ) : completedProjects.length > 0 ? (
          completedProjects.map((project) => (
            <View key={project._id} style={styles.projectCard}>
              <View style={{ flex: 1 }}>
                <View style={styles.cardHeader}>
                  <Text style={styles.projectTitle}>{project.title}</Text>
                  <View style={[styles.badge, { backgroundColor: "green" }]}>
                    <Text style={styles.badgeText}>{project.status}</Text>
                  </View>
                </View>
                <Text style={styles.projectClient}>
                  Posted by {project.client?.name || "You"}
                </Text>
                
                {/* Description Toggle */}
                <View style={styles.descriptionSection}>
                  <TouchableOpacity
                    style={styles.descriptionToggle}
                    onPress={() => toggleDescription(project._id)}
                  >
                    <Text style={styles.eyeIcon}>👁️</Text>
                    <Text style={styles.toggleText}>
                      {expandedDescriptions[project._id] ? 'Hide Description' : 'Show Description'}
                    </Text>
                  </TouchableOpacity>
                  
                  {expandedDescriptions[project._id] && (
                    <View style={styles.descriptionContainer}>
                      <Text style={styles.projectDescription}>
                        {project.description || "No description available"}
                      </Text>
                    </View>
                  )}
                </View>
                
                {project.budget && (
                  <Text style={styles.budgetText}>💰 Budget: ${project.budget}</Text>
                )}
                <Text style={styles.dateText}>
                  📅 {new Date(project.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No completed projects yet.</Text>
        )}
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

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#007AFF",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  postButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#005BBB",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  postButtonText: {
    color: "#fff",
    marginLeft: 5,
    fontSize: 14,
    fontWeight: "600",
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#f2f2f2",
    paddingVertical: 10,
  },
  tab: { paddingVertical: 6, paddingHorizontal: 20, borderRadius: 20 },
  activeTab: { backgroundColor: "#007AFF" },
  tabText: { fontSize: 14, color: "#555", fontWeight: "500" },
  activeTabText: { color: "#fff", fontWeight: "600" },
  container: { flex: 1, padding: 15, marginBottom: 60 },
  projectCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  projectTitle: { fontSize: 16, fontWeight: "600" },
  projectClient: { fontSize: 12, color: "#666", marginBottom: 6 },
  projectDescription: { fontSize: 13, color: "#444", marginBottom: 6 },
  badge: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "600" },
  dateText: { fontSize: 11, color: "#777" },
  budgetText: { fontSize: 12, color: "#28a745", fontWeight: "600", marginTop: 4 },
  categoryText: { fontSize: 12, color: "#6c757d", marginTop: 2 },
  completedText: {
    fontSize: 12,
    color: "green",
    fontWeight: "600",
    marginTop: 5,
  },
  descriptionSection: {
    marginVertical: 8,
  },
  descriptionToggle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3cd",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ffeaa7",
    alignSelf: "flex-start",
  },
  eyeIcon: {
    fontSize: 14,
    marginRight: 5,
  },
  toggleText: {
    color: "#856404",
    fontSize: 12,
    fontWeight: "600",
  },
  descriptionContainer: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 6,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#007AFF",
  },
  projectDescription: {
    fontSize: 13,
    color: "#444",
    lineHeight: 18,
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f8ff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  detailsButtonText: {
    color: "#007AFF",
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
