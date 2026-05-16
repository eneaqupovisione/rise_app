import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function QuickAdd() {
  const [text, setText] = useState('');

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View className="px-4 pt-4 pb-3 border-b border-border">
          <Text className="text-text font-bold text-xl" style={{ letterSpacing: -0.5 }}>
            Quick Add
          </Text>
          <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 12, marginTop: 2 }}>
            Aggiungi un'attività rapida
          </Text>
        </View>

        <View className="flex-1 px-4 pt-6">
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Nome attività…"
            placeholderTextColor="rgba(240,237,232,0.2)"
            style={{
              backgroundColor: '#161618',
              borderWidth: 0.5,
              borderColor: 'rgba(255,255,255,0.1)',
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              color: '#f0ede8',
              fontSize: 15,
            }}
            autoFocus
            returnKeyType="done"
          />
        </View>

        <View className="px-4 pb-6" style={{ paddingBottom: 96 }}>
          <TouchableOpacity
            style={{
              paddingVertical: 15,
              borderRadius: 16,
              alignItems: 'center',
              backgroundColor: text.trim() ? '#c8a96e' : 'rgba(200,169,110,0.12)',
              borderWidth: 0.5,
              borderColor: text.trim() ? '#c8a96e' : 'rgba(200,169,110,0.2)',
            }}
            activeOpacity={0.7}
            disabled={!text.trim()}
          >
            <Text
              style={{
                color: text.trim() ? '#0e0e0f' : 'rgba(200,169,110,0.4)',
                fontSize: 13,
                fontWeight: '600',
                letterSpacing: 0.5,
              }}
            >
              Conferma
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
