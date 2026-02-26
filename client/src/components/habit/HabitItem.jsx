import Button from "../ui/Button";
import habitIcons from "../../data/habitIcons";
import { getHabitIcon } from "../../lib/habitIconMap";

const colorMap = {
  orange: { icon: "bg-orange-500", bar: "bg-orange-400", label: "bg-orange-100 text-orange-700" },
  blue: { icon: "bg-blue-500", bar: "bg-blue-400", label: "bg-blue-100 text-blue-700" },
  teal: { icon: "bg-teal-500", bar: "bg-teal-400", label: "bg-teal-100 text-teal-700" },
  purple: { icon: "bg-purple-500", bar: "bg-purple-400", label: "bg-purple-100 text-purple-700" },
  pink: { icon: "bg-pink-500", bar: "bg-pink-400", label: "bg-pink-100 text-pink-700" }
};

const habitTypeLabel = {
  simple: "Simple",
  numeric: "Numeric Goal",
  timer: "Timer",
  checklist: "Checklist"
};

const formatSchedule = (habit) => {
  if (habit.frequency === "daily") return "Daily";
  if (habit.frequency === "weekly_days") return habit.repeatDays?.length ? habit.repeatDays.join(", ") : "Weekly";
  if (habit.frequency === "x_per_week") return "X times per week";
  return habit.repeatDays?.length ? `Custom (${habit.repeatDays.join(", ")})` : "Custom";
};

const getProgressText = (habit) => {
  if (habit.habitType === "numeric") {
    return `${habit.targetValue || 0} ${habit.unit || "units"}`;
  }
  if (habit.habitType === "timer") {
    return `${habit.targetValue || 0} ${habit.unit || "minutes"}`;
  }
  if (habit.habitType === "checklist") {
    const total = habit.checklistItems?.length || 0;
    const done = habit.checklistItems?.filter((item) => item.completed).length || 0;
    return `${done}/${total} subtasks`;
  }
  return "Mark once";
};

export default function HabitItem({
  habit,
  onComplete,
  onEdit,
  onArchive,
  onDelete,
  onToggleChecklist
}) {
  const iconData = habitIcons.find((item) => item.key === habit.icon) || habitIcons[0];
  const HabitIcon = getHabitIcon(iconData.key);
  const palette = colorMap[habit.color] || colorMap.orange;
  const completedToday = habit.completedDates?.some((date) => {
    const dt = new Date(date);
    const now = new Date();
    return (
      dt.getUTCFullYear() === now.getUTCFullYear() &&
      dt.getUTCMonth() === now.getUTCMonth() &&
      dt.getUTCDate() === now.getUTCDate()
    );
  });

  const checklistTotal = habit.checklistItems?.length || 0;
  const checklistDone = habit.checklistItems?.filter((item) => item.completed).length || 0;

  const progressWidth =
    habit.habitType === "checklist" && checklistTotal > 0
      ? Math.round((checklistDone / checklistTotal) * 100)
      : Math.min(100, 20 + (habit.streakCount || 0) * 12);

  return (
    <article className="frosted-card animate-[fadeIn_220ms_ease-out] rounded-2xl border border-slate-200 p-3.5">
      <div className="flex items-start justify-between gap-3 max-md:flex-col">
        <div className="flex min-w-0 items-start gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[11px] font-bold text-white transition ${completedToday ? palette.icon : `${palette.icon} opacity-85`}`}>
            <HabitIcon size={16} strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-semibold text-slate-800">{habit.title}</h3>
            <p className="mt-0.5 text-sm text-slate-500">{habit.description || "No description"}</p>
            <p className="mt-1 text-xs text-slate-500">
              {formatSchedule(habit)} - {getProgressText(habit)}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${palette.label}`}>
                {habitTypeLabel[habit.habitType] || "Habit"}
              </span>
              <span className="text-xs text-slate-600">{habit.xpValue || 10} XP</span>
              <span className="text-xs text-emerald-700">Streak: {habit.streakCount || 0}</span>
            </div>
            <div className="mt-2 h-2 max-w-[280px] rounded-full bg-slate-200">
              <div className={`h-full rounded-full ${palette.bar}`} style={{ width: `${progressWidth}%` }} />
            </div>

            {habit.habitType === "checklist" && checklistTotal > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {habit.checklistItems.map((item, index) => (
                  <button
                    key={`${item.text}-${index}`}
                    type="button"
                    onClick={() => onToggleChecklist?.(habit.id, index)}
                    className={`rounded-full border px-2 py-0.5 text-xs transition ${
                      item.completed
                        ? "border-emerald-300 bg-emerald-100 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {item.completed ? "Done " : ""}
                    {item.text}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-2 lg:grid-cols-1">
          <Button variant={completedToday ? "soft" : "primary"} onClick={() => onComplete(habit.id)} className="w-full">
            {completedToday ? "Completed" : "Mark Done"}
          </Button>
          <Button variant="ghost" onClick={() => onEdit(habit)} className="w-full">
            Edit
          </Button>
          <Button variant="ghost" onClick={() => onArchive(habit.id)} className="w-full">
            Archive
          </Button>
          <Button variant="danger" onClick={() => onDelete(habit.id)} className="w-full">
            Delete
          </Button>
        </div>
      </div>
    </article>
  );
}
