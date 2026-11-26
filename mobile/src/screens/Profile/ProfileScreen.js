import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SIZES, SHADOWS, CURRENCY } from '../../utils/theme';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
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
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const InfoRow = ({ icon, label, value }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <MaterialIcons name={icon} size={20} color={COLORS.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || 'N/A'}</Text>
      </View>
    </View>
  );

  const MenuButton = ({ icon, label, onPress, color, description }) => (
    <TouchableOpacity style={styles.menuBtn} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.menuIcon, { backgroundColor: (color || COLORS.primary) + '15' }]}>
        <MaterialIcons name={icon} size={22} color={color || COLORS.primary} />
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuLabel}>{label}</Text>
        {description ? <Text style={styles.menuDescription}>{description}</Text> : null}
      </View>
      <MaterialIcons name="chevron-right" size={22} color={COLORS.grey400} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight, COLORS.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
          </View>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || ''}</Text>
          <View style={styles.memberBadge}>
            <MaterialIcons name="verified" size={14} color={COLORS.white} />
            <Text style={styles.memberText}>Member since {formatDate(user?.createdAt).split(' ').slice(-1)[0]}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Account Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>
          <View style={styles.card}>
            <InfoRow icon="person" label="Full Name" value={user?.name} />
            <View style={styles.divider} />
            <InfoRow icon="email" label="Email Address" value={user?.email} />
            <View style={styles.divider} />
            <InfoRow icon="currency-rupee" label="Default Currency" value="Indian Rupee (₹)" />
            <View style={styles.divider} />
            <InfoRow icon="event" label="Member Since" value={formatDate(user?.createdAt)} />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          <View style={styles.card}>
            <InfoRow icon="phone-android" label="App Name" value="ExpenseMate" />
            <View style={styles.divider} />
            <InfoRow icon="info" label="Version" value="1.0.0" />
            <View style={styles.divider} />
            <InfoRow icon="storage" label="Database" value="MongoDB Atlas" />
            <View style={styles.divider} />
            <InfoRow icon="security" label="Authentication" value="JWT Secured" />
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.card}>
            <MenuButton
              icon="receipt-long"
              label="Transaction History"
              description="View all your transactions"
              onPress={() => navigation.navigate('Transactions')}
              color={COLORS.primary}
            />
            <View style={styles.divider} />
            <MenuButton
              icon="bar-chart"
              label="Analytics"
              description="View spending insights"
              onPress={() => navigation.navigate('Analytics')}
              color={COLORS.secondary}
            />
            <View style={styles.divider} />
            <MenuButton
              icon="account-balance-wallet"
              label="Budget Manager"
              description="Set & manage monthly budgets"
              onPress={() => navigation.navigate('Budget')}
              color={COLORS.income}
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
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <MaterialIcons name="logout" size={22} color={COLORS.white} />
              <Text style={styles.logoutText}>Logout</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>ExpenseMate v1.0.0 • Made with ❤️</Text>
        <View style={{ height: 20 }} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 54,
    paddingBottom: 30,
    paddingHorizontal: SIZES.paddingLarge,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatarContainer: { alignItems: 'center' },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, fontWeight: '800', color: COLORS.white },
  userName: { fontSize: 22, fontWeight: '800', color: COLORS.white, marginBottom: 4 },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 10,
    gap: 4,
  },
  memberText: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '500' },
  content: { padding: SIZES.padding },
  section: { marginBottom: 16 },
  sectionTitle: { ...FONTS.label, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: 16, overflow: 'hidden', ...SHADOWS.small },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: { flex: 1 },
  infoLabel: { ...FONTS.caption, marginBottom: 2 },
  infoValue: { ...FONTS.body, fontWeight: '600' },
  divider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 16 },
  menuBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  menuIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuContent: { flex: 1 },
  menuLabel: { ...FONTS.body, fontWeight: '600' },
  menuDescription: { ...FONTS.caption, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.expense,
    borderRadius: 14,
    height: 52,
    gap: 10,
    marginTop: 8,
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  logoutText: { ...FONTS.button },
  footerText: { textAlign: 'center', ...FONTS.caption, color: COLORS.textLight },
});

export default ProfileScreen;
