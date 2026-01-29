"use client";

import * as React from "react";
import { MultiSelectDropdown, type MultiSelectOption } from "@magic-dash/ui";

export type GradeLevel = {
  id: string;
  code: string;
  display_name: string;
  // TODO: add custom label, aria-label to be re-used for filtering tools by grade level
};

export type GradeLevelSelectorProps = {
  gradeLevels: GradeLevel[];
  selectedGradeLevelIds?: string[];
  onSave: (selectedIds: string[]) => void; 
};

export function GradeLevelSelector({
  gradeLevels,
  selectedGradeLevelIds = [],
  onSave,
}: GradeLevelSelectorProps) {
  const options: MultiSelectOption[] = React.useMemo(
    () =>
      gradeLevels.map((gradeLevel) => ({
        id: gradeLevel.id,
        label: gradeLevel.display_name,
        value: gradeLevel.code,
      })),
    [gradeLevels]
  );

  const triggerId = React.useId();

  return (
    <div>
      <label
        htmlFor={triggerId}
        className="block text-sm font-medium mb-2"
      >
        Assign grade levels
      </label>
      <MultiSelectDropdown
        options={options}
        selectedIds={selectedGradeLevelIds}
        onSave={onSave}
        triggerId={triggerId}
        placeholder="Select grade levels"
        singleItemText="1 grade level selected"
        multipleItemsText={(count) => `${count} grade levels selected`}
        ariaLabel="Assign grade levels"
        triggerClassName="w-full"
      />
    </div>
  );
}
