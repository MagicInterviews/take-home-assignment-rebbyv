"use client";
import { useEffect } from "react";
import type { ToolsData } from "@/lib/tools";
import { Card, SearchTextField } from "@magic-dash/ui";
import { useMemo, useState } from "react";
import type { GradeLevel } from "@/lib/gradeLevels";
import { GradeLevelSelector } from "../components/GradeLevelSelector";

export function ToolList({
  tools,
  teacherId,
  teacherName,
  organizationName,
  teacherActive,
}: ToolsData) {
  const [query, setQuery] = useState("");
  const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
  const [loadingGradeLevels, setLoadingGradeLevels] = useState(true);
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    async function loadGradeLevels() {
      try {
        // TODO: Implement a more efficient way to load the grade levels
        // setup a useQuery hook to fetch the grade levels with react-query
        const response = await fetch("/api/gradeLevels");
        if (!response.ok) return;
        const data = (await response.json()) as { gradeLevels?: GradeLevel[] };
        setGradeLevels(data.gradeLevels ?? []);
      } catch (error) {
        console.error("Failed to load grade levels:", error);
      } finally {
        setLoadingGradeLevels(false);
      }
    }
    if (!teacherId) {
      loadGradeLevels();
    }
  }, [teacherId]);
  
  const activeTools = useMemo(() => tools.filter((tool) => !tool.teacher_tools?.some((teacherTool) => teacherTool.disabled && teacherTool.teacher_id === teacherId)), [tools, teacherId]);
  
  const visibleTools = useMemo(() => {
    if (!normalizedQuery) return activeTools;

    return activeTools.filter((tool) => {
      const haystack = `${tool.name} ${tool.description ?? ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, activeTools]);

  const handleSaveGradeLevels = async (toolId: string, gradeLevelIds: string[]) => {
    try {
      const response = await fetch("/api/gradeLevels", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target: "tool",
          targetId: toolId,
          grade_level_ids: gradeLevelIds,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error("Failed to save grade levels:", error);
        return;
      }

      window.location.reload(); // TODO: Implement a more efficient way to update the grade levels
      // TODO: Implement a toast notification to inform the user that the grade levels have been saved
    } catch (error) {
      console.error("Error saving grade levels:", error);
      // TODO: Implement a toast notification to inform the user that the grade levels have not been saved
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {organizationName}
          </p>
          <h1 className="text-2xl font-semibold">Tools for {teacherName}</h1>
          <p className="text-sm text-gray-600">
            {activeTools.length} tools assigned
          </p>
        </div>
        <SearchTextField
          name="tool-search"
          onSubmit={(event) => event.preventDefault()}
          controlProps={{
            value: query,
            onChange: (event) => setQuery(event.currentTarget.value),
            placeholder: "Search tools",
          }}
        />
      </div>
      {!teacherActive && (
        <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This teacher account is currently inactive. Access to tools may be limited.
        </div>
      )}
      <div className="mt-6 grid gap-4">
        {visibleTools.length === 0 ? (
          <p className="text-sm text-gray-600">
            {query.length > 0 ? "No tools match this search." : "No tools assigned."}
          </p>
        ) : (
          visibleTools.map((tool) => (
            <Card key={tool.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Card.Title>{tool.name}</Card.Title>
                <Card.Subtitle>{tool.description ?? "No description yet."}</Card.Subtitle>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-64">
                  {teacherId && loadingGradeLevels ? null : (
                    <GradeLevelSelector
                      gradeLevels={gradeLevels}
                      selectedGradeLevelIds={tool.tool_grade_levels}
                      onSave={async (selectedIds: string[]) => {
                        handleSaveGradeLevels(tool.id, selectedIds);
                      }}
                    />
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
