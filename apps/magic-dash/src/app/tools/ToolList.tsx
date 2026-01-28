"use client";

import type { ToolsData } from "@/lib/tools";
import { Card, SearchTextField } from "@magic-dash/ui";
import { useMemo, useState } from "react";

export function ToolList({
  tools,
  teacherId,
  teacherName,
  organizationName,
  teacherActive,
}: ToolsData) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  
  const activeTools = useMemo(() => tools.filter((tool) => !tool.teacher_tools?.some((teacherTool) => teacherTool.disabled && teacherTool.teacher_id === teacherId)), [tools, teacherId]);
  
  const visibleTools = useMemo(() => {
    if (!normalizedQuery) return activeTools;

    return activeTools.filter((tool) => {
      const haystack = `${tool.name} ${tool.description ?? ""}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, activeTools]);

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
            <Card key={tool.id} className="space-y-2">
              <Card.Title>{tool.name}</Card.Title>
              <Card.Subtitle>{tool.description ?? "No description yet."}</Card.Subtitle>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
