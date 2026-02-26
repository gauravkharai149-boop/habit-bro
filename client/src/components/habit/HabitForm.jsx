import { useEffect, useMemo, useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import habitIcons from "../../data/habitIcons";
import { getHabitIcon } from "../../lib/habitIconMap";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const colors = ["orange", "blue", "teal", "purple", "pink"];

const colorClasses = {
  orange: "bg-orange-500",
  blue: "bg-blue-500",
  teal: "bg-teal-500",
  purple: "bg-purple-500",
  pink: "bg-pink-500"
};

const xpByType = {
  simple: 10,
  numeric: 15,
  timer: 20,
  checklist: 15
};

const getSuggestedIcon = (title) => {
  const value = title.toLowerCase();
  if (value.includes("read") || value.includes("book")) return "book-open";
  if (value.includes("water") || value.includes("drink") || value.includes("hydr")) return "droplets";
  if (value.includes("work") || value.includes("gym") || value.includes("run")) return "dumbbell";
  if (value.includes("code") || value.includes("program")) return "code";
  if (value.includes("medit") || value.includes("calm")) return "leaf";
  if (value.includes("focus") || value.includes("study")) return "brain";
  return "target";
};

const newReminderDefaults = ["09:00"];

const getInitialForm = (initialHabit) => {
  if (!initialHabit) {
    return {
      title: "",
      description: "",
      icon: "target",
      color: "orange",
      habitType: "simple",
      targetValue: "",
      unit: "",
      checklistItems: [""],
      frequency: "daily",
      repeatDays: [],
      reminderEnabled: false,
      reminderTimes: [...newReminderDefaults],
      startDate: new Date().toISOString().slice(0, 10),
      endDate: ""
    };
  }

  return {
    title: initialHabit.title || "",
    description: initialHabit.description || "",
    icon: initialHabit.icon || "target",
    color: initialHabit.color || "orange",
    habitType: initialHabit.habitType || "simple",
    targetValue: initialHabit.targetValue ?? "",
    unit: initialHabit.unit || "",
    checklistItems: (initialHabit.checklistItems || []).map((item) => item.text || "").concat([""]).slice(0, 10),
    frequency: initialHabit.frequency || "daily",
    repeatDays: initialHabit.repeatDays || [],
    reminderEnabled: (initialHabit.reminderTimes || []).length > 0,
    reminderTimes: (initialHabit.reminderTimes || []).length > 0 ? initialHabit.reminderTimes : [...newReminderDefaults],
    startDate: initialHabit.startDate ? new Date(initialHabit.startDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
    endDate: initialHabit.endDate ? new Date(initialHabit.endDate).toISOString().slice(0, 10) : ""
  };
};

export default function HabitForm({ onSubmit, submitLabel = "Save Habit", initialHabit = null }) {
  const [form, setForm] = useState(() => getInitialForm(initialHabit));
  const [iconQuery, setIconQuery] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(getInitialForm(initialHabit));
    setError("");
  }, [initialHabit]);

  useEffect(() => {
    if (!form.title.trim()) return;
    if (form.icon && form.icon !== "target") return;
    setForm((prev) => ({ ...prev, icon: getSuggestedIcon(prev.title) }));
  }, [form.title]);

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return habitIcons;
    return habitIcons.filter((icon) => icon.label.toLowerCase().includes(q) || icon.key.toLowerCase().includes(q));
  }, [iconQuery]);
  const selectedIconData = habitIcons.find((icon) => icon.key === form.icon) || habitIcons[0];

  const computedXp = xpByType[form.habitType] || 10;

  const validationError = useMemo(() => {
    if (!form.title.trim()) return "Habit name is required.";
    if (form.title.trim().length > 60) return "Habit name must be 60 characters or less.";
    if (form.description.trim().length > 150) return "Description must be 150 characters or less.";

    if (form.habitType === "numeric" && Number(form.targetValue) <= 0) {
      return "Numeric goal target must be greater than 0.";
    }

    if (form.habitType === "timer" && Number(form.targetValue) <= 1) {
      return "Timer goal must be greater than 1 minute.";
    }

    if (form.habitType === "checklist") {
      const items = form.checklistItems.map((item) => item.trim()).filter(Boolean);
      if (items.length < 1) {
        return "Checklist habits require at least one item.";
      }
    }

    if ((form.frequency === "weekly_days" || form.frequency === "custom") && form.repeatDays.length < 1) {
      return "Please select repeat days.";
    }

    if (form.reminderEnabled) {
      const hasTime = form.reminderTimes.some((t) => String(t || "").trim());
      if (!hasTime) return "Add at least one reminder time.";
    }

    return "";
  }, [form]);

  const canSave = !validationError && !saving;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      targetValue: form.targetValue,
      checklistItems: form.checklistItems.map((item) => item.trim()).filter(Boolean),
      reminderTimes: form.reminderEnabled ? form.reminderTimes.filter(Boolean) : []
    };

    try {
      setSaving(true);
      setError("");
      await onSubmit(payload);
    } catch (submitError) {
      setError(submitError.message || "Could not save habit.");
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      repeatDays: prev.repeatDays.includes(day)
        ? prev.repeatDays.filter((d) => d !== day)
        : [...prev.repeatDays, day]
    }));
  };

  return (
    <form className="grid gap-2.5" onSubmit={handleSubmit}>
      <Input
        label="Habit Name *"
        value={form.title}
        onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value.slice(0, 60) }))}
        placeholder="Read 20 pages"
      />
      <p className="text-xs text-slate-500">{form.title.length}/60</p>

      <label className="block space-y-1">
        <span className="hb-label text-slate-600">Description (Optional)</span>
        <textarea
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value.slice(0, 150) }))}
          placeholder="Before bedtime"
          rows={3}
          className="w-full rounded-lg border border-slate-200 bg-[#f8f7f5] px-3 py-2 text-[14px] text-slate-800 outline-none ring-amber-300/50 transition focus:ring"
        />
      </label>
      <p className="text-xs text-slate-500">{form.description.length}/150</p>

      <div className="grid gap-2">
        <Input label="Search Icon" value={iconQuery} onChange={(e) => setIconQuery(e.target.value)} placeholder="Search icon" />
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {filteredIcons.slice(0, 12).map((icon) => {
            const Icon = getHabitIcon(icon.key);
            return (
              <button
                key={icon.key}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, icon: icon.key }))}
                className={`rounded-lg border px-2 py-1.5 text-xs ${form.icon === icon.key ? "border-orange-400 bg-orange-50" : "border-slate-200 bg-white"}`}
              >
                <div className="mx-auto mb-1 grid h-6 w-6 place-items-center rounded-md bg-slate-100 text-slate-700">
                  <Icon size={14} strokeWidth={2} />
                </div>
                {icon.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">
          Selected icon: {selectedIconData.label}
        </p>
      </div>

      <div className="grid gap-2">
        <span className="hb-label text-slate-600">Color</span>
        <div className="flex gap-2">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, color }))}
              className={`h-8 w-8 rounded-full border-2 ${colorClasses[color]} ${form.color === color ? "border-slate-800" : "border-white"}`}
            />
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <span className="hb-label text-slate-600">Habit Type</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ["simple", "Simple Completion"],
            ["numeric", "Numeric Goal"],
            ["timer", "Timer Based"],
            ["checklist", "Checklist Based"]
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, habitType: value }))}
              className={`rounded-lg border px-3 py-2 text-left text-sm ${form.habitType === value ? "border-orange-400 bg-orange-50" : "border-slate-200 bg-white"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {(form.habitType === "numeric" || form.habitType === "timer") ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            label="Target Value"
            type="number"
            min="1"
            value={form.targetValue}
            onChange={(e) => setForm((prev) => ({ ...prev, targetValue: e.target.value }))}
          />
          <Input
            label="Unit"
            value={form.unit}
            onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
            placeholder={form.habitType === "timer" ? "minutes" : "pages"}
          />
        </div>
      ) : null}

      {form.habitType === "checklist" ? (
        <div className="grid gap-2">
          <span className="hb-label text-slate-600">Checklist Items</span>
          {form.checklistItems.map((item, idx) => (
            <div key={`${idx}`} className="flex gap-2">
              <input
                value={item}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    checklistItems: prev.checklistItems.map((it, i) => (i === idx ? e.target.value : it))
                  }))
                }
                className="h-[40px] w-full rounded-lg border border-slate-200 bg-[#f8f7f5] px-3 text-[14px]"
                placeholder={`Subtask ${idx + 1}`}
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    checklistItems: prev.checklistItems.filter((_, i) => i !== idx)
                  }))
                }
                className="rounded-lg border border-slate-200 px-3 text-sm"
              >
                Remove
              </button>
            </div>
          ))}
          <Button
            type="button"
            variant="soft"
            onClick={() => setForm((prev) => ({ ...prev, checklistItems: [...prev.checklistItems, ""] }))}
            className="w-full"
          >
            + Add Subtask
          </Button>
        </div>
      ) : null}

      <div className="grid gap-2">
        <span className="hb-label text-slate-600">Frequency</span>
        <select
          value={form.frequency}
          onChange={(e) => setForm((prev) => ({ ...prev, frequency: e.target.value }))}
          className="h-[40px] rounded-lg border border-slate-200 bg-[#f8f7f5] px-3 text-[14px]"
        >
          <option value="daily">Daily</option>
          <option value="weekly_days">Weekly (specific days)</option>
          <option value="x_per_week">X times per week</option>
          <option value="custom">Custom repeat</option>
        </select>

        {(form.frequency === "weekly_days" || form.frequency === "custom") ? (
          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`rounded-lg border px-3 py-1.5 text-xs ${form.repeatDays.includes(day) ? "border-orange-400 bg-orange-50" : "border-slate-200 bg-white"}`}
              >
                {day}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid gap-2">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={form.reminderEnabled}
            onChange={(e) => setForm((prev) => ({ ...prev, reminderEnabled: e.target.checked }))}
          />
          Enable reminders
        </label>

        {form.reminderEnabled ? (
          <div className="grid gap-2">
            {form.reminderTimes.map((time, idx) => (
              <div key={`${idx}`} className="flex gap-2">
                <input
                  type="time"
                  value={time}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      reminderTimes: prev.reminderTimes.map((t, i) => (i === idx ? e.target.value : t))
                    }))
                  }
                  className="h-[40px] w-full rounded-lg border border-slate-200 bg-[#f8f7f5] px-3 text-[14px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      reminderTimes: prev.reminderTimes.filter((_, i) => i !== idx)
                    }))
                  }
                  className="rounded-lg border border-slate-200 px-3 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
            <Button
              type="button"
              variant="soft"
              onClick={() => setForm((prev) => ({ ...prev, reminderTimes: [...prev.reminderTimes, ""] }))}
              className="w-full"
            >
              + Add Reminder Time
            </Button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          label="Start Date"
          type="date"
          value={form.startDate}
          onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
        />
        <Input
          label="End Date (Optional)"
          type="date"
          value={form.endDate}
          onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
        />
      </div>

      <p className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm text-emerald-700">Earns {computedXp} XP per completion</p>

      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      {validationError ? <p className="text-xs text-rose-700">{validationError}</p> : null}

      <div className="self-end pt-1">
        <Button type="submit" className="w-full" disabled={!canSave}>
          {saving ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
