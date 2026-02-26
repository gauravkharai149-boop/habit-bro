export const motivationalQuotes = [
  "Small habits build big futures.",
  "Consistency beats intensity over time.",
  "Today is a vote for your future self."
];

export const initialHabits = [
  {
    id: "h1",
    title: "Workout",
    description: "30 mins strength",
    streak: 4,
    completedDates: [],
    createdAt: new Date().toISOString()
  },
  {
    id: "h2",
    title: "Read 10 Pages",
    description: "Before bedtime",
    streak: 6,
    completedDates: [],
    createdAt: new Date().toISOString()
  },
  {
    id: "h3",
    title: "Code for 1 Hour",
    description: "DSA + project",
    streak: 2,
    completedDates: [],
    createdAt: new Date().toISOString()
  }
];

export const initialLeaderboard = [
  { id: "u1", name: "Aryan", xp: 5200, totalStreak: 31 },
  { id: "u2", name: "Neha", xp: 4900, totalStreak: 27 },
  { id: "u3", name: "Rahul", xp: 4680, totalStreak: 24 }
];
