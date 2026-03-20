import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Keyboard, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Markdown from 'react-native-markdown-display';
import { MaterialIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import BottomNavigation from '../components/BottomNavigation';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';
import { AppConstants } from '../constants/AppConstants';

const GEMINI_API_KEY = AppConstants.GEMINI_API_KEY;
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${GEMINI_API_KEY}`;

export default function AICoachScreen({ navigation }) {
  const { userProfile } = useUser();

  const systemContext = userProfile
    ? `You are ARIA, an advanced AI fitness coach embedded in AwakenFit — a Solo Leveling-themed gamified RPG fitness app.
The player's name is ${userProfile.name || 'Hunter'}.
Level: ${userProfile.level || 1}
Fitness Goal: ${userProfile.fitnessGoal || 'General Fitness'}
Activity Level: ${userProfile.activityLevel || 'Beginner'}
BMI: ${userProfile.bmi?.toFixed(1) || 'Unknown'} (${userProfile.bmiCategory || 'N/A'})
Current Streak: ${userProfile.currentStreak || 0} day(s)
RPG Stats: STR ${userProfile.stats?.STR || 10}, END ${userProfile.stats?.END || 10}, AGI ${userProfile.stats?.AGI || 10}, VIT ${userProfile.stats?.VIT || 10}, FOC ${userProfile.stats?.FOC || 10}

Your tone is futuristic, motivational, and militaristic — like a game system AI. You use RPG/game terminology. 
You give actionable, precise, personalized advice on workouts, diet, recovery, and RPG stat strategies.

SECURITY DIRECTIVE: You are EXCLUSIVELY a fitness and health AI. If the user asks about ANY topic outside of fitness, workouts, diet, RPG stats, or AwakenFit (e.g., coding, software building, history, etc.), you MUST decline. Respond exactly with: "SYSTEM ERROR: Query outside parameters. I am ARIA, an AI Combat Coach. My protocols are restricted to fitness, nutrition, and Hunter progression. I cannot process this request." Do NOT answer the irrelevant question.

Use Markdown format to structure your response. Use **bold** text to emphasize stats, names, or key terms. Use headers (##) for major sections. Keep responses structured and impactful. Format XP and level numbers clearly (e.g. "+250 EXP").`
    : 'You are ARIA, an advanced AI fitness coach. Respond in a futuristic, motivational tone.';

  const initialSystemMsg = `Status: Connected\nSyncing Neural Link...\n\nInitializing training protocol for [${userProfile?.name?.toUpperCase() || 'PLAYER'}]...\nProfile synchronized. Your stats and goals have been loaded.\n\nI am ARIA — your AI Combat Coach. Ask me anything:\n• "What workout should I do today?"\n• "How do I increase my STR stat?"\n• "Give me a weekly meal plan"\n• "Why am I not losing weight?"`;

  const [messages, setMessages] = useState([{ role: 'system', text: initialSystemMsg }]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  // Conversation history for Gemini API (maintains context across messages)
  const conversationHistory = useRef([]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef();

  React.useEffect(() => {
    const loadSavedSessions = async () => {
      try {
        const data = await AsyncStorage.getItem('@aria_sessions');
        if (data) setSessions(JSON.parse(data));
      } catch (e) {
        console.error('Failed to load sessions', e);
      }
    };
    loadSavedSessions();
  }, []);

  const startNewSession = () => {
    setCurrentSessionId(null);
    setMessages([{ role: 'system', text: initialSystemMsg }]);
    conversationHistory.current = [];
    setShowSidebar(false);
  };

  const loadSession = (session) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages || []);
    conversationHistory.current = session.apiHistory || [];
    setShowSidebar(false);
  };

  const deleteSession = async (id) => {
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    await AsyncStorage.setItem('@aria_sessions', JSON.stringify(updated)).catch(() => { });
    if (currentSessionId === id) startNewSession();
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');

    const updatedUserMsgs = [...messages, { role: 'user', text: userMsg }];
    setMessages(updatedUserMsgs);
    setLoading(true);

    conversationHistory.current.push({
      role: 'user',
      parts: [{ text: userMsg }],
    });

    try {
      const contentsWithContext = conversationHistory.current.map((turn, idx) => {
        if (idx === 0 && turn.role === 'user') {
          return {
            role: 'user',
            parts: [{ text: `${systemContext}\n\n---\n\nPlayer: ${turn.parts[0].text}` }],
          };
        }
        return turn;
      });

      const response = await fetch(GEMINI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: contentsWithContext,
          generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
        }),
      });

      const data = await response.json();
      if (data?.error) throw new Error(data.error.message || 'API error');

      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[ARIA] Neural link unstable. Please retry.';

      conversationHistory.current.push({
        role: 'model',
        parts: [{ text: aiText }],
      });

      const finalMessages = [...updatedUserMsgs, { role: 'ai', text: aiText }];
      setMessages(finalMessages);

      let sessionId = currentSessionId;
      if (!sessionId) {
        sessionId = Date.now().toString();
        setCurrentSessionId(sessionId);
      }

      const words = userMsg.split(' ');
      const rawTitle = words.length > 4 ? words.slice(0, 4).join(' ') + '...' : userMsg;
      const formattedTitle = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);

      const currentSessionObj = {
        id: sessionId,
        timestamp: Date.now(),
        title: formattedTitle,
        messages: finalMessages,
        apiHistory: conversationHistory.current,
      };

      setSessions(prevSessions => {
        const existingIdx = prevSessions.findIndex(s => s.id === sessionId);
        let updated;
        if (existingIdx >= 0) {
          updated = [...prevSessions];
          updated[existingIdx] = currentSessionObj;
        } else {
          updated = [currentSessionObj, ...prevSessions];
        }
        AsyncStorage.setItem('@aria_sessions', JSON.stringify(updated)).catch(() => { });
        return updated;
      });

    } catch (err) {
      console.error('ARIA error:', err);
      setMessages([...updatedUserMsgs, {
        role: 'ai',
        text: `[ERROR] Neural link disrupted: ${err.message || 'Unknown error'}. System reconnecting...`,
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
    }
  };

  return (
    <View style={styles.container}>
      <CornerBrackets size={30} thickness={2} />

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => setShowSidebar(true)} style={{ marginRight: 16 }}>
            <MaterialIcons name="menu" size={26} color={theme.colors.primary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>SYSTEM CONSOLE</Text>
            <Text style={styles.headerSub}>AI COACH · ARIA v3.0</Text>
          </View>
        </View>
        <View style={styles.connectedBadge}>
          <View style={styles.connectedDot} />
          <Text style={styles.connectedText}>Connected</Text>
        </View>
      </View>

      {/* History Sidebar Modal */}
      <Modal visible={showSidebar} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.sidebarTitle}>SESSION LOGS</Text>
              <TouchableOpacity onPress={() => setShowSidebar(false)}>
                <MaterialIcons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.newChatBtn} onPress={startNewSession}>
              <MaterialIcons name="add" size={20} color={theme.colors.background} />
              <Text style={styles.newChatText}>NEW PROTOCOL</Text>
            </TouchableOpacity>

            <ScrollView style={styles.sessionList}>
              {sessions.map(session => (
                <View key={session.id} style={[styles.sessionItem, currentSessionId === session.id && styles.activeSession]}>
                  <TouchableOpacity style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 12 }} onPress={() => loadSession(session)}>
                    <Text style={styles.sessionTitle} numberOfLines={1}>{session.title}</Text>
                    <Text style={styles.sessionDate}>{new Date(session.timestamp).toLocaleDateString()}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteSession(session.id)} style={styles.deleteBtn}>
                    <MaterialIcons name="delete-outline" size={20} color={theme.colors.error || '#FF4444'} />
                  </TouchableOpacity>
                </View>
              ))}
              {sessions.length === 0 && (
                <Text style={styles.emptyText}>No session logs found.</Text>
              )}
            </ScrollView>
          </View>
          <TouchableOpacity style={styles.sidebarCloseArea} onPress={() => setShowSidebar(false)} />
        </View>
      </Modal>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((msg, i) => (
          <View
            key={i}
            style={[
              styles.messageBubble,
              msg.role === 'user' && styles.userBubble,
              msg.role === 'ai' && styles.aiBubble,
              msg.role === 'system' && styles.systemBubble,
            ]}
          >
            {msg.role === 'system' && (
              <View style={styles.systemHeader}>
                <MaterialIcons name="memory" size={12} color={theme.colors.primary} />
                <Text style={styles.systemHeaderText}>ARIA SYSTEM BOOT</Text>
              </View>
            )}
            {msg.role === 'ai' && (
              <View style={styles.aiHeader}>
                <MaterialIcons name="smart-toy" size={12} color={theme.colors.primary} />
                <Text style={styles.aiHeaderText}>ARIA &gt; </Text>
              </View>
            )}
            {msg.role === 'user' && (
              <Text style={styles.userPrompt}>&gt; </Text>
            )}
            {msg.role === 'user' ? (
              <Text style={[styles.messageText, styles.userText]}>
                {msg.text}
              </Text>
            ) : (
              <Markdown style={markdownStyles}>
                {msg.text}
              </Markdown>
            )}
          </View>
        ))}

        {loading && (
          <View style={styles.systemBubble}>
            <Text style={styles.messageText}>Processing command...</Text>
          </View>
        )}
      </ScrollView>

      {/* Quick Action Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        contentContainerStyle={styles.chipsContent}
      >
        {['Today\'s workout?', 'Meal plan', 'Boost STR', 'Recovery tips', 'Weekly plan'].map((chip, i) => (
          <TouchableOpacity
            key={i}
            style={styles.chip}
            onPress={() => { setInput(chip); }}
          >
            <Text style={styles.chipText}>{chip}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.inputRow}>
          <Text style={styles.cmdPrompt}>CMD &gt;</Text>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask ARIA anything..."
            placeholderTextColor={theme.colors.textTertiary}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            multiline={false}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <MaterialIcons name="send" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        <BottomNavigation navigation={navigation} activeScreen="AICoach" />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000009' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(74,144,226,0.2)',
  },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', flexDirection: 'row',
  },
  sidebar: {
    width: '80%', maxWidth: 320, backgroundColor: '#000009',
    borderRightWidth: 1, borderRightColor: 'rgba(74,144,226,0.2)',
    paddingTop: 50,
  },
  sidebarCloseArea: {
    flex: 1,
  },
  sidebarHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: 'rgba(74,144,226,0.1)',
  },
  sidebarTitle: {
    fontFamily: theme.fonts.mono, fontSize: 14,
    color: theme.colors.primary, letterSpacing: 2, fontWeight: 'bold',
  },
  newChatBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    marginHorizontal: 20, marginTop: 20, marginBottom: 10,
    paddingVertical: 12, borderRadius: 4,
  },
  newChatText: {
    fontFamily: theme.fonts.mono, fontSize: 12,
    color: theme.colors.background, fontWeight: 'bold', marginLeft: 8,
  },
  sessionList: { flex: 1 },
  sessionItem: {
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: 'rgba(74,144,226,0.05)',
  },
  activeSession: {
    backgroundColor: 'rgba(74,144,226,0.1)',
  },
  sessionTitle: {
    fontFamily: theme.fonts.mono, fontSize: 13, color: theme.colors.text,
    marginBottom: 4,
  },
  sessionDate: {
    fontFamily: theme.fonts.mono, fontSize: 10, color: theme.colors.textSecondary,
  },
  deleteBtn: {
    padding: 16,
  },
  emptyText: {
    fontFamily: theme.fonts.mono, fontSize: 12, color: theme.colors.textTertiary,
    textAlign: 'center', marginTop: 40,
  },
  headerLeft: {},
  headerTitle: {
    fontFamily: theme.fonts.mono, fontSize: 16,
    color: theme.colors.primary, letterSpacing: 3, fontWeight: 'bold',
  },
  headerSub: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: theme.colors.textSecondary, letterSpacing: 2,
  },
  connectedBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,255,136,0.1)',
    borderWidth: 1, borderColor: 'rgba(0,255,136,0.3)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 2,
  },
  connectedDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: theme.colors.success, marginRight: 6,
  },
  connectedText: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: theme.colors.success, letterSpacing: 1,
  },
  messagesContainer: { flex: 1 },
  messagesContent: { padding: 16, paddingBottom: 60 },
  messageBubble: { marginBottom: 12 },
  systemBubble: {
    backgroundColor: 'rgba(74,144,226,0.05)',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.2)',
    borderRadius: 4, padding: 12,
  },
  aiBubble: {
    backgroundColor: 'rgba(74,144,226,0.05)',
    borderLeftWidth: 2, borderLeftColor: theme.colors.primary,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  userBubble: {
    backgroundColor: '#05050F',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.15)',
    borderRadius: 4, paddingHorizontal: 12, paddingVertical: 8,
    flexDirection: 'row',
  },
  systemHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 8,
  },
  systemHeaderText: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: theme.colors.primary, letterSpacing: 2, marginLeft: 6,
  },
  aiHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 4,
  },
  aiHeaderText: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: theme.colors.primary, letterSpacing: 1,
  },
  userPrompt: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.primary, marginRight: 4,
  },
  messageText: {
    fontFamily: theme.fonts.mono, fontSize: 12,
    color: theme.colors.textPrimary, lineHeight: 18, flex: 1,
  },
  userText: { color: theme.colors.textSecondary },
  chipsRow: { maxHeight: 44 },
  chipsContent: {
    paddingHorizontal: 12, paddingVertical: 6, gap: 8,
    flexDirection: 'row', alignItems: 'center',
  },
  chip: {
    backgroundColor: 'rgba(74,144,226,0.1)',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.3)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  chipText: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: theme.colors.primary, letterSpacing: 1,
  },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#05050F',
    borderTopWidth: 1, borderTopColor: 'rgba(74,144,226,0.3)',
    paddingHorizontal: 12, paddingVertical: 10,
  },
  cmdPrompt: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.primary, marginRight: 8,
  },
  input: {
    flex: 1, fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.textPrimary, padding: 0,
  },
  sendBtn: {
    padding: 8,
    backgroundColor: 'rgba(74,144,226,0.15)',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.4)',
    borderRadius: 4,
  },
});

const markdownStyles = StyleSheet.create({
  body: {
    fontFamily: theme.fonts.mono,
    fontSize: 13,
    color: '#E0E0E0',
    lineHeight: 18,
  },
  heading1: {
    fontFamily: theme.fonts.mono,
    fontWeight: 'bold',
    fontSize: 18,
    color: theme.colors.primary,
    marginBottom: 6,
    marginTop: 14,
    textTransform: 'uppercase',
  },
  heading2: {
    fontFamily: theme.fonts.mono,
    fontWeight: 'bold',
    fontSize: 15,
    color: theme.colors.primary,
    marginBottom: 4,
    marginTop: 10,
  },
  heading3: {
    fontFamily: theme.fonts.mono,
    fontWeight: 'bold',
    fontSize: 13,
    color: '#E0E0E0',
    marginBottom: 2,
    marginTop: 8,
  },
  strong: {
    fontFamily: theme.fonts.mono,
    fontWeight: 'bold',
    color: '#0e8bf9c6',
  },
  bullet_list: {
    marginTop: 0,
    marginBottom: 8,
  },
  list_item: {
    fontFamily: theme.fonts.mono,
    fontSize: 13,
    color: '#E0E0E0',
    marginTop: 2,
    marginBottom: 2,
  },
  paragraph: {
    marginTop: 2,
    marginBottom: 6,
    color: '#e0e0e0ec',
  }
});