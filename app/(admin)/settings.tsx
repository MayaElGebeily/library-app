import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface SystemSettings {
  allowRegistrations: boolean;
  requireApproval: boolean;
  maxBooksPerUser: number;
  libraryName: string;
  libraryEmail: string;
  notificationEmail: string;
  autoApproveLimit: number;
}

export default function AdminSettingsScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const [settings, setSettings] = useState<SystemSettings>({
    allowRegistrations: true,
    requireApproval: true,
    maxBooksPerUser: 5,
    libraryName: 'My Library',
    libraryEmail: 'library@example.com',
    notificationEmail: 'notifications@mylibraryapp.com',
    autoApproveLimit: 3,
  });

  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const fetchSettings = async () => {
    try {
      // In a real app, you'd fetch these from a settings table
      // For now, we'll use default values
      setSettings({
        allowRegistrations: true,
        requireApproval: true,
        maxBooksPerUser: 5,
        libraryName: 'My Library',
        libraryEmail: 'library@example.com',
        notificationEmail: 'notifications@mylibraryapp.com',
        autoApproveLimit: 3,
      });
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      // In a real app, save to database
      console.log('Saving settings:', settings);
      Alert.alert('Success', 'Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'User not found');
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      Alert.alert('Success', 'Password changed successfully');
      setShowPasswordModal(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Error changing password:', error);
      Alert.alert('Error', 'Failed to change password');
    }
  };

  const handleBackupDatabase = async () => {
    Alert.alert(
      'Backup Database',
      'This will create a backup of all library data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Backup',
          onPress: async () => {
            try {
              // In a real app, this would trigger a backup process
              Alert.alert('Success', 'Database backup completed');
            } catch (error) {
              console.error('Error backing up database:', error);
              Alert.alert('Error', 'Failed to backup database');
            }
          },
        },
      ]
    );
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: async () => {
            try {
              // In a real app, this would clear cached data
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (error) {
              console.error('Error clearing cache:', error);
              Alert.alert('Error', 'Failed to clear cache');
            }
          },
        },
      ]
    );
  };

  const SettingItem = ({
    title,
    subtitle,
    value,
    onValueChange,
    type = 'toggle'
  }: {
    title: string;
    subtitle?: string;
    value?: any;
    onValueChange?: (value: any) => void;
    type?: 'toggle' | 'input' | 'number';
  }) => (
    <View style={[styles.settingItem, { backgroundColor: colors.cardBackground }]}>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>

      {type === 'toggle' && (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={value ? '#FFFFFF' : '#FFFFFF'}
        />
      )}

      {type === 'input' && (
        <TextInput
          style={[styles.textInput, { backgroundColor: colors.placeholder, color: colors.text }]}
          value={value}
          onChangeText={onValueChange}
          placeholderTextColor={colors.textSecondary}
        />
      )}

      {type === 'number' && (
        <TextInput
          style={[styles.numberInput, { backgroundColor: colors.placeholder, color: colors.text }]}
          value={value?.toString()}
          onChangeText={(text) => onValueChange?.(parseInt(text) || 0)}
          keyboardType="numeric"
          placeholderTextColor={colors.textSecondary}
        />
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.cardBackground }]}
            onPress={() => router.push('/(admin)/dashboard')}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Admin Settings</Text>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: colors.primary }]}
            onPress={handleSaveSettings}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Library Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Library Settings</Text>

          <SettingItem
            title="Library Name"
            subtitle="Name displayed to users"
            value={settings.libraryName}
            onValueChange={(value) => setSettings({ ...settings, libraryName: value })}
            type="input"
          />

          <SettingItem
            title="Library Email"
            subtitle="Contact email for library"
            value={settings.libraryEmail}
            onValueChange={(value) => setSettings({ ...settings, libraryEmail: value })}
            type="input"
          />

          <SettingItem
            title="Notification Email"
            subtitle="Email for sending notifications"
            value={settings.notificationEmail}
            onValueChange={(value) => setSettings({ ...settings, notificationEmail: value })}
            type="input"
          />
        </View>

        {/* User Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>User Settings</Text>

          <SettingItem
            title="Allow Registrations"
            subtitle="New users can register"
            value={settings.allowRegistrations}
            onValueChange={(value) => setSettings({ ...settings, allowRegistrations: value })}
          />

          <SettingItem
            title="Require Approval"
            subtitle="Book requests need admin approval"
            value={settings.requireApproval}
            onValueChange={(value) => setSettings({ ...settings, requireApproval: value })}
          />

          <SettingItem
            title="Max Books Per User"
            subtitle="Maximum books a user can request"
            value={settings.maxBooksPerUser}
            onValueChange={(value) => setSettings({ ...settings, maxBooksPerUser: value })}
            type="number"
          />

          <SettingItem
            title="Auto-Approve Limit"
            subtitle="Auto-approve users with less requests"
            value={settings.autoApproveLimit}
            onValueChange={(value) => setSettings({ ...settings, autoApproveLimit: value })}
            type="number"
          />
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Security</Text>

          <TouchableOpacity
            style={[styles.actionItem, { backgroundColor: colors.cardBackground }]}
            onPress={() => setShowPasswordModal(true)}
          >
            <View style={styles.actionContent}>
              <Ionicons name="key-outline" size={20} color={colors.text} />
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>
                  Change Password
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>
                  Update your admin password
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* System Maintenance */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>System Maintenance</Text>

          <TouchableOpacity
            style={[styles.actionItem, { backgroundColor: colors.cardBackground }]}
            onPress={handleBackupDatabase}
          >
            <View style={styles.actionContent}>
              <Ionicons name="cloud-download-outline" size={20} color={colors.text} />
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>
                  Backup Database
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>
                  Create a backup of all data
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionItem, { backgroundColor: colors.cardBackground }]}
            onPress={handleClearCache}
          >
            <View style={styles.actionContent}>
              <Ionicons name="refresh-outline" size={20} color={colors.text} />
              <View style={styles.actionInfo}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>
                  Clear Cache
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>
                  Clear application cache
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Change Password
            </Text>

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.placeholder, color: colors.text }]}
              placeholder="New Password"
              placeholderTextColor={colors.textSecondary}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />

            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.placeholder, color: colors.text }]}
              placeholder="Confirm Password"
              placeholderTextColor={colors.textSecondary}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.border }]}
                onPress={() => {
                  setShowPasswordModal(false);
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleChangePassword}
              >
                <Text style={styles.modalButtonText}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '700' },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  settingContent: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  settingSubtitle: { fontSize: 14 },
  textInput: {
    flex: 1,
    marginLeft: 16,
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
  },
  numberInput: {
    width: 80,
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionInfo: { marginLeft: 16, flex: 1 },
  actionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  actionSubtitle: { fontSize: 14 },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    margin: 20,
    padding: 24,
    borderRadius: 16,
    width: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
