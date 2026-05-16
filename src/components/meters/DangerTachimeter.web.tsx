import { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { useStatsStore, getFatePercent } from '@/store/statsStore';

export default function DangerTachimeter() {
  const { danger, bravery } = useStatsStore();
  const [showFate, setShowFate] = useState(false);
  const fate = getFatePercent(bravery, danger);

  // Needle angle: 180° (far left) → 0° (far right) based on danger 0–100
  const needleRotation = -90 + (danger / 100) * 180;

  return (
    <>
      <TouchableOpacity onPress={() => setShowFate(true)} activeOpacity={0.8}>
        <View style={{ width: 200, height: 110, alignItems: 'center', justifyContent: 'flex-end' }}>
          {/* Arc using three colored segments */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'flex-end' }}>
            {/* Background semicircle */}
            <View style={{
              width: 160,
              height: 80,
              borderTopLeftRadius: 80,
              borderTopRightRadius: 80,
              overflow: 'hidden',
              flexDirection: 'row',
            }}>
              <View style={{ flex: 1, backgroundColor: '#22c55e', opacity: 0.7 }} />
              <View style={{ flex: 1, backgroundColor: '#eab308', opacity: 0.7 }} />
              <View style={{ flex: 1, backgroundColor: '#ef4444', opacity: 0.7 }} />
            </View>
            {/* Inner white cutout */}
            <View style={{
              position: 'absolute',
              bottom: 0,
              width: 120,
              height: 60,
              borderTopLeftRadius: 60,
              borderTopRightRadius: 60,
              backgroundColor: '#0a0a0a',
            }} />
          </View>

          {/* Needle */}
          <View style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            width: 2,
            height: 70,
            marginLeft: -1,
            transformOrigin: 'bottom center',
            transform: [{ rotate: `${needleRotation}deg` }],
            backgroundColor: '#e8e8e8',
            borderRadius: 1,
          } as any} />

          {/* Center dot */}
          <View style={{
            position: 'absolute',
            bottom: -4,
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: '#e8e8e8',
          }} />
        </View>
        <Text style={{ color: '#6b6b6b', fontSize: 12, textAlign: 'center', marginTop: 4 }}>
          danger {danger}%
        </Text>
      </TouchableOpacity>

      <Modal
        visible={showFate}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFate(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}
          activeOpacity={1}
          onPress={() => setShowFate(false)}
        >
          <View style={{ backgroundColor: '#141414', borderColor: '#1f1f1f', borderWidth: 1, borderRadius: 16, padding: 24, width: 288, gap: 16 }}>
            <Text style={{ color: '#e8e8e8', fontSize: 18, fontWeight: 'bold', textAlign: 'center' }}>Fate</Text>
            <View style={{ height: 16, backgroundColor: '#1f1f1f', borderRadius: 8, overflow: 'hidden', flexDirection: 'row' }}>
              <View style={{ width: `${fate}%` as any, backgroundColor: '#06b6d4' }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#06b6d4', fontSize: 14 }}>🥊 Bravery {fate}%</Text>
              <Text style={{ color: '#f97316', fontSize: 14 }}>{100 - fate}% Danger 🔥</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
