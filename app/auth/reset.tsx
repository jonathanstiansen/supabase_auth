import { ActivityIndicator, View } from 'react-native';

export default function AuthResetScreen() {
  // This screen acts as a placeholder while AuthProvider
  // processes the deep link and handles navigation to reset-password
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
