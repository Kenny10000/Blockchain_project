// UploadJobScreen.js
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../contexts/UserContext";

export default function UploadJobScreen() {
  const navigation = useNavigation();
  const { user } = useUser();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [category, setCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title || !description) {
      Alert.alert("Error", "Please fill in all required fields.");
      return;
    }

    if (!user) {
      Alert.alert("Error", "You must be logged in to post a job.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("http://192.168.50.89:5000/api/jobs/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          clientId: user._id || user.id,
          budget: budget ? parseFloat(budget) : undefined,
          category: category || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Job posted successfully!", [
          {
            text: "OK",
            onPress: () => {
              // Navigate back to projects screen
              navigation.navigate("ProjectsScreen");
            },
          },
        ]);
      } else {
        Alert.alert("Error", data.message || "Failed to post job.");
      }
    } catch (error) {
      console.error("Post job error:", error);
      Alert.alert("Error", "Unable to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Upload a New Job</Text>

      <Text style={styles.label}>Job Title</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter job title"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, { height: 100 }]}
        placeholder="Enter job description"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>Budget (Optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter budget amount"
        keyboardType="numeric"
        value={budget}
        onChangeText={setBudget}
      />

      <Text style={styles.label}>Category (Optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Web Development, Design, Writing"
        value={category}
        onChangeText={setCategory}
      />

      <TouchableOpacity 
        style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]} 
        onPress={handleSubmit}
        disabled={isSubmitting}
      >
        <Text style={styles.submitText}>
          {isSubmitting ? "Posting..." : "Submit Job"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flexGrow: 1,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
  },
  submitButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontWeight: "600",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
});
