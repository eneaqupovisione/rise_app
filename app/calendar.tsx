import { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Modal, TextInput, Switch, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  useActivitiesStore,
  SpaceCard, Pillar, DayPhase, TaskWeight,
  PILLAR_COLORS, PILLAR_LABEL,
} from '@/store/activitiesStore';
import {
  useCalendarStore,
  CalendarItem, CalendarItemInput,
  AzioneItem, EventoItem, DeadlineItem, FinestraItem,
  ObjectType, PriorityBias, Urgency, Recoverability, Subtype,
  itemDate, itemTime, itemDurMins, OBJ_ICON, OBJ_COLOR, OBJ_LABEL,
  derivePhase,
} from '@/store/calendarStore';
import { useLibraryStore, LibraryTemplate } from '@/store/libraryStore';

// ── Layout constants ──────────────────────────────────────────────────────────

const SW        = Dimensions.get('window').width;
const TIME_COL  = 42;
const HOUR_H    = 54;
const TOTAL_H   = 24 * HOUR_H;
const WEEK_COL  = (SW - TIME_COL) / 7;
const MONTH_COL = SW / 7;

// ── Locale ────────────────────────────────────────────────────────────────────

const MONTHS   = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const DAY_HDR  = ['L','M','M','G','V','S','D'];
const DAY_LONG = ['Dom','Lun','Mar','Mer','Gio','Ven','Sab'];

// ── Date helpers ──────────────────────────────────────────────────────────────

function toStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function addDays(d: Date, n: number): Date {
  const r = new Date(d); r.setDate(r.getDate() + n); return r;
}
function getMonday(d: Date): Date {
  const dow = d.getDay();
  return addDays(d, dow === 0 ? -6 : 1 - dow);
}
function getMonthGrid(year: number, month: number): Date[] {
  const first  = new Date(year, month, 1);
  const dow    = first.getDay();
  const offset = dow === 0 ? 6 : dow - 1;
  const start  = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
function isToday(d: Date): boolean {
  const t = new Date();
  return d.getDate()===t.getDate() && d.getMonth()===t.getMonth() && d.getFullYear()===t.getFullYear();
}
function parseDurMins(dur: string): number {
  const m = dur.match(/(\d+)/); return m ? parseInt(m[1]) : 60;
}
function parseHHMM(t: string): number {
  const [h, m] = t.split(':').map(Number); return (h||0) + (m||0)/60;
}
function parseDate(s: string): string | null {
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
}
function isoToInput(iso: string | undefined): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return (d && m && y) ? `${d}/${m}/${y}` : '';
}
function fmtDateShort(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3).toLowerCase()}`;
}

type CalView = 'day' | 'week' | 'month';

// ── Unified display events ────────────────────────────────────────────────────

type GridEvent = {
  id:      string;
  title:   string;
  pillar:  Pillar;
  time:    string;
  durMins: number;
  icon?:   string;
  isFin?:  boolean;
};

type AllDayEvent = {
  id:     string;
  title:  string;
  pillar: Pillar;
  icon?:  string;
  isDead?: boolean;
};

function getGridEvents(ds: string, cards: SpaceCard[], calItems: CalendarItem[]): GridEvent[] {
  const events: GridEvent[] = [];
  for (const c of cards) {
    if (c.scheduledDate === ds && c.anchoredTime) {
      events.push({ id: c.id, title: c.name, pillar: c.pillar, time: c.anchoredTime, durMins: parseDurMins(c.duration) });
    }
  }
  for (const item of calItems) {
    if (itemDate(item) === ds) {
      const t = itemTime(item);
      if (t) {
        events.push({ id: item.id, title: item.title || OBJ_LABEL[item.type], pillar: item.pillar, time: t, durMins: itemDurMins(item), icon: OBJ_ICON[item.type], isFin: item.type === 'finestra' });
      }
    }
  }
  return events;
}

function getAllDayEvents(ds: string, cards: SpaceCard[], calItems: CalendarItem[]): AllDayEvent[] {
  const events: AllDayEvent[] = [];
  for (const c of cards) {
    if (c.scheduledDate === ds && !c.anchoredTime) {
      events.push({ id: c.id, title: c.name, pillar: c.pillar });
    }
  }
  for (const item of calItems) {
    if (itemDate(item) === ds && !itemTime(item)) {
      events.push({ id: item.id, title: item.title || OBJ_LABEL[item.type], pillar: item.pillar, icon: OBJ_ICON[item.type], isDead: item.type === 'deadline' });
    }
  }
  return events;
}

// ── Month View ────────────────────────────────────────────────────────────────

function MonthView({ year, month, cards, calItems, onDayTap }: {
  year: number; month: number; cards: SpaceCard[]; calItems: CalendarItem[]; onDayTap: (d: Date) => void;
}) {
  const grid = getMonthGrid(year, month);
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.07)' }}>
        {DAY_HDR.map((d, i) => (
          <Text key={i} style={{ width: MONTH_COL, textAlign: 'center', color: 'rgba(240,237,232,0.3)', fontSize: 10, paddingVertical: 8 }}>{d}</Text>
        ))}
      </View>
      {Array.from({ length: 6 }).map((_, wk) => (
        <View key={wk} style={{ flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.04)' }}>
          {grid.slice(wk*7, wk*7+7).map((day, i) => {
            const ds     = toStr(day);
            const items  = [
              ...cards.filter(c => c.scheduledDate === ds).map(c => ({ id: c.id, name: c.name, pillar: c.pillar, icon: '' })),
              ...calItems.filter(ci => itemDate(ci) === ds).map(ci => ({ id: ci.id, name: ci.title || OBJ_LABEL[ci.type], pillar: ci.pillar, icon: OBJ_ICON[ci.type] })),
            ];
            const inMonth = day.getMonth() === month;
            const today   = isToday(day);
            return (
              <TouchableOpacity key={i} onPress={() => onDayTap(day)}
                style={{ width: MONTH_COL, minHeight: 82, paddingTop: 5, paddingHorizontal: 2 }}
                activeOpacity={0.7}
              >
                <View style={{ alignItems: 'center', marginBottom: 3 }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: today ? '#e05c5c' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 12, fontWeight: today ? '700' : '400', color: today ? '#fff' : inMonth ? '#f0ede8' : 'rgba(240,237,232,0.18)' }}>
                      {day.getDate()}
                    </Text>
                  </View>
                </View>
                {items.slice(0, 3).map(t => (
                  <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 2 }}>
                    <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: PILLAR_COLORS[t.pillar], flexShrink: 0 }} />
                    <Text style={{ color: PILLAR_COLORS[t.pillar], fontSize: 8, flex: 1 }} numberOfLines={1}>
                      {t.icon ? `${t.icon} ` : ''}{t.name}
                    </Text>
                  </View>
                ))}
                {items.length > 3 && (
                  <Text style={{ color: 'rgba(240,237,232,0.25)', fontSize: 8, paddingLeft: 6 }}>+{items.length-3}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

// ── All-day strip ─────────────────────────────────────────────────────────────

function AllDayStrip({ days, cards, calItems, colW }: { days: Date[]; cards: SpaceCard[]; calItems: CalendarItem[]; colW: number }) {
  const hasAny = days.some(d => getAllDayEvents(toStr(d), cards, calItems).length > 0);
  if (!hasAny) return null;
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.07)', minHeight: 28 }}>
      <View style={{ width: TIME_COL, justifyContent: 'center', paddingRight: 4 }}>
        <Text style={{ color: 'rgba(240,237,232,0.2)', fontSize: 8, textAlign: 'right' }}>T.g.</Text>
      </View>
      {days.map((day, i) => {
        const events = getAllDayEvents(toStr(day), cards, calItems);
        return (
          <View key={i} style={{ width: colW, paddingHorizontal: 1, paddingVertical: 2, borderLeftWidth: i > 0 ? 0.5 : 0, borderLeftColor: 'rgba(255,255,255,0.06)' }}>
            {events.map(ev => (
              <View key={ev.id} style={{ backgroundColor: PILLAR_COLORS[ev.pillar] + (ev.isDead ? '33' : '22'), borderRadius: 2, paddingHorizontal: 2, paddingVertical: 1, marginBottom: 1, borderLeftWidth: ev.isDead ? 2 : 0, borderLeftColor: '#e05c5c' }}>
                <Text style={{ color: PILLAR_COLORS[ev.pillar], fontSize: 8 }} numberOfLines={1}>{ev.icon ? `${ev.icon} ` : ''}{ev.title}</Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

// ── Time grid (day + week) ────────────────────────────────────────────────────

function TimeGrid({ days, cards, calItems, colW }: { days: Date[]; cards: SpaceCard[]; calItems: CalendarItem[]; colW: number }) {
  const scrollRef = useRef<ScrollView>(null);
  const key = days.map(d => toStr(d)).join(',');

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollTo({ y: 7 * HOUR_H, animated: false }), 80);
    return () => clearTimeout(t);
  }, [key]);

  return (
    <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: 'row', height: TOTAL_H }}>
        <View style={{ width: TIME_COL }}>
          {Array.from({ length: 24 }).map((_, h) => (
            <View key={h} style={{ height: HOUR_H, justifyContent: 'flex-start', paddingTop: 3 }}>
              {h > 0 && (
                <Text style={{ color: 'rgba(240,237,232,0.22)', fontSize: 9, textAlign: 'right', paddingRight: 5 }}>
                  {String(h).padStart(2,'0')}
                </Text>
              )}
            </View>
          ))}
        </View>
        {days.map((day, di) => {
          const events = getGridEvents(toStr(day), cards, calItems);
          return (
            <View key={di} style={{ width: colW, position: 'relative' }}>
              {Array.from({ length: 24 }).map((_, h) => (
                <View key={h} style={{ height: HOUR_H, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.05)', borderLeftWidth: di > 0 ? 0.5 : 0, borderLeftColor: 'rgba(255,255,255,0.05)' }} />
              ))}
              {events.map(ev => {
                const startH = parseHHMM(ev.time);
                const durH   = ev.durMins / 60;
                const top    = startH * HOUR_H;
                const height = Math.max(20, durH * HOUR_H - 2);
                const color  = PILLAR_COLORS[ev.pillar];
                return (
                  <View key={ev.id} style={{
                    position: 'absolute', top, left: 2, right: 2, height,
                    backgroundColor: ev.isFin ? `${color}14` : `${color}28`,
                    borderLeftWidth: ev.isFin ? 1.5 : 2.5,
                    borderLeftColor: ev.isFin ? `${color}88` : color,
                    borderRadius: 3, paddingHorizontal: 3, paddingVertical: 2, overflow: 'hidden',
                  }}>
                    <Text style={{ color: ev.isFin ? `${color}88` : color, fontSize: days.length === 1 ? 10 : 8, fontWeight: '600', lineHeight: 12 }} numberOfLines={1}>
                      {ev.icon ? `${ev.icon} ` : ''}{ev.time}
                    </Text>
                    {days.length === 1 && (
                      <Text style={{ color: 'rgba(240,237,232,0.65)', fontSize: 11, lineHeight: 14, marginTop: 1 }} numberOfLines={2}>
                        {ev.title}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

// ── Week headers ──────────────────────────────────────────────────────────────

function WeekHeaders({ days }: { days: Date[] }) {
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.07)' }}>
      <View style={{ width: TIME_COL }} />
      {days.map((day, i) => {
        const today = isToday(day);
        return (
          <View key={i} style={{ width: WEEK_COL, alignItems: 'center', paddingVertical: 6 }}>
            <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 9 }}>{DAY_HDR[i]}</Text>
            <View style={{ width: 22, height: 22, borderRadius: 11, marginTop: 2, backgroundColor: today ? '#e05c5c' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 12, fontWeight: today ? '700' : '400', color: today ? '#fff' : '#f0ede8' }}>{day.getDate()}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ── Form options ──────────────────────────────────────────────────────────────

const PILLAR_OPTS: { key: Pillar; label: string }[] = [
  { key: 'corpo', label: '💪 Corpo' }, { key: 'mente', label: '🧠 Mente' },
  { key: 'anima', label: '🌿 Anima' }, { key: 'portafoglio', label: '💼 Port.' },
];
const WEIGHT_OPTS: { key: TaskWeight; label: string }[] = [
  { key: 'leggera', label: '🟢 Leg.' }, { key: 'media', label: '🟡 Media' }, { key: 'intensa', label: '🔴 Int.' },
];
const PHASE_OPTS: { key: DayPhase; label: string }[] = [
  { key: 'mattina', label: '🌅 Matt.' }, { key: 'pomeriggio', label: '☀️ Pom.' }, { key: 'sera', label: '🌙 Sera' },
];
const PRIORITY_OPTS: { key: PriorityBias; label: string }[] = [
  { key: 'auto', label: 'Auto' }, { key: 'bassa', label: 'Bassa' }, { key: 'media', label: 'Media' }, { key: 'alta', label: 'Alta' },
];
const URGENCY_OPTS: { key: Urgency; label: string }[] = [
  { key: 'alta', label: '🔴 Alta' }, { key: 'media', label: '🟡 Media' }, { key: 'bassa', label: '🟢 Bassa' },
];
const RECOVERY_OPTS: { key: Recoverability; label: string }[] = [
  { key: 'recuperabile', label: 'Recuperabile' }, { key: 'non_recuperabile', label: 'Non rec.' },
];
const INDEROG_OPTS: { key: 'inderogabile' | 'derogabile'; label: string }[] = [
  { key: 'inderogabile', label: '🔒 Inderogabile' }, { key: 'derogabile', label: '🔓 Derogabile' },
];
const DEADLINE_OPTS: { key: 'si' | 'no'; label: string }[] = [
  { key: 'si', label: 'Sì' }, { key: 'no', label: 'No' },
];
const RECUR_OPTS: { key: 'ricorrente' | 'aperiodica'; label: string }[] = [
  { key: 'ricorrente', label: '🔁 Ricorrente' }, { key: 'aperiodica', label: '· Aperiodica' },
];
const SUBTYPE_OPTS: { key: Subtype; label: string }[] = [
  { key: 'obiettivo', label: '🎯 Obiettivo' }, { key: 'consegna', label: '📦 Consegna' },
];
const W_COLOR: Record<TaskWeight, string> = { leggera: '#5cb87a', media: '#c8a96e', intensa: '#e05c5c' };

const OBJ_TYPES: { key: ObjectType; icon: string; label: string; desc: string }[] = [
  { key: 'azione',   icon: '⚡', label: 'Azione',   desc: 'Attività sotto il tuo controllo' },
  { key: 'evento',   icon: '📅', label: 'Evento',   desc: 'A cui partecipi, data fissa' },
  { key: 'deadline', icon: '🎯', label: 'Deadline', desc: 'Traguardo entro una data' },
  { key: 'finestra', icon: '🪟', label: 'Finestra', desc: 'Slot di tempo protetto' },
];

function Chips<T extends string>({ opts, val, onChange, colors }: {
  opts: { key: T; label: string }[]; val: T; onChange: (v: T) => void; colors?: Record<T, string>;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {opts.map(({ key, label }) => {
        const active = val === key;
        const color  = colors?.[key] ?? '#c8a96e';
        return (
          <TouchableOpacity key={key} onPress={() => onChange(key)} activeOpacity={0.7}
            style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 18, backgroundColor: active ? color+'22' : 'transparent', borderWidth: 0.5, borderColor: active ? color : 'rgba(255,255,255,0.12)' }}>
            <Text style={{ color: active ? color : 'rgba(240,237,232,0.4)', fontSize: 12 }}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Add Item Modal ────────────────────────────────────────────────────────────

type Phase = 'type-select' | 'library' | 'form' | 'save-options';
type AddFnArg = Omit<AzioneItem,'id'> | Omit<EventoItem,'id'> | Omit<DeadlineItem,'id'> | Omit<FinestraItem,'id'>;
type AddFn = (item: AddFnArg) => void;

type FD = {
  objType: ObjectType | null;
  title: string; pillar: Pillar; notes: string;
  weight: TaskWeight; duration: string;
  priorityBias: PriorityBias; inderogabile: boolean;
  date: string; time: string;
  dateFrom: string; hasDateTo: boolean; dateTo: string;
  dayPhase: DayPhase; hasDeadline: boolean; deadlineDate: string;
  urgency: Urgency; recoverability: Recoverability;
  recurring: boolean; frequency: string;
  location: string;
  subtype: Subtype; dueDate: string; completionMetric: string;
  startTime: string; endTime: string; fRec: boolean; fFreq: string;
};

const INIT: FD = {
  objType: null, title: '', pillar: 'mente', notes: '',
  weight: 'media', duration: '',
  priorityBias: 'auto', inderogabile: true,
  date: '', time: '', dateFrom: '', hasDateTo: false, dateTo: '',
  dayPhase: 'pomeriggio', hasDeadline: false, deadlineDate: '',
  urgency: 'media', recoverability: 'recuperabile',
  recurring: false, frequency: '', location: '',
  subtype: 'obiettivo', dueDate: '', completionMetric: '',
  startTime: '', endTime: '', fRec: false, fFreq: '',
};

function templateToFD(data: CalendarItemInput): FD {
  const base = { ...INIT, objType: data.type as ObjectType, title: data.title, pillar: data.pillar, notes: data.notes ?? '' };
  switch (data.type) {
    case 'azione': return {
      ...base,
      weight: data.weight, duration: data.duration, priorityBias: data.priorityBias,
      inderogabile: data.inderogabile,
      date: isoToInput(data.date), time: data.time ?? '',
      dateFrom: isoToInput(data.dateFrom), hasDateTo: data.hasDateTo ?? false,
      dateTo: isoToInput(data.dateTo),
      dayPhase: data.dayPhase ?? 'pomeriggio', hasDeadline: data.hasDeadline ?? false,
      deadlineDate: isoToInput(data.deadlineDate),
      urgency: data.urgency ?? 'media', recoverability: data.recoverability ?? 'recuperabile',
      recurring: data.recurring, frequency: data.frequency ?? '',
    };
    case 'evento': return {
      ...base,
      weight: data.weight, duration: data.duration ?? '',
      date: isoToInput(data.date), time: data.time, location: data.location ?? '',
    };
    case 'deadline': return {
      ...base,
      subtype: data.subtype, priorityBias: data.priorityBias,
      dueDate: isoToInput(data.dueDate),
      urgency: data.urgency, recoverability: data.recoverability,
      completionMetric: data.completionMetric,
    };
    case 'finestra': return {
      ...base,
      date: isoToInput(data.date), startTime: data.startTime, endTime: data.endTime,
      fRec: data.recurring, fFreq: data.frequency ?? '',
    };
  }
}

function AddItemModal({ visible, onClose, addItem }: {
  visible: boolean; onClose: () => void; addItem: AddFn;
}) {
  const { templates, saveTemplate, updateTemplate } = useLibraryStore();

  const [phase, setPhase]   = useState<Phase>('type-select');
  const [f, setF]           = useState<FD>(INIT);
  const [err, setErr]       = useState('');
  const [search, setSearch] = useState('');
  const [tplSrc, setTplSrc] = useState<LibraryTemplate | null>(null);
  const [tplMod, setTplMod] = useState(false);
  const [pending, setPending]       = useState<AddFnArg | null>(null);
  const [saveChoice, setSaveChoice] = useState<'save-new' | null>(null);
  const [newName, setNewName]       = useState('');

  function reset() {
    setPhase('type-select'); setF(INIT); setErr(''); setSearch('');
    setTplSrc(null); setTplMod(false); setPending(null); setSaveChoice(null); setNewName('');
  }
  function handleClose() { reset(); onClose(); }

  function upd<K extends keyof FD>(k: K, v: FD[K]) {
    setF(p => ({ ...p, [k]: v }));
    setErr('');
    if (tplSrc && !tplMod) setTplMod(true);
  }

  function loadTemplate(tpl: LibraryTemplate) {
    setF(templateToFD(tpl.data));
    setTplSrc(tpl);
    setTplMod(false);
    setPhase('form');
    setSearch('');
  }

  function submit() {
    const pd = parseDate;
    if (f.objType !== 'finestra' && !f.title.trim()) return setErr('Inserisci un titolo.');

    let item: AddFnArg | null = null;

    if (f.objType === 'azione') {
      if (!f.duration.trim()) return setErr('Inserisci la durata.');
      if (f.inderogabile) {
        const date = pd(f.date); if (!date) return setErr('Data non valida — formato: GG/MM/AAAA');
        if (!/^\d{2}:\d{2}$/.test(f.time)) return setErr('Orario non valido — formato: HH:MM');
        item = { type: 'azione', pillar: f.pillar, title: f.title.trim(), notes: f.notes || undefined,
          weight: f.weight, duration: f.duration.trim(), priorityBias: f.priorityBias,
          inderogabile: true, date, time: f.time, phase: derivePhase(f.time),
          recurring: f.recurring, frequency: f.recurring ? f.frequency : undefined };
      } else {
        if (f.hasDeadline) { if (!pd(f.deadlineDate)) return setErr('Data deadline non valida.'); }
        item = { type: 'azione', pillar: f.pillar, title: f.title.trim(), notes: f.notes || undefined,
          weight: f.weight, duration: f.duration.trim(), priorityBias: f.priorityBias,
          inderogabile: false,
          dateFrom: f.dateFrom ? (pd(f.dateFrom) ?? undefined) : undefined,
          hasDateTo: f.hasDateTo, dateTo: f.hasDateTo ? (pd(f.dateTo) ?? undefined) : undefined,
          dayPhase: f.dayPhase, hasDeadline: f.hasDeadline,
          deadlineDate: f.hasDeadline ? (pd(f.deadlineDate) ?? undefined) : undefined,
          urgency: f.hasDeadline ? f.urgency : undefined,
          recoverability: f.hasDeadline ? f.recoverability : undefined,
          recurring: f.recurring, frequency: f.recurring ? f.frequency : undefined };
      }
    } else if (f.objType === 'evento') {
      const date = pd(f.date); if (!date) return setErr('Data non valida — formato: GG/MM/AAAA');
      if (!/^\d{2}:\d{2}$/.test(f.time)) return setErr('Orario non valido — formato: HH:MM');
      item = { type: 'evento', pillar: f.pillar, title: f.title.trim(), notes: f.notes || undefined,
        weight: f.weight, date, time: f.time, phase: derivePhase(f.time),
        duration: f.duration || undefined, location: f.location || undefined };
    } else if (f.objType === 'deadline') {
      const dueDate = pd(f.dueDate); if (!dueDate) return setErr('Data limite non valida — formato: GG/MM/AAAA');
      if (!f.completionMetric.trim()) return setErr('Inserisci la metrica di completamento.');
      item = { type: 'deadline', pillar: f.pillar, title: f.title.trim(), notes: f.notes || undefined,
        subtype: f.subtype, priorityBias: f.priorityBias, dueDate,
        urgency: f.urgency, recoverability: f.recoverability, completionMetric: f.completionMetric.trim() };
    } else if (f.objType === 'finestra') {
      const date = pd(f.date); if (!date) return setErr('Data non valida — formato: GG/MM/AAAA');
      if (!/^\d{2}:\d{2}$/.test(f.startTime)) return setErr('Ora inizio non valida — formato: HH:MM');
      if (!/^\d{2}:\d{2}$/.test(f.endTime))   return setErr('Ora fine non valida — formato: HH:MM');
      item = { type: 'finestra', pillar: f.pillar, title: f.title || '', notes: f.notes || undefined,
        date, startTime: f.startTime, endTime: f.endTime, phase: derivePhase(f.startTime),
        recurring: f.fRec, frequency: f.fRec ? f.fFreq : undefined };
    }
    if (!item) return;

    const today = new Date().toISOString().split('T')[0];

    if (tplSrc) {
      if (tplMod) {
        setPending(item);
        setNewName(tplSrc.name + ' 2');
        setSaveChoice(null);
        setPhase('save-options');
      } else {
        addItem(item);
        updateTemplate(tplSrc.id, { lastUsed: today });
        reset(); onClose();
      }
    } else {
      addItem(item);
      saveTemplate(item.title || OBJ_LABEL[item.type], item);
      reset(); onClose();
    }
  }

  function executeSave(choice: 'no-save' | 'save-new' | 'replace') {
    if (!pending || !tplSrc) return;
    const today = new Date().toISOString().split('T')[0];
    addItem(pending);
    if (choice === 'save-new') {
      saveTemplate(newName.trim() || pending.title || OBJ_LABEL[pending.type], pending);
    } else if (choice === 'replace') {
      updateTemplate(tplSrc.id, { data: pending, lastUsed: today });
    }
    reset(); onClose();
  }

  const filteredTpls = [...templates]
    .filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.lastUsed.localeCompare(a.lastUsed));

  const inp: any = { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, color: '#f0ede8', fontSize: 14 };
  const lbl: any = { color: 'rgba(240,237,232,0.45)', fontSize: 11, marginBottom: 7, marginTop: 16 };
  const row: any = { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' }}>
        <SafeAreaView style={{ backgroundColor: '#16161a', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '92%' }} edges={['bottom']}>
          <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 2 }}>
            <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)' }} />
          </View>

          {/* ── Fase: tipo ── */}
          {phase === 'type-select' && (
            <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 28 }}>
              <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700', marginTop: 14, marginBottom: 4 }}>Nuovo elemento</Text>
              <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 13, marginBottom: 18 }}>Che tipo di oggetto?</Text>
              {OBJ_TYPES.map(({ key, icon, label, desc }) => (
                <TouchableOpacity key={key} onPress={() => { upd('objType', key); setPhase('form'); }} activeOpacity={0.75}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16, marginBottom: 10, backgroundColor: `${OBJ_COLOR[key]}11`, borderWidth: 0.5, borderColor: `${OBJ_COLOR[key]}44` }}>
                  <Text style={{ fontSize: 28 }}>{icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#f0ede8', fontSize: 15, fontWeight: '600' }}>{label}</Text>
                    <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 12, marginTop: 2 }}>{desc}</Text>
                  </View>
                  <Text style={{ color: OBJ_COLOR[key], fontSize: 18 }}>›</Text>
                </TouchableOpacity>
              ))}

              {/* Dalla libreria */}
              <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginVertical: 14 }} />
              <TouchableOpacity onPress={() => setPhase('library')} activeOpacity={0.75}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' }}>
                <Text style={{ fontSize: 22 }}>📚</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#f0ede8', fontSize: 14, fontWeight: '600' }}>Dalla libreria</Text>
                  <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 12, marginTop: 2 }}>
                    {templates.length === 0 ? 'Nessun template salvato' : `${templates.length} template${templates.length > 1 ? 's' : ''} disponibili`}
                  </Text>
                </View>
                <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 18 }}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleClose} style={{ paddingVertical: 13, borderRadius: 14, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'center', marginTop: 14 }} activeOpacity={0.7}>
                <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 13 }}>Annulla</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {/* ── Fase: libreria ── */}
          {phase === 'library' && (
            <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 16 }}>
                <TouchableOpacity onPress={() => { setPhase('type-select'); setSearch(''); }} style={{ marginRight: 10 }} activeOpacity={0.7}>
                  <Text style={{ color: '#c8a96e', fontSize: 14 }}>‹ Indietro</Text>
                </TouchableOpacity>
                <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700' }}>📚 Libreria</Text>
              </View>

              <TextInput value={search} onChangeText={setSearch} placeholder="Cerca template..." placeholderTextColor="rgba(240,237,232,0.2)"
                style={[inp, { marginBottom: 14 }]} />

              {filteredTpls.length === 0 ? (
                <View style={{ paddingVertical: 32, alignItems: 'center' }}>
                  <Text style={{ color: 'rgba(240,237,232,0.25)', fontSize: 14 }}>
                    {templates.length === 0 ? 'Nessun template — aggiungi il primo elemento!' : 'Nessun risultato'}
                  </Text>
                </View>
              ) : (
                filteredTpls.map((tpl, i) => (
                  <TouchableOpacity key={tpl.id} onPress={() => loadTemplate(tpl)} activeOpacity={0.75}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.08)' }}>
                    <Text style={{ fontSize: 20, width: 28, textAlign: 'center' }}>{OBJ_ICON[tpl.type]}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#f0ede8', fontSize: 14, fontWeight: '500' }} numberOfLines={1}>{tpl.name}</Text>
                      <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 11, marginTop: 2 }}>
                        {OBJ_LABEL[tpl.type]}  ·  {PILLAR_LABEL[tpl.data.pillar]}
                      </Text>
                    </View>
                    <Text style={{ color: 'rgba(240,237,232,0.25)', fontSize: 10 }}>{fmtDateShort(tpl.lastUsed)}</Text>
                    <Text style={{ color: 'rgba(240,237,232,0.3)', fontSize: 14 }}>›</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          )}

          {/* ── Fase: form ── */}
          {phase === 'form' && f.objType && (
            <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 4 }}>
                <TouchableOpacity onPress={() => { setPhase(tplSrc ? 'library' : 'type-select'); setTplSrc(null); setF(INIT); setErr(''); }} style={{ marginRight: 10 }} activeOpacity={0.7}>
                  <Text style={{ color: OBJ_COLOR[f.objType], fontSize: 14 }}>‹ {tplSrc ? 'Libreria' : 'Tipo'}</Text>
                </TouchableOpacity>
                <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700' }}>
                  {OBJ_ICON[f.objType]} {OBJ_LABEL[f.objType]}
                </Text>
              </View>

              {/* Template banner */}
              {tplSrc && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4, padding: 10, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' }}>
                  <Text style={{ fontSize: 14 }}>📚</Text>
                  <Text style={{ color: 'rgba(240,237,232,0.5)', fontSize: 12, flex: 1 }} numberOfLines={1}>
                    Da: {tplSrc.name}{tplMod ? ' · modificato' : ''}
                  </Text>
                </View>
              )}

              {/* Common: title */}
              <Text style={lbl}>Titolo{f.objType === 'finestra' ? ' (opzionale)' : ' *'}</Text>
              <TextInput value={f.title} onChangeText={v => upd('title', v)} placeholder={f.objType === 'finestra' ? 'es. Tempo per me' : 'es. Sessione di studio'} placeholderTextColor="rgba(240,237,232,0.2)" style={inp} />

              <Text style={lbl}>Categoria *</Text>
              <Chips opts={PILLAR_OPTS} val={f.pillar} onChange={v => upd('pillar', v)} colors={PILLAR_COLORS as Record<Pillar,string>} />

              {/* ── AZIONE ── */}
              {f.objType === 'azione' && (
                <>
                  <Text style={lbl}>Peso</Text>
                  <Chips opts={WEIGHT_OPTS} val={f.weight} onChange={v => upd('weight', v)} colors={W_COLOR} />
                  <Text style={lbl}>Durata stimata *</Text>
                  <TextInput value={f.duration} onChangeText={v => upd('duration', v)} placeholder="es. 60 min" placeholderTextColor="rgba(240,237,232,0.2)" style={inp} />
                  <Text style={lbl}>Priorità bias</Text>
                  <Chips opts={PRIORITY_OPTS} val={f.priorityBias} onChange={v => upd('priorityBias', v)} />
                  <Text style={lbl}>Inderogabilità</Text>
                  <Chips opts={INDEROG_OPTS} val={f.inderogabile ? 'inderogabile' : 'derogabile'} onChange={v => upd('inderogabile', v === 'inderogabile')} />

                  {f.inderogabile ? (
                    <>
                      <Text style={lbl}>Data *</Text>
                      <TextInput value={f.date} onChangeText={v => upd('date', v)} placeholder="GG/MM/AAAA" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                      <Text style={lbl}>Ora *</Text>
                      <TextInput value={f.time} onChangeText={v => upd('time', v)} placeholder="HH:MM" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                    </>
                  ) : (
                    <>
                      <Text style={lbl}>Data (opzionale)</Text>
                      <TextInput value={f.dateFrom} onChangeText={v => upd('dateFrom', v)} placeholder="GG/MM/AAAA" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                      <View style={row}>
                        <Text style={[lbl, { marginTop: 0 }]}>Intervallo di date</Text>
                        <Switch value={f.hasDateTo} onValueChange={v => upd('hasDateTo', v)} trackColor={{ false: '#1f1f1f', true: '#c8a96e' }} thumbColor={f.hasDateTo ? '#e8e8e8' : '#6b6b6b'} />
                      </View>
                      {f.hasDateTo && <TextInput value={f.dateTo} onChangeText={v => upd('dateTo', v)} placeholder="GG/MM/AAAA (fine)" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={[inp, { marginTop: 8 }]} />}
                      <Text style={lbl}>Fase del giorno</Text>
                      <Chips opts={PHASE_OPTS} val={f.dayPhase} onChange={v => upd('dayPhase', v)} />
                      <Text style={lbl}>Scadenza</Text>
                      <Chips opts={DEADLINE_OPTS} val={f.hasDeadline ? 'si' : 'no'} onChange={v => upd('hasDeadline', v === 'si')} />
                      {f.hasDeadline && (
                        <>
                          <Text style={lbl}>Data deadline *</Text>
                          <TextInput value={f.deadlineDate} onChangeText={v => upd('deadlineDate', v)} placeholder="GG/MM/AAAA" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                          <Text style={lbl}>Urgenza</Text>
                          <Chips opts={URGENCY_OPTS} val={f.urgency} onChange={v => upd('urgency', v)} />
                          <Text style={lbl}>Ripetibilità</Text>
                          <Chips opts={RECOVERY_OPTS} val={f.recoverability} onChange={v => upd('recoverability', v)} />
                        </>
                      )}
                    </>
                  )}

                  <Text style={lbl}>Periodicità</Text>
                  <Chips opts={RECUR_OPTS} val={f.recurring ? 'ricorrente' : 'aperiodica'} onChange={v => upd('recurring', v === 'ricorrente')} />
                  {f.recurring && <TextInput value={f.frequency} onChangeText={v => upd('frequency', v)} placeholder="es. ogni 2 giorni" placeholderTextColor="rgba(240,237,232,0.2)" style={[inp, { marginTop: 8 }]} />}
                </>
              )}

              {/* ── EVENTO ── */}
              {f.objType === 'evento' && (
                <>
                  <Text style={lbl}>Peso</Text>
                  <Chips opts={WEIGHT_OPTS} val={f.weight} onChange={v => upd('weight', v)} colors={W_COLOR} />
                  <Text style={lbl}>Data *</Text>
                  <TextInput value={f.date} onChangeText={v => upd('date', v)} placeholder="GG/MM/AAAA" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                  <Text style={lbl}>Ora *</Text>
                  <TextInput value={f.time} onChangeText={v => upd('time', v)} placeholder="HH:MM" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                  <Text style={lbl}>Durata (opzionale)</Text>
                  <TextInput value={f.duration} onChangeText={v => upd('duration', v)} placeholder="es. 90 min" placeholderTextColor="rgba(240,237,232,0.2)" style={inp} />
                  <Text style={lbl}>Luogo (opzionale)</Text>
                  <TextInput value={f.location} onChangeText={v => upd('location', v)} placeholder="es. Università" placeholderTextColor="rgba(240,237,232,0.2)" style={inp} />
                </>
              )}

              {/* ── DEADLINE ── */}
              {f.objType === 'deadline' && (
                <>
                  <Text style={lbl}>Tipologia</Text>
                  <Chips opts={SUBTYPE_OPTS} val={f.subtype} onChange={v => upd('subtype', v)} />
                  <Text style={lbl}>Priorità bias</Text>
                  <Chips opts={PRIORITY_OPTS} val={f.priorityBias} onChange={v => upd('priorityBias', v)} />
                  <Text style={lbl}>Data limite *</Text>
                  <TextInput value={f.dueDate} onChangeText={v => upd('dueDate', v)} placeholder="GG/MM/AAAA" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                  <Text style={lbl}>Urgenza</Text>
                  <Chips opts={URGENCY_OPTS} val={f.urgency} onChange={v => upd('urgency', v)} />
                  <Text style={lbl}>Ripetibilità</Text>
                  <Chips opts={RECOVERY_OPTS} val={f.recoverability} onChange={v => upd('recoverability', v)} />
                  <Text style={lbl}>Metrica di completamento *</Text>
                  <TextInput value={f.completionMetric} onChangeText={v => upd('completionMetric', v)} placeholder="es. File consegnato entro le 23:59" placeholderTextColor="rgba(240,237,232,0.2)" style={inp} />
                </>
              )}

              {/* ── FINESTRA ── */}
              {f.objType === 'finestra' && (
                <>
                  <Text style={lbl}>Data *</Text>
                  <TextInput value={f.date} onChangeText={v => upd('date', v)} placeholder="GG/MM/AAAA" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                  <Text style={lbl}>Ora inizio *</Text>
                  <TextInput value={f.startTime} onChangeText={v => upd('startTime', v)} placeholder="HH:MM" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                  <Text style={lbl}>Ora fine *</Text>
                  <TextInput value={f.endTime} onChangeText={v => upd('endTime', v)} placeholder="HH:MM" placeholderTextColor="rgba(240,237,232,0.2)" keyboardType="numeric" style={inp} />
                  <View style={row}>
                    <Text style={[lbl, { marginTop: 0 }]}>Ricorrenza</Text>
                    <Switch value={f.fRec} onValueChange={v => upd('fRec', v)} trackColor={{ false: '#1f1f1f', true: '#c8a96e' }} thumbColor={f.fRec ? '#e8e8e8' : '#6b6b6b'} />
                  </View>
                  {f.fRec && <TextInput value={f.fFreq} onChangeText={v => upd('fFreq', v)} placeholder="es. ogni settimana" placeholderTextColor="rgba(240,237,232,0.2)" style={[inp, { marginTop: 8 }]} />}
                </>
              )}

              {/* Common: note */}
              <Text style={lbl}>Note (opzionale)</Text>
              <TextInput value={f.notes} onChangeText={v => upd('notes', v)} placeholder="..." placeholderTextColor="rgba(240,237,232,0.2)" multiline numberOfLines={2} style={[inp, { minHeight: 60, textAlignVertical: 'top' }]} />

              {err !== '' && <Text style={{ color: '#e05c5c', fontSize: 12, marginTop: 12 }}>{err}</Text>}

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
                <TouchableOpacity onPress={handleClose} style={{ flex: 1, paddingVertical: 13, borderRadius: 14, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'center' }} activeOpacity={0.7}>
                  <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 13 }}>Annulla</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={submit} style={{ flex: 2, paddingVertical: 13, borderRadius: 14, backgroundColor: OBJ_COLOR[f.objType], alignItems: 'center' }} activeOpacity={0.7}>
                  <Text style={{ color: '#0e0e0f', fontSize: 13, fontWeight: '700' }}>Aggiungi</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          {/* ── Fase: opzioni salvataggio ── */}
          {phase === 'save-options' && tplSrc && (
            <ScrollView style={{ paddingHorizontal: 20 }} contentContainerStyle={{ paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
              <Text style={{ color: '#f0ede8', fontSize: 17, fontWeight: '700', marginTop: 14, marginBottom: 4 }}>Come vuoi salvare?</Text>
              <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 13, marginBottom: 20 }}>
                Hai modificato il template <Text style={{ color: '#f0ede8' }}>"{tplSrc.name}"</Text>
              </Text>

              {/* Opzione 1: senza salvare */}
              <TouchableOpacity onPress={() => executeSave('no-save')} activeOpacity={0.75}
                style={{ padding: 16, borderRadius: 16, marginBottom: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' }}>
                <Text style={{ color: '#f0ede8', fontSize: 14, fontWeight: '600', marginBottom: 4 }}>Aggiungi senza salvare</Text>
                <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 12 }}>Il template originale rimane invariato</Text>
              </TouchableOpacity>

              {/* Opzione 2: salva come nuovo */}
              <TouchableOpacity onPress={() => setSaveChoice(saveChoice === 'save-new' ? null : 'save-new')} activeOpacity={0.75}
                style={{ padding: 16, borderRadius: 16, marginBottom: saveChoice === 'save-new' ? 0 : 10, backgroundColor: saveChoice === 'save-new' ? 'rgba(200,169,110,0.1)' : 'rgba(255,255,255,0.04)', borderWidth: 0.5, borderColor: saveChoice === 'save-new' ? 'rgba(200,169,110,0.4)' : 'rgba(255,255,255,0.1)' }}>
                <Text style={{ color: '#c8a96e', fontSize: 14, fontWeight: '600', marginBottom: 4 }}>Aggiungi e salva</Text>
                <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 12 }}>Crea un nuovo template in libreria</Text>
              </TouchableOpacity>
              {saveChoice === 'save-new' && (
                <View style={{ padding: 14, paddingTop: 10, marginBottom: 10, backgroundColor: 'rgba(200,169,110,0.06)', borderBottomLeftRadius: 16, borderBottomRightRadius: 16, borderLeftWidth: 0.5, borderRightWidth: 0.5, borderBottomWidth: 0.5, borderColor: 'rgba(200,169,110,0.3)' }}>
                  <Text style={{ color: 'rgba(240,237,232,0.45)', fontSize: 11, marginBottom: 6 }}>Nome del nuovo template</Text>
                  <TextInput value={newName} onChangeText={setNewName} placeholderTextColor="rgba(240,237,232,0.2)" style={[inp, { marginBottom: 10 }]} />
                  <TouchableOpacity onPress={() => executeSave('save-new')} style={{ paddingVertical: 11, borderRadius: 12, backgroundColor: '#c8a96e', alignItems: 'center' }} activeOpacity={0.7}>
                    <Text style={{ color: '#0e0e0f', fontSize: 13, fontWeight: '700' }}>Conferma</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Opzione 3: sostituisci */}
              <TouchableOpacity onPress={() => executeSave('replace')} activeOpacity={0.75}
                style={{ padding: 16, borderRadius: 16, marginBottom: 10, backgroundColor: 'rgba(224,92,92,0.06)', borderWidth: 0.5, borderColor: 'rgba(224,92,92,0.2)' }}>
                <Text style={{ color: '#e05c5c', fontSize: 14, fontWeight: '600', marginBottom: 4 }}>Aggiungi e sostituisci</Text>
                <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 12 }}>Sostituisce il template originale</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleClose} style={{ paddingVertical: 13, borderRadius: 14, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'center', marginTop: 4 }} activeOpacity={0.7}>
                <Text style={{ color: 'rgba(240,237,232,0.4)', fontSize: 13 }}>Annulla</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

        </SafeAreaView>
      </View>
    </Modal>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function CalendarScreen() {
  const router = useRouter();
  const { cards } = useActivitiesStore();
  const { items: calItems, addItem } = useCalendarStore();
  const [view, setView]      = useState<CalView>('week');
  const [selDate, setSelDate] = useState(new Date());
  const [weekMon, setWeekMon] = useState(() => getMonday(new Date()));
  const [monthOff, setMOff]   = useState(0);
  const [showAdd, setShowAdd] = useState(false);

  const today        = new Date();
  const displayMonth = new Date(today.getFullYear(), today.getMonth() + monthOff, 1);
  const weekDays     = Array.from({ length: 7 }, (_, i) => addDays(weekMon, i));
  const scheduled    = cards.filter(c => c.scheduledDate);

  function navPrev() {
    if (view === 'day')   setSelDate(d => addDays(d, -1));
    if (view === 'week')  setWeekMon(d => addDays(d, -7));
    if (view === 'month') setMOff(o => o - 1);
  }
  function navNext() {
    if (view === 'day')   setSelDate(d => addDays(d, 1));
    if (view === 'week')  setWeekMon(d => addDays(d, 7));
    if (view === 'month') setMOff(o => o + 1);
  }
  function goToday() {
    const t = new Date();
    setSelDate(t); setWeekMon(getMonday(t)); setMOff(0);
  }

  const navTitle = view === 'day'
    ? `${selDate.getDate()} ${MONTHS[selDate.getMonth()]} ${selDate.getFullYear()}`
    : view === 'week'
    ? (() => {
        const end = addDays(weekMon, 6);
        return weekMon.getMonth() === end.getMonth()
          ? `${weekMon.getDate()}–${end.getDate()} ${MONTHS[weekMon.getMonth()].slice(0,3)} ${weekMon.getFullYear()}`
          : `${weekMon.getDate()} ${MONTHS[weekMon.getMonth()].slice(0,3)} – ${end.getDate()} ${MONTHS[end.getMonth()].slice(0,3)}`;
      })()
    : `${MONTHS[displayMonth.getMonth()]} ${displayMonth.getFullYear()}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0e0e0f' }} edges={['top','left','right']}>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.07)' }}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7} style={{ marginRight: 12 }}>
          <Text style={{ color: '#c8a96e', fontSize: 14 }}>‹ Indietro</Text>
        </TouchableOpacity>
        <Text style={{ flex: 1, color: '#f0ede8', fontSize: 16, fontWeight: '700' }}>Calendario</Text>
        <TouchableOpacity onPress={goToday} style={{ marginRight: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)' }} activeOpacity={0.7}>
          <Text style={{ color: 'rgba(240,237,232,0.5)', fontSize: 11 }}>Oggi</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowAdd(true)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18, backgroundColor: 'rgba(200,169,110,0.12)', borderWidth: 0.5, borderColor: 'rgba(200,169,110,0.35)' }} activeOpacity={0.7}>
          <Text style={{ color: '#c8a96e', fontSize: 12, fontWeight: '600' }}>+ Aggiungi</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.05)' }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {(['day','week','month'] as CalView[]).map(v => (
            <TouchableOpacity key={v} onPress={() => setView(v)} activeOpacity={0.7}
              style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: view===v ? 'rgba(200,169,110,0.15)' : 'transparent', borderWidth: 0.5, borderColor: view===v ? 'rgba(200,169,110,0.4)' : 'rgba(255,255,255,0.1)' }}>
              <Text style={{ color: view===v ? '#c8a96e' : 'rgba(240,237,232,0.4)', fontSize: 11 }}>
                {v==='day' ? 'Giorno' : v==='week' ? 'Settimana' : 'Mese'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
          <TouchableOpacity onPress={navPrev} style={{ padding: 6 }} activeOpacity={0.7}>
            <Text style={{ color: '#c8a96e', fontSize: 18, lineHeight: 20 }}>‹</Text>
          </TouchableOpacity>
          <Text style={{ color: '#f0ede8', fontSize: 12, fontWeight: '500', minWidth: 110, textAlign: 'center' }} numberOfLines={1}>
            {navTitle}
          </Text>
          <TouchableOpacity onPress={navNext} style={{ padding: 6 }} activeOpacity={0.7}>
            <Text style={{ color: '#c8a96e', fontSize: 18, lineHeight: 20 }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {view === 'month' && (
          <MonthView year={displayMonth.getFullYear()} month={displayMonth.getMonth()}
            cards={scheduled} calItems={calItems}
            onDayTap={d => { setSelDate(d); setView('day'); }} />
        )}
        {view === 'week' && (
          <>
            <WeekHeaders days={weekDays} />
            <AllDayStrip days={weekDays} cards={scheduled} calItems={calItems} colW={WEEK_COL} />
            <View style={{ flex: 1 }}>
              <TimeGrid days={weekDays} cards={scheduled} calItems={calItems} colW={WEEK_COL} />
            </View>
          </>
        )}
        {view === 'day' && (
          <>
            <View style={{ paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.06)' }}>
              <Text style={{ color: 'rgba(240,237,232,0.35)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' }}>
                {DAY_LONG[selDate.getDay()]}
              </Text>
              <Text style={{ color: isToday(selDate) ? '#e05c5c' : '#f0ede8', fontSize: 22, fontWeight: '700' }}>
                {selDate.getDate()} {MONTHS[selDate.getMonth()]}
              </Text>
            </View>
            <AllDayStrip days={[selDate]} cards={scheduled} calItems={calItems} colW={SW - TIME_COL} />
            <View style={{ flex: 1 }}>
              <TimeGrid days={[selDate]} cards={scheduled} calItems={calItems} colW={SW - TIME_COL} />
            </View>
          </>
        )}
      </View>

      <AddItemModal visible={showAdd} onClose={() => setShowAdd(false)} addItem={addItem as AddFn} />
    </SafeAreaView>
  );
}
