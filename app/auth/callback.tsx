import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ test?: string }>();

  useEffect(() => {
    console.log('callback screen params:', JSON.stringify(params));

    // For testing: if test=reset param is passed, go directly to reset screen
    if (params.test === 'reset') {
      console.log('navigating to reset-password');
      router.replace('/(auth)/reset-password');
    }
  }, [params.test]);

  // This screen acts as a placeholder while AuthProvider
  // processes the deep link and handles navigation
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
