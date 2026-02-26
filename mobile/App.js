import { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet
} from "react-native";
import { StatusBar } from "expo-status-bar";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { HabitProvider, useHabits } from "./src/context/HabitContext";

function AuthScreen() {
  const { login, register, busy } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    try {
      setError("");
      if (mode === "login") {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.authCard}>
        <Text style={styles.title}>HabitBuddy Mobile</Text>
        <Text style={styles.subtitle}>{mode === "login" ? "Sign in to continue" : "Create your account"}</Text>

        {mode === "register" ? (
          <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
        ) : null}
        <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.primaryBtn} onPress={submit} disabled={busy}>
          <Text style={styles.primaryBtnText}>{busy ? "Please wait..." : mode === "login" ? "Login" : "Register"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setMode((m) => (m === "login" ? "register" : "login"))}>
          <Text style={styles.switchText}>
            {mode === "login" ? "No account? Register" : "Already have an account? Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function DashboardScreen() {
  const { user, logout } = useAuth();
  const { habits, loading, addHabit, completeHabit } = useHabits();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const create = async () => {
    try {
      if (!title.trim()) return;
      setError("");
      await addHabit({ title, description });
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not add habit");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Hello, {user?.name || "User"}</Text>
          <Text style={styles.subtitle}>{user?.xp || 0} XP</Text>
        </View>
        <TouchableOpacity style={styles.ghostBtn} onPress={logout}>
          <Text style={styles.ghostBtnText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.cardTitle}>Add Habit</Text>
        <TextInput style={styles.input} placeholder="Habit title" value={title} onChangeText={setTitle} />
        <TextInput style={styles.input} placeholder="Description (optional)" value={description} onChangeText={setDescription} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity style={styles.primaryBtn} onPress={create}>
          <Text style={styles.primaryBtnText}>+ Add Habit</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.cardTitle, { marginBottom: 8 }]}>Today&apos;s Habits</Text>
      {loading ? <ActivityIndicator size="small" color="#3b82f6" /> : null}
      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 10, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.habitCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.habitTitle}>{item.title}</Text>
              <Text style={styles.habitMeta}>{item.description || "No description"}</Text>
              <Text style={styles.habitMeta}>Streak: {item.streakCount} days • {item.xpValue} XP</Text>
            </View>
            <TouchableOpacity style={styles.completeBtn} onPress={() => completeHabit(item.id)}>
              <Text style={styles.completeBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function AppBody() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaView style={styles.containerCenter}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </SafeAreaView>
    );
  }

  return isAuthenticated ? <DashboardScreen /> : <AuthScreen />;
}

export default function App() {
  return (
    <AuthProvider>
      <HabitProvider>
        <StatusBar style="dark" />
        <AppBody />
      </HabitProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eaf6ff",
    paddingHorizontal: 16,
    paddingTop: 10
  },
  containerCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eaf6ff"
  },
  authCard: {
    marginTop: 40,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#dbeafe",
    padding: 16,
    gap: 10
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#dbeafe",
    padding: 14,
    marginBottom: 12,
    gap: 8
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1e3a5f"
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b"
  },
  input: {
    height: 40,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#1e293b"
  },
  primaryBtn: {
    height: 42,
    borderRadius: 10,
    backgroundColor: "#f97316",
    alignItems: "center",
    justifyContent: "center"
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15
  },
  switchText: {
    marginTop: 4,
    textAlign: "center",
    color: "#334155",
    fontSize: 13
  },
  error: {
    color: "#be123c",
    fontSize: 12
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  ghostBtn: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    height: 36,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff"
  },
  ghostBtnText: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "600"
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e3a5f"
  },
  habitCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#dbeafe",
    padding: 12
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e3a5f"
  },
  habitMeta: {
    fontSize: 12,
    color: "#64748b"
  },
  completeBtn: {
    height: 34,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#10b981",
    alignItems: "center",
    justifyContent: "center"
  },
  completeBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600"
  }
});
