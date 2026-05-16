import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/* ── Base sheet modal ── */
interface BaseSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BaseSheet({ visible, onClose, title, children }: BaseSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          backgroundColor: '#1e1e21',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderTopWidth: 0.5,
          borderColor: 'rgba(255,255,255,0.1)',
          paddingTop: 16,
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 20),
        }}
      >
        {/* Handle */}
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <View style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        </View>

        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Text style={{ color: '#f0ede8', fontSize: 15, fontWeight: '700' }}>{title}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={8} activeOpacity={0.7}>
            <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 18, lineHeight: 22 }}>✕</Text>
          </TouchableOpacity>
        </View>

        {children}
      </View>
    </Modal>
  );
}

/* ── Step counter ── */
interface CounterProps {
  value: number;
  onInc: () => void;
  onDec: () => void;
  disableInc?: boolean;
  disableDec?: boolean;
}

export function Counter({ value, onInc, onDec, disableInc, disableDec }: CounterProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <TouchableOpacity
        onPress={onDec}
        disabled={disableDec}
        activeOpacity={0.7}
        style={{
          width: 32, height: 32, borderRadius: 16,
          borderWidth: 0.5,
          borderColor: disableDec ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.2)',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Text style={{ color: disableDec ? 'rgba(255,255,255,0.15)' : '#f0ede8', fontSize: 18, lineHeight: 20 }}>−</Text>
      </TouchableOpacity>

      <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700', minWidth: 22, textAlign: 'center' }}>
        {value}
      </Text>

      <TouchableOpacity
        onPress={onInc}
        disabled={disableInc}
        activeOpacity={0.7}
        style={{
          width: 32, height: 32, borderRadius: 16,
          backgroundColor: disableInc ? 'transparent' : 'rgba(200,169,110,0.15)',
          borderWidth: 0.5,
          borderColor: disableInc ? 'rgba(255,255,255,0.06)' : 'rgba(200,169,110,0.35)',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Text style={{ color: disableInc ? 'rgba(255,255,255,0.15)' : '#c8a96e', fontSize: 18, lineHeight: 20 }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ── Standard tracker row ── */
interface TrackerRowProps {
  icon: string;
  label: string;
  legend: string;
  value: number;
  onInc: () => void;
  onDec: () => void;
  last?: boolean;
  disableInc?: boolean;
  disableDec?: boolean;
  extra?: (v: number) => string;
  accentColor?: string; // tint the legend (e.g. red for screen time)
}

export function TrackerRow({
  icon, label, legend, value, onInc, onDec, last,
  disableInc, disableDec, extra, accentColor,
}: TrackerRowProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 13,
        borderTopWidth: 0.5,
        borderTopColor: 'rgba(255,255,255,0.07)',
        marginTop: last === undefined ? 0 : undefined,
      }}
    >
      <Text style={{ fontSize: 24, width: 38 }}>{icon}</Text>

      <View style={{ flex: 1 }}>
        <Text style={{ color: '#f0ede8', fontSize: 13, fontWeight: '500' }}>{label}</Text>
        <Text style={{ color: accentColor ?? 'rgba(240,237,232,0.35)', fontSize: 11, marginTop: 2 }}>
          {legend}{extra && value > 0 ? `  ·  ${extra(value)}` : ''}
        </Text>
      </View>

      <Counter
        value={value}
        onInc={onInc}
        onDec={onDec}
        disableInc={disableInc}
        disableDec={disableDec}
      />
    </View>
  );
}
