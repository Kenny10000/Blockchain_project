import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height: screenHeight } = Dimensions.get('window');

export default function JobDescriptionModal({ 
  visible, 
  onClose, 
  jobTitle, 
  description, 
  jobDetails = {} 
}) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{jobTitle}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Job Details */}
            {Object.keys(jobDetails).length > 0 && (
              <View style={styles.detailsSection}>
                <Text style={styles.sectionTitle}>Job Details</Text>
                {jobDetails.budget && (
                  <View style={styles.detailRow}>
                    <Ionicons name="cash-outline" size={16} color="#28a745" />
                    <Text style={styles.detailText}>Budget: ${jobDetails.budget}</Text>
                  </View>
                )}
                {jobDetails.category && (
                  <View style={styles.detailRow}>
                    <Ionicons name="folder-outline" size={16} color="#6c757d" />
                    <Text style={styles.detailText}>Category: {jobDetails.category}</Text>
                  </View>
                )}
                {jobDetails.status && (
                  <View style={styles.detailRow}>
                    <Ionicons name="flag-outline" size={16} color="#007AFF" />
                    <Text style={styles.detailText}>Status: {jobDetails.status}</Text>
                  </View>
                )}
                {jobDetails.createdAt && (
                  <View style={styles.detailRow}>
                    <Ionicons name="calendar-outline" size={16} color="#999" />
                    <Text style={styles.detailText}>
                      Posted: {new Date(jobDetails.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                )}
                {jobDetails.client && (
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={16} color="#333" />
                    <Text style={styles.detailText}>Client: {jobDetails.client.name}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Description Section */}
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>Description</Text>
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionText}>
                  {description || "No description provided."}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.closeFooterButton} onPress={onClose}>
              <Text style={styles.closeFooterButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '90%',
    maxHeight: screenHeight * 0.8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  detailsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  descriptionSection: {
    marginBottom: 10,
  },
  descriptionContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  descriptionText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  closeFooterButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeFooterButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
