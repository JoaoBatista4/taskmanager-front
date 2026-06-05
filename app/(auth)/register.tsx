import { useState } from 'react'
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { Link, router } from 'expo-router'
import { useAuth } from '../../src/AuthContext'
import { useToast } from '../../src/ToastContext'
import { Colors } from '../../src/theme'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const { showToast } = useToast()

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showToast('Preencha todos os campos', 'error')
      return
    }
    if (password.length < 6) {
      showToast('Senha deve ter no mínimo 6 caracteres', 'error')
      return
    }
    setLoading(true)
    try {
      await register(name.trim(), email.trim(), password)
      router.replace('/(tabs)')
    } catch (e: any) {
      showToast(e.message || 'Erro ao cadastrar', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <Text style={styles.title}>Criar Conta</Text>
        <Text style={styles.subtitle}>Preencha os dados para se cadastrar</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor={Colors.light.textSecondary}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={Colors.light.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Senha (mín. 6 caracteres)"
          placeholderTextColor={Colors.light.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Cadastrar</Text>
          )}
        </TouchableOpacity>
      </View>

      <Link href="/(auth)/login" style={styles.link}>
        <Text style={styles.linkText}>Já tem conta? Faça login</Text>
      </Link>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.light.primary },
  subtitle: { fontSize: 14, color: Colors.light.textSecondary, marginTop: 4 },
  form: { gap: 12 },
  input: {
    backgroundColor: Colors.light.inputBg,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.light.text,
  },
  button: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { alignItems: 'center', marginTop: 24 },
  linkText: { color: Colors.light.primary, fontSize: 14 },
})
