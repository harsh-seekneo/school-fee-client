import React from "react";

export type Permission = "full" | "view" | "none";

type Props = {
  value: Permission;
  onChange: (val: Permission) => void;
  disabled?: boolean; // optional (useful when API loading)
};

const PermissionToggle: React.FC<Props> = ({
  value,
  onChange,
  disabled = false,
}) => {
  // 🔁 Cycle: none → full → view → none
  const handleClick = () => {
    if (disabled) return;

    console.log("🔁 Toggle clicked. Current:", value);

    if (value === "none") onChange("full");
    else if (value === "full") onChange("view");
    else onChange("none");
  };

  const isFull = value === "full";
  const isView = value === "view";

  return (
    <div className="flex items-center justify-center gap-2">
      
      {/* =========================
          3-STATE TOGGLE SWITCH
      ========================= */}
      <button
        onClick={handleClick}
        type="button"
        disabled={disabled}
        aria-label="Permission Toggle"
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
        {/* Toggle Circle */}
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

      {/* =========================
          VIEW ONLY LABEL
      ========================= */}
      {isView && (
        <span className="text-xs font-medium text-orange-500 whitespace-nowrap">
          View Only
        </span>
      )}
    </div>
  );
};

export default PermissionToggle;