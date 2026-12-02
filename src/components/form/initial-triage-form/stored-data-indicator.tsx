"use client";

import { StoredDataIndicatorProps } from "./types";

export function StoredDataIndicator({
  hasStoredData,
}: StoredDataIndicatorProps) {
  if (!hasStoredData) return null;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
      <div className="flex items-center gap-2 text-blue-700">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium">
          Form data restored from previous session
        </span>
      </div>
    </div>
  );
}
