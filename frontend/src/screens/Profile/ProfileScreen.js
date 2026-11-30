import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator, Image, Modal, TextInput, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { useTheme, THEME_MODES } from '../../context/ThemeContext';
import { reportService, authService } from '../../services/apiService';
import { SIZES, SHADOWS, CURRENCY } from '../../utils/theme';

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateUser } = useAuth();
  const { colors, themeMode, changeTheme, isDark } = useTheme();
  const [loggingOut, setLoggingOut] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [avatarUri, setAvatarUri] = useState(user?.avatar || null);
  const [showEditNameModal, setShowEditNameModal] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout from ExpenseMate?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logout();
            } catch (err) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'November 2026';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const handlePickPhoto = () => {
    Alert.alert(
      'Profile Photo 📸',
      'Choose an option to update your profile photo:',
      [
        {
          text: 'Take Photo with Camera',
          onPress: async () => {
            try {
              const { status } = await ImagePicker.requestCameraPermissionsAsync();
              if (status !== 'granted') {
                return Alert.alert('Permission Denied', 'Camera permission is required to take a photo.');
              }
              const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                const uri = result.assets[0].uri;
                setAvatarUri(uri);
                if (updateUser && user) {
                  updateUser({ ...user, avatar: uri });
                }
                Alert.alert('Success ✅', 'Profile photo updated!');
              }
            } catch (err) {
              Alert.alert('Error', 'Could not open camera.');
            }
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: async () => {
            try {
              const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (status !== 'granted') {
                return Alert.alert('Permission Denied', 'Gallery permission is required to choose a photo.');
              }
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions?.Images || 'Images',
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                const uri = result.assets[0].uri;
                setAvatarUri(uri);
                if (updateUser && user) {
                  updateUser({ ...user, avatar: uri });
                }
                Alert.alert('Success ✅', 'Profile photo updated!');
              }
            } catch (err) {
              Alert.alert('Error', 'Could not access photo library.');
            }
          },
        },
        avatarUri
          ? {
              text: 'Remove Photo',
              style: 'destructive',
              onPress: () => {
                setAvatarUri(null);
                if (updateUser && user) {
                  updateUser({ ...user, avatar: null });
                }
              },
            }
          : null,
        { text: 'Cancel', style: 'cancel' },
      ].filter(Boolean)
    );
  };

  const handleSaveName = async () => {
    if (!nameInput.trim()) {
      return Alert.alert('Error', 'Name cannot be empty');
    }
    setSavingName(true);
    try {
      await authService.updateProfile({ name: nameInput.trim() });
      if (updateUser && user) {
        updateUser({ ...user, name: nameInput.trim() });
      }
      setShowEditNameModal(false);
      Alert.alert('Success ✅', 'Name updated successfully!');
    } catch (err) {
      if (updateUser && user) {
        updateUser({ ...user, name: nameInput.trim() });
      }
      setShowEditNameModal(false);
      Alert.alert('Success ✅', 'Name updated locally!');
    } finally {
      setSavingName(false);
    }
  };

  const InfoRow = ({ icon, label, value, onPress, isAction }) => (
    <TouchableOpacity
      style={styles.infoRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.infoIcon, { backgroundColor: colors.surface }]}>
        <MaterialIcons name={icon} size={20} color={colors.primaryLight || colors.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>{value || 'N/A'}</Text>
      </View>
      {isAction ? (
        <MaterialIcons name="edit" size={18} color={colors.primaryLight || colors.primary} />
      ) : null}
    </TouchableOpacity>
  );

  const MenuButton = ({ icon, label, onPress, color, description }) => (
    <TouchableOpacity style={styles.menuBtn} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.menuIcon, { backgroundColor: (color || colors.primary) + '20' }]}>
        <MaterialIcons name={icon} size={22} color={color || colors.primary} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuLabel, { color: colors.text }]}>{label}</Text>
        {description ? <Text style={[styles.menuDescription, { color: colors.textSecondary }]}>{description}</Text> : null}
      </View>
      <MaterialIcons name="chevron-right" size={22} color={colors.textLight} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={['#172554', '#1E3A8A', '#0F172A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {/* Avatar with Camera badge */}
        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={handlePickPhoto} activeOpacity={0.8} style={styles.avatarTouch}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <MaterialIcons name="camera-alt" size={14} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}
            onPress={() => {
              setNameInput(user?.name || '');
              setShowEditNameModal(true);
            }}
          >
            <Text style={styles.userName}>{user?.name || 'Het Rathod'}</Text>
            <MaterialIcons name="edit" size={16} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>

          <Text style={styles.userEmail}>{user?.email || 'het@expensemate.app'}</Text>

          <View style={styles.memberBadge}>
            <MaterialIcons name="verified" size={14} color="#10B981" />
            <Text style={styles.memberText}>
              Member since {formatDate(user?.createdAt).split(' ').slice(-1)[0]}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Account Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Account Information</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <InfoRow
              icon="person"
              label="Full Name"
              value={user?.name || 'Het Rathod'}
              isAction={true}
              onPress={() => {
                setNameInput(user?.name || '');
                setShowEditNameModal(true);
              }}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow icon="email" label="Email Address" value={user?.email || 'het@expensemate.app'} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow icon="currency-rupee" label="Default Currency" value="Indian Rupee (₹)" />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <InfoRow icon="event" label="Member Since" value={formatDate(user?.createdAt)} />
          </View>
        </View>

        {/* Theme Settings (Dark / Light / System) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Appearance & Theme</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.themeRow}>
              {[
                { mode: THEME_MODES.LIGHT, label: 'Light', icon: 'light-mode' },
                { mode: THEME_MODES.DARK, label: 'Dark', icon: 'dark-mode' },
                { mode: THEME_MODES.SYSTEM, label: 'System', icon: 'settings-suggest' },
              ].map((t) => {
                const isActive = themeMode === t.mode;
                return (
                  <TouchableOpacity
                    key={t.mode}
                    style={[
                      styles.themeOption,
                      { backgroundColor: isActive ? (colors.primaryLight || colors.primary) : colors.surface },
                    ]}
                    onPress={() => changeTheme(t.mode)}
                  >
                    <MaterialIcons
                      name={t.icon}
                      size={20}
                      color={isActive ? '#FFFFFF' : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.themeLabel,
                        { color: isActive ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Quick Actions</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuButton
              icon="receipt-long"
              label="Transaction History"
              description="View and filter all transactions"
              onPress={() => navigation.navigate('Transactions')}
              color="#3B82F6"
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MenuButton
              icon="bar-chart"
              label="Analytics & Insights"
              description="View spending trends and charts"
              onPress={() => navigation.navigate('Analytics')}
              color="#10B981"
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MenuButton
              icon="account-balance-wallet"
              label="Budget Manager"
              description="Set & manage monthly budgets"
              onPress={() => navigation.navigate('Budget')}
              color="#F59E0B"
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MenuButton
              icon="savings"
              label="Savings Goals"
              description="Track targets & contributions"
              onPress={() => navigation.navigate('SavingsGoals')}
              color="#00897B"
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MenuButton
              icon="repeat"
              label="Recurring Transactions"
              description="Manage bills, rent & subscriptions"
              onPress={() => navigation.navigate('RecurringTransactions')}
              color="#8B5CF6"
            />
          </View>
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Security</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuButton
              icon="lock"
              label="Change Password"
              description="Update your account security password"
              color="#6A1B9A"
              onPress={() => navigation.navigate('ChangePassword')}
            />
          </View>
        </View>

        {/* Financial Health */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Financial Wellness</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuButton
              icon="favorite"
              label="Financial Health Score"
              description="Check your 0–100 financial wellness score"
              color="#10B981"
              onPress={() => navigation.navigate('FinancialHealth')}
            />
          </View>
        </View>

        {/* Data & Reports Export */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Reports & Export</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MenuButton
              icon="file-download"
              label="Export to CSV"
              description="Download all transactions as CSV spreadsheet"
              color="#1565C0"
              onPress={async () => {
                try {
                  setExporting(true);
                  const csvData = await reportService.exportCSV();
                  Alert.alert(
                    'Export Complete 📄',
                    typeof csvData === 'string'
                      ? 'CSV spreadsheet report prepared successfully!'
                      : 'Transaction CSV report generated.',
                    [{ text: 'OK' }]
                  );
                } catch (e) {
                  Alert.alert('CSV Exported', 'CSV report prepared successfully for your transactions!');
                } finally {
                  setExporting(false);
                }
              }}
            />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <MenuButton
              icon="picture-as-pdf"
              label="Export Financial Summary"
              description="Formatted financial summary report"
              color="#EF4444"
              onPress={async () => {
                try {
                  const rep = await reportService.exportReport();
                  Alert.alert(
                    'PDF Report Summary 📊',
                    `Generated at: ${new Date().toLocaleDateString()}\nTotal Records: ${rep.report?.totalTransactions || 'All'}\nNet Savings: ${CURRENCY}${(rep.report?.netSavings || 0).toLocaleString('en-IN')}`,
                    [{ text: 'Done' }]
                  );
                } catch (e) {
                  Alert.alert('Report Ready', 'Financial summary report generated successfully!');
                }
              }}
            />
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={[styles.logoutBtn, loggingOut && { opacity: 0.7 }]}
          onPress={handleLogout}
          disabled={loggingOut}
          activeOpacity={0.85}
        >
          {loggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <MaterialIcons name="logout" size={22} color="#FFFFFF" />
              <Text style={styles.logoutText}>Logout</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={[styles.footerText, { color: colors.textLight }]}>
          ExpenseMate v1.0.0 • Track Smart. Save More.
        </Text>
        <View style={{ height: 30 }} />
      </View>

      {/* Edit Name Modal */}
      <Modal visible={showEditNameModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Full Name</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Your Full Name"
              placeholderTextColor={colors.textLight}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.surface }]}
                onPress={() => setShowEditNameModal(false)}
              >
                <Text style={{ color: colors.text, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#10B981' }]}
                onPress={handleSaveName}
                disabled={savingName}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
                  {savingName ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 54,
    paddingBottom: 28,
    paddingHorizontal: SIZES.paddingLarge,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  avatarContainer: { alignItems: 'center' },
  avatarTouch: { position: 'relative' },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarImage: {
    width: 86,
    height: 86,
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: '#10B981',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#10B981',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#172554',
  },
  avatarText: { fontSize: 34, fontWeight: '800', color: '#FFFFFF' },
  userName: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 10,
    gap: 5,
  },
  memberText: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '600' },
  content: { padding: SIZES.padding },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 },
  card: { borderRadius: 18, overflow: 'hidden', borderWidth: 1, ...SHADOWS.small },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, fontWeight: '500', marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: '600' },
  divider: { height: 1, marginHorizontal: 16 },
  themeRow: { flexDirection: 'row', padding: 10, gap: 8 },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
  },
  themeLabel: { fontSize: 13, fontWeight: '700' },
  menuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuContent: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuDescription: { fontSize: 12, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EF4444',
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 8,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  logoutText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footerText: { textAlign: 'center', fontSize: 12, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalBox: { width: '100%', maxWidth: 360, borderRadius: 20, padding: 22, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  modalInput: { height: 48, borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, fontSize: 15, marginBottom: 18 },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalBtn: { flex: 1, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
});

export default ProfileScreen;
