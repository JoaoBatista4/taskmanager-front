import { ActivityIndicator, View } from 'react-native'
import { Redirect } from 'expo-router'
import { useAuth } from '../src/AuthContext'
import { Colors } from '../src/theme'

export default function Index() {
  const { token, isLoading } = useAuth()

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.light.background }}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    )
  }

  return token ? <Redirect href="/(tabs)" /> : <Redirect href="/(auth)/login" />
}
