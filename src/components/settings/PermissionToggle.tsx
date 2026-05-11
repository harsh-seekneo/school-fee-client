import React from "react";

export type Permission = "full" | "view" | "none";

type Props = {
  value: Permission;
  onChange: (val: Permission) => void;
  disabled?: boolean;
};

// =========================
// PURE UI TOGGLE (NO API)
// =========================
const PermissionToggle: React.FC<Props> = ({
  value,
  onChange,
  disabled = false,
}) => {
  // =========================
  // CYCLE LOGIC
  // =========================
  const getNextValue = (current: Permission): Permission => {
    if (current === "none") return "full";
    if (current === "full") return "view";
    return "none";
  };

  // =========================
  // HANDLE CLICK
  // =========================
  const handleToggle = () => {
    if (disabled) return;

    const newValue = getNextValue(value);

    console.log("🔁 Toggle:", {
      from: value,
      to: newValue,
    });

    onChange(newValue);
  };

  const isFull = value === "full";
  const isView = value === "view";

  return (
    <div className="flex items-center justify-center gap-2">
      {/* TOGGLE */}
      <button
        onClick={handleToggle}
        type="button"
        disabled={disabled}
        className={`
          relative w-12 h-6 flex items-center rounded-full p-1
          transition-all duration-300 ease-in-out
          ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
          ${
            isFull
              ? "bg-green-500"
              : isView
              ? "bg-yellow-400"
              : "bg-gray-300"
          }
        `}
      >
        {/* CIRCLE */}
        <div
          className={`
            w-4 h-4 bg-white rounded-full shadow-md
            transform transition-all duration-300 ease-in-out
            ${
              isFull
                ? "translate-x-6"
                : isView
                ? "translate-x-3"
                : "translate-x-0"
            }
          `}
        />
      </button>

      {/* LABEL */}
      {isView && (
        <span className="text-xs font-medium text-orange-500 whitespace-nowrap">
          View Only
        </span>
      )}
    </div>
  );
};

export default PermissionToggle;