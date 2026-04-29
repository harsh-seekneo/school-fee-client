// ============================================================
// 🔘 TOGGLE SWITCH — Reusable toggle component
// ============================================================

import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  id?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  size = 'md',
  id,
}) => {
  const trackSize =
    size === 'sm'
      ? 'w-9 h-5'
      : 'w-12 h-6';

  const thumbSize =
    size === 'sm'
      ? 'w-3.5 h-3.5'
      : 'w-4.5 h-4.5';

  const thumbTranslate =
    size === 'sm'
      ? checked ? 'translate-x-4' : 'translate-x-0.5'
      : checked ? 'translate-x-6' : 'translate-x-0.5';

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={[
        'relative inline-flex items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        trackSize,
        checked
          ? 'bg-green-500'
          : 'bg-gray-300',
        disabled
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer',
      ].join(' ')}
    >
      <span
        className={[
          'inline-block bg-white rounded-full shadow-sm transform transition-transform duration-200',
          thumbSize,
          thumbTranslate,
        ].join(' ')}
      />
    </button>
  );
};

export default ToggleSwitch;