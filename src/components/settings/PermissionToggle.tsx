import React from 'react';

type Props = {
  value: string;
  onToggle: () => void;
  onViewToggle?: () => void;
};

const PermissionToggle = ({ value, onToggle, onViewToggle }: Props) => {
  const isFull = value === 'full';
  const isView = value === 'view';

  return (
    <div className="flex items-center justify-center gap-2">
      
      {/* ✅ MAIN TOGGLE (FULL ACCESS) */}
{/* ✅ MAIN TOGGLE */}
<div
  onClick={() => {
    console.log("CLICK WORKING");
    onToggle();
  }}
  role="button"
  tabIndex={0}
  style={{ pointerEvents: 'auto', zIndex: 10 }}
  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300
    ${isFull ? 'bg-green-500' : 'bg-gray-300'}
  `}
>
  <div
    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-all duration-300
      ${isFull ? 'translate-x-6' : 'translate-x-0'}
    `}
  />
</div>

      {/* ✅ VIEW ONLY BUTTON (for reports only) */}
      {onViewToggle && (
        <button
          onClick={onViewToggle}
          className={`text-xs px-2 py-1 rounded border transition
            ${
              isView
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-600 border-gray-300'
            }
          `}
        >
          View
        </button>
      )}
    </div>
  );
};

export default PermissionToggle;