import React from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ShieldAlert,
  OctagonAlert,
  HelpCircle,
} from 'lucide-react';
import { SeverityLevel } from '../types/poultry';

interface SeverityIndicatorProps {
  severity: SeverityLevel;
  label: string;
  isInconclusive?: boolean;
  inconclusiveLabel?: string;
}

export const SeverityIndicator: React.FC<SeverityIndicatorProps> = ({
  severity,
  label,
  isInconclusive = false,
  inconclusiveLabel = 'Inconclusive',
}) => {
  if (isInconclusive) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">
        <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
        <span>{inconclusiveLabel}</span>
      </span>
    );
  }

  switch (severity) {
    case 'Normal':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Mild':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Moderate':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-800 whitespace-nowrap shrink-0">
          <AlertTriangle className="w-3.5 h-3.5 text-orange-700 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Severe':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
          <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Critical':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-900 whitespace-nowrap shrink-0">
          <OctagonAlert className="w-3.5 h-3.5 text-red-700 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
};
