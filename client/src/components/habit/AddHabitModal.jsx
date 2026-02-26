import HabitForm from "./HabitForm";

export default function AddHabitModal({ open, onClose, onSubmit, initialHabit = null }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/35 p-4 backdrop-blur-sm">
      <div className="frosted-card w-[92%] max-w-[560px] max-h-[88vh] overflow-y-auto animate-[fadeIn_180ms_ease-out] rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="hb-section-title text-slate-900">{initialHabit ? "Edit Habit" : "Add Habit"}</h3>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-md border border-slate-300 bg-white text-sm text-slate-600"
          >
            
          </button>
        </div>
        <HabitForm
          initialHabit={initialHabit}
          submitLabel={initialHabit ? "Save Changes" : "Save Habit"}
          onSubmit={async (payload) => {
            await onSubmit(payload);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
