import { useRouter } from 'expo-router';
import React from 'react';
import {
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function AuthScreen() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require('../assets/images/auth-bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      {/* Dark overlay for readability */}
      <View style={styles.overlay} />

      {/* Content */}
      <View style={styles.container}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>A&A</Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => router.push('/(auth)/signin')}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.createAccountButton}
            onPress={() => router.push('/(auth)/signup')}
          >
            <Text style={styles.createAccountText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },

  logoContainer: {
    marginTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 72,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 4,
  },

  buttonsContainer: {
    width: '100%',
    gap: 16,
  },

  signInButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },

  signInText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },

  createAccountButton: {
    backgroundColor: '#A28D4F',
    borderRadius: 14,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },

  createAccountText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
});
