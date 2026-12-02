"use client";

import { useState } from "react";
import { ChevronDown, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { PrefixType, useQueueFilterStore } from "@/lib/store/others/useQueueFilter";

const PREFIX_OPTIONS = [
  { value: "RG", label: "Regular (RG)" },
  { value: "OA", label: "Online Appointment (OA)" },
  { value: "FL", label: "Fast Lane (FL)" },
  { value: "PR", label: "Priority (PR)" },
  { value: "SW", label: "Senior/Wheelchair (SW)" },
] as const;

export function PrefixFilterDropdown() {
  const { selectedPrefixes, togglePrefix, clearPrefixes } = useQueueFilterStore();
  const [open, setOpen] = useState(false);

  const handleToggle = (prefix: string) => {
    togglePrefix(prefix as PrefixType);
  };

  const handleClear = () => {
    clearPrefixes();
  };

  const selectedCount = selectedPrefixes.length;
  const isAllSelected = selectedCount === PREFIX_OPTIONS.length;
  const isNoneSelected = selectedCount === 0;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1">
          <Filter className="h-3 w-3" />
          Patient Types
          {selectedCount > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
              {selectedCount}
            </Badge>
          )}
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56" onCloseAutoFocus={(e) => e.preventDefault()}>
        <div className="flex items-center justify-between p-2">
          <span className="text-sm font-medium">Filter by Patient Type</span>
          {selectedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-6 px-2 text-xs"
            >
              Clear
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        {PREFIX_OPTIONS.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={selectedPrefixes.includes(option.value as PrefixType)}
            onCheckedChange={() => handleToggle(option.value)}
            className="cursor-pointer"
            onSelect={(e) => e.preventDefault()} // Prevent dropdown from closing
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <div className="p-2 text-xs text-muted-foreground">
          {isAllSelected
            ? "All patient types selected"
            : isNoneSelected
            ? "No filters applied"
            : `${selectedCount} of ${PREFIX_OPTIONS.length} selected`}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 