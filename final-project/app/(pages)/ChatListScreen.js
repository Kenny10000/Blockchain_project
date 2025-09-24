import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function ChatListScreen() {
  const navigation = useNavigation();
  const { user } = useUser();
  
  const [chats, setChats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch user's chat list
  const fetchChats = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/chat/user/${user._id || user.id}`);
      const data = await response.json();

      if (response.ok) {
        setChats(data.chats || []);
      } else {
        console.error('Failed to fetch chats:', data.message);
        Alert.alert("Error", data.message || "Failed to load chats");
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
      Alert.alert("Error", "Unable to connect to server");
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh chats
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchChats();
    setRefreshing(false);
  };

  // Fetch chats when component mounts or user changes
  useEffect(() => {
    fetchChats();
  }, [user]);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchChats();
    }, [user])
  );

  // Handle chat item press
  const handleChatPress = (chat) => {
    navigation.navigate("ChatScreen", {
      chatId: chat._id,
      freelancerName: chat.otherUser.name,
      jobTitle: chat.job.title,
      otherUserId: chat.otherUser._id
    });
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffInHours = (now - messageTime) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return messageTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return messageTime.toLocaleDateString([], { weekday: 'short' });
    } else {
      return messageTime.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  // Get user avatar initials
  const getAvatarInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Render chat item
  const renderChatItem = ({ item: chat }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => handleChatPress(chat)}
    >
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getAvatarInitials(chat.otherUser.name)}
          </Text>
        </View>
        {chat.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.userName} numberOfLines={1}>
            {chat.otherUser.name}
          </Text>
          <Text style={styles.timestamp}>
            {formatTimestamp(chat.lastMessageAt)}
          </Text>
        </View>

        <View style={styles.chatPreview}>
          <Text style={styles.jobTitle} numberOfLines={1}>
            📋 {chat.job.title}
          </Text>
          {chat.job.budget && (
            <Text style={styles.jobBudget}>
              💰 ${chat.job.budget}
            </Text>
          )}
        </View>

        {chat.lastMessage ? (
          <View style={styles.messagePreview}>
            <Text style={[
              styles.lastMessage,
              chat.unreadCount > 0 && styles.unreadMessage
            ]} numberOfLines={1}>
              {chat.lastMessage.sender.toString() === (user._id || user.id) 
                ? "You: " 
                : ""
              }
              {chat.lastMessage.content}
            </Text>
          </View>
        ) : (
          <Text style={styles.noMessage}>
            No messages yet
          </Text>
        )}

        {/* Show skills for freelancers */}
        {!chat.isClient && chat.otherUser.skills && chat.otherUser.skills.length > 0 && (
          <View style={styles.skillsContainer}>
            {chat.otherUser.skills.slice(0, 3).map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
            {chat.otherUser.skills.length > 3 && (
              <Text style={styles.moreSkills}>
                +{chat.otherUser.skills.length - 3} more
              </Text>
            )}
          </View>
        )}
      </View>

      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>No chats yet</Text>
      <Text style={styles.emptySubtitle}>
        {user?.role === "Client" 
          ? "Start chatting with freelancers who apply to your jobs"
          : "Apply for jobs to start chatting with clients"
        }
      </Text>
      <TouchableOpacity
        style={styles.browseButton}
        onPress={() => {
          if (user?.role === "Client") {
            navigation.navigate("ProjectsScreen");
          } else {
            navigation.navigate("FreelancerProjectsScreen");
          }
        }}
      >
        <Text style={styles.browseButtonText}>
          {user?.role === "Client" ? "View My Jobs" : "Browse Jobs"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading chats...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chats</Text>
        <Text style={styles.headerSubtitle}>
          {chats.length} {chats.length === 1 ? 'conversation' : 'conversations'}
        </Text>
      </View>

      {chats.length > 0 ? (
        <FlatList
          data={chats}
          keyExtractor={(item) => item._id}
          renderItem={renderChatItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        renderEmptyState()
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  listContainer: {
    paddingBottom: 20,
  },
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    backgroundColor: "#fff",
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  unreadBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#ff3b30",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  unreadText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  chatContent: {
    flex: 1,
    marginRight: 8,
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    flex: 1,
  },
  timestamp: {
    fontSize: 12,
    color: "#666",
  },
  chatPreview: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 13,
    color: "#007AFF",
    fontWeight: "500",
    flex: 1,
  },
  jobBudget: {
    fontSize: 12,
    color: "#28a745",
    fontWeight: "500",
    marginLeft: 8,
  },
  messagePreview: {
    marginTop: 2,
  },
  lastMessage: {
    fontSize: 14,
    color: "#666",
  },
  unreadMessage: {
    fontWeight: "600",
    color: "#000",
  },
  noMessage: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
    marginTop: 2,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
  },
  skillTag: {
    backgroundColor: "#e9ecef",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 6,
    marginBottom: 4,
  },
  skillText: {
    fontSize: 10,
    color: "#495057",
    fontWeight: "500",
  },
  moreSkills: {
    fontSize: 10,
    color: "#6c757d",
    fontStyle: "italic",
    marginTop: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  browseButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
