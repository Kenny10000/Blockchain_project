import React, { useState, useEffect } from "react";
import {
  StyleSheet, Text, View, TouchableOpacity,
  TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function ChatScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useUser();
  const { chatId, freelancerName, jobTitle } = route.params || {};

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatInfo, setChatInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch chat messages
  const fetchMessages = async () => {
    if (!chatId || !user) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://192.168.50.89:5000/api/chat/${chatId}/messages`);
      const data = await response.json();

      if (response.ok) {
        setMessages(data.messages || []);
      } else {
        console.error('Failed to fetch messages:', data.message);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch chat info
  const fetchChatInfo = async () => {
    if (!chatId) return;

    try {
      const response = await fetch(`http://192.168.50.89:5000/api/chat/${chatId}`);
      const data = await response.json();

      if (response.ok) {
        setChatInfo(data.chat);
      } else {
        console.error('Failed to fetch chat info:', data.message);
      }
    } catch (error) {
      console.error('Error fetching chat info:', error);
    }
  };

  const handleSend = async () => {
    if (message.trim() === "" || !chatId || !user) return;

    try {
      const response = await fetch(`http://192.168.50.89:5000/api/chat/${chatId}/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          senderId: user._id || user.id,
          content: message.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("");
        // Refresh messages
        await fetchMessages();
      } else {
        Alert.alert("Error", data.message || "Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      Alert.alert("Error", "Unable to send message");
    }
  };

  useEffect(() => {
    if (chatId) {
      fetchChatInfo();
      fetchMessages();
    }
  }, [chatId, user]);

  // Determine the other person's name
  const getOtherPersonName = () => {
    if (!chatInfo || !user) return freelancerName || "Unknown";
    
    if (user.role === "Client") {
      return chatInfo.freelancer?.name || freelancerName || "Freelancer";
    } else {
      return chatInfo.client?.name || freelancerName || "Client";
    }
  };

  // Determine if message is from current user
  const isMessageFromCurrentUser = (message) => {
    return message.sender._id === (user._id || user.id);
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{getOtherPersonName()}</Text>
          {jobTitle && <Text style={styles.jobTitle}>{jobTitle}</Text>}
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Chat Messages */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.chatContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading messages...</Text>
            </View>
          ) : messages.length > 0 ? (
            messages.map((msg, index) => (
              <View
                key={index}
                style={[
                  styles.messageBubble,
                  isMessageFromCurrentUser(msg) ? styles.sent : styles.received,
                ]}
              >
                <Text style={[styles.messageText, !isMessageFromCurrentUser(msg) && { color: "#000" }]}>
                  {msg.content}
                </Text>
                <Text style={styles.messageTime}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubtext}>Start the conversation!</Text>
            </View>
          )}
        </ScrollView>

        {/* Input Box */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={message}
            onChangeText={setMessage}
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <Ionicons name="send" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Navbar */}
      <View style={styles.navbar}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("client-dashboard")}>
          <Ionicons name="home-outline" size={24} color="#333" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="briefcase-outline" size={24} color="#333" />
          <Text style={styles.navText}>Projects</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="wallet-outline" size={24} color="#333" />
          <Text style={styles.navText}>Wallet</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="chatbubble-outline" size={24} color="#007AFF" />
          <Text style={[styles.navText, { color: "#007AFF" }]}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("ProfileScreen")}>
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
    flexDirection: "row", 
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 15,
    backgroundColor: "#007AFF",
  },
  headerInfo: {
    flex: 1,
    alignItems: "center",
  },
  headerRight: {
    width: 24,
  },
  name: { 
    fontSize: 18, 
    fontWeight: "bold", 
    color: "#fff",
  },
  jobTitle: { 
    fontSize: 12, 
    color: "#fff", 
    opacity: 0.8,
    marginTop: 2,
  },
  chatContainer: { flex: 1, padding: 15 },
  loadingContainer: {
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 5,
  },
  messageBubble: { 
    padding: 12, 
    borderRadius: 12, 
    marginBottom: 8, 
    maxWidth: "80%" 
  },
  sent: { 
    backgroundColor: "#007AFF", 
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  received: { 
    backgroundColor: "#f0f0f0", 
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  messageText: { 
    color: "#fff",
    fontSize: 16,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
    textAlign: "right",
  },
  inputContainer: {
    flexDirection: "row", alignItems: "center",
    padding: 10, borderTopWidth: 1, borderTopColor: "#ddd", backgroundColor: "#fff",
  },
  input: { flex: 1, borderWidth: 1, borderColor: "#ddd", borderRadius: 20, paddingHorizontal: 15, height: 40 },
  sendButton: { backgroundColor: "#000", borderRadius: 20, padding: 10, marginLeft: 8 },
  navbar: {
    flexDirection: "row", justifyContent: "space-around",
    alignItems: "center", paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: "#ddd", backgroundColor: "#fff",
  },
  navItem: { alignItems: "center" },
  navText: { fontSize: 12, color: "#333", marginTop: 2 },
});
