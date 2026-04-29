// ============================================================
// 🚫 NO PERMISSION — 403 Component
// ============================================================

import React from 'react';
import { ShieldOff, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface NoPermissionProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
   onBack?: () => void
}

const NoPermission: React.FC<NoPermissionProps> = ({
  title = 'Access Denied',
  message = 'You do not have permission to view this page. Please contact your administrator.',
  showBackButton = true,
  onBack, 
}) => {
  const navigate = useNavigate();

   const handleBack = () => {
    if (onBack) {
      onBack()           // ✅ custom handler
    } else {
      navigate(-1)       // default
    }
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">

        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center">
            <ShieldOff size={36} className="text-red-400" />
          </div>
        </div>

        {/* 403 Badge */}
        <span className="inline-block px-3 py-1 text-xs font-semibold text-red-500 bg-red-50 border border-red-100 rounded-full mb-4">
          403 — Forbidden
        </span>

        {/* Title */}
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          {title}
        </h1>

        {/* Message */}
        <p className="text-sm text-gray-500 leading-relaxed mb-8">
          {message}
        </p>

        {/* Back Button */}
        {showBackButton && (
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={15} />
            Go Back
          </button>
        )}

      </div>
    </div>
  );
};

export default NoPermission;