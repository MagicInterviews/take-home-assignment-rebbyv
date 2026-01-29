"use client";

import * as React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Checkbox from "@radix-ui/react-checkbox";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./Button";

export type MultiSelectOption = {
  id: string;
  label: string;
  value?: string;
};

export type MultiSelectDropdownProps = {
  options: MultiSelectOption[];
  selectedIds?: string[];
  onSave: (selectedIds: string[]) => void;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  triggerId?: string;
  placeholder?: string;
  singleItemText?: string;
  multipleItemsText?: string | ((count: number) => string);
  saveButtonText?: string;
  ariaLabel?: string;
};

export function MultiSelectDropdown({
  options,
  selectedIds = [],
  onSave,
  disabled = false,
  className,
  triggerClassName,
  triggerId,
  placeholder = "Select items",
  singleItemText = "1 item selected",
  multipleItemsText = (count: number) => `${count} items selected`,
  saveButtonText = "Save",
  ariaLabel = "Select items",
}: MultiSelectDropdownProps) {
  const [open, setOpen] = React.useState(false);
  const [internalSelectedIds, setInternalSelectedIds] = React.useState<string[]>(selectedIds);

  React.useEffect(() => {
    setInternalSelectedIds(selectedIds);
  }, [selectedIds]);

  const handleToggle = (optionId: string) => {
    setInternalSelectedIds((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId]
    );
  };

  const handleSave = () => {
    onSave(internalSelectedIds);
    setOpen(false);
  };

  const selectedCount = internalSelectedIds.length;
  const displayText =
    selectedCount === 0
      ? placeholder
      : selectedCount === 1
      ? singleItemText
      : typeof multipleItemsText === "function"
      ? multipleItemsText(selectedCount)
      : multipleItemsText;

  return (
    <div className={cn("relative", className)}>
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger asChild>
          <button
            id={triggerId}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-haspopup="listbox"
            aria-expanded={open}
            className={cn(
              "flex items-center justify-between gap-2 border border-black rounded-md px-3 py-2 min-w-[200px] text-left",
              "hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              triggerClassName
            )}
          >
            <span>{displayText}</span>
            <ChevronDownIcon
              className={cn(
                "h-4 w-4 transition-transform",
                open && "transform rotate-180"
              )}
              aria-hidden="true"
            />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className={cn(
              "bg-white border border-black rounded-md shadow-lg p-2 min-w-[250px] z-50",
              "transition-all duration-200"
            )}
            sideOffset={5}
            align="start"
            role="listbox"
            aria-label={`${ariaLabel} options`}
          >
            <div className="space-y-1 max-h-[300px] overflow-y-auto">
              {options.map((option) => {
                const isChecked = internalSelectedIds.includes(option.id);
                const optionId = `option-${option.id}`;
                return (
                  <div
                    key={option.id}
                    className="flex items-center gap-2 p-2 rounded hover:bg-gray-50"
                  >
                    <Checkbox.Root
                      id={optionId}
                      checked={isChecked}
                      onCheckedChange={() => handleToggle(option.id)}
                      className={cn(
                        "flex h-5 w-5 items-center justify-center border border-black rounded",
                        "focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-1",
                        isChecked && "bg-black"
                      )}
                      aria-label={`Select ${option.label}`}
                    >
                      <Checkbox.Indicator className="text-white">
                        <CheckIcon className="h-3 w-3" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <label
                      htmlFor={optionId}
                      className="flex-1 cursor-pointer text-sm"
                    >
                      {option.label}
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-gray-200">
              <Button
                onClick={handleSave}
                className="w-full"
                aria-label={`${saveButtonText} selections`}
              >
                {saveButtonText}
              </Button>
            </div>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
