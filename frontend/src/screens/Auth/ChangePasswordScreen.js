import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../../utils/theme';
import { authService } from '../../services/apiService';

const ChangePasswordScreen = ({ navigation }) => {
  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!current) e.current = 'Current password is required';
    if (!newPass || newPass.length < 6) e.newPass = 'New password must be at least 6 characters';
    if (newPass !== confirm) e.confirm = 'Passwords do not match';
    if (newPass === current) e.newPass = 'New password must be different from current';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await authService.changePassword({ currentPassword: current, newPassword: newPass });
      Alert.alert('Success', 'Password changed successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      if (err.message?.toLowerCase().includes('current')) {
        setErrors({ current: 'Current password is incorrect' });
      } else {
        Alert.alert('Error', err.message || 'Failed to change password');
      }
    } finally {
      setLoading(false);
    }
  };

  const PasswordInput = ({ label, value, onChange, show, toggleShow, error, placeholder }) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, error ? styles.inputError : null]}>
        <MaterialIcons name="lock" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(t) => { onChange(t); setErrors(prev => ({ ...prev })); }}
          placeholder={placeholder || '••••••••'}
          placeholderTextColor={COLORS.textLight}
          secureTextEntry={!show}
          autoCapitalize="none"
        />
        <TouchableOpacity onPress={toggleShow}>
          <MaterialIcons name={show ? 'visibility-off' : 'visibility'} size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight, '#3F51B5']}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Password</Text>
        <Text style={styles.headerSubtitle}>Update your account security</Text>
      </LinearGradient>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.iconBox}>
            <MaterialIcons name="security" size={40} color={COLORS.primary} />
          </View>
          <Text style={styles.cardTitle}>Secure Your Account</Text>
          <Text style={styles.cardSubtitle}>
            Use a strong password with letters, numbers and symbols.
          </Text>

          <PasswordInput
            label="Current Password"
            value={current}
            onChange={setCurrent}
            show={showCurrent}
            toggleShow={() => setShowCurrent(v => !v)}
            error={errors.current}
            placeholder="Enter current password"
          />
          <PasswordInput
            label="New Password"
            value={newPass}
            onChange={setNewPass}
            show={showNew}
            toggleShow={() => setShowNew(v => !v)}
            error={errors.newPass}
            placeholder="Min. 6 characters"
          />
          <PasswordInput
            label="Confirm New Password"
            value={confirm}
            onChange={setConfirm}
            show={showConfirm}
            toggleShow={() => setShowConfirm(v => !v)}
            error={errors.confirm}
            placeholder="Repeat new password"
          />

          {/* Strength hint */}
          {newPass.length > 0 && (
            <View style={styles.strengthRow}>
              {[...Array(4)].map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.strengthBar,
                    {
                      backgroundColor:
                        newPass.length < 6 ? (i < 1 ? COLORS.error : COLORS.grey300) :
                        newPass.length < 8 ? (i < 2 ? COLORS.warning : COLORS.grey300) :
                        newPass.length < 10 ? (i < 3 ? '#FF9800' : COLORS.grey300) :
                        COLORS.income,
                    },
                  ]}
                />
              ))}
              <Text style={styles.strengthText}>
                {newPass.length < 6 ? 'Weak' : newPass.length < 8 ? 'Fair' : newPass.length < 10 ? 'Good' : 'Strong'}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleChange}
            disabled={loading}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <MaterialIcons name="lock" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>{loading ? 'Updating...' : 'Update Password'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <Text style={styles.note}>
          🔒 After changing your password, you may be asked to log in again on other devices.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: SIZES.padding,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: { ...FONTS.h2, color: COLORS.white, marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.padding, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 24,
    ...SHADOWS.medium, marginTop: 8,
  },
  iconBox: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.surface,
    justifyContent: 'center', alignItems: 'center',
    alignSelf: 'center', marginBottom: 16,
  },
  cardTitle: { ...FONTS.h4, textAlign: 'center', marginBottom: 8 },
  cardSubtitle: { ...FONTS.bodySmall, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  inputContainer: { marginBottom: 16 },
  label: { ...FONTS.label, marginBottom: 8, textTransform: 'uppercase' },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.background, borderRadius: 12,
    borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: 14, height: 52,
  },
  inputError: { borderColor: COLORS.error },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: COLORS.text },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4, marginLeft: 4 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 16 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthText: { fontSize: 11, color: COLORS.textSecondary, marginLeft: 4 },
  button: { borderRadius: 14, overflow: 'hidden', marginTop: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonGradient: { flexDirection: 'row', paddingVertical: 16, justifyContent: 'center', alignItems: 'center' },
  buttonText: { ...FONTS.button, fontSize: 16 },
  note: { textAlign: 'center', color: COLORS.textLight, fontSize: 12, marginTop: 20, lineHeight: 18, paddingHorizontal: 8 },
});

export default ChangePasswordScreen;
