"use client";

import { Card, cn, SearchTextField } from "@magic-dash/ui";
import { useEffect, useMemo, useState } from "react";
import { GradeLevelSelector } from "@/app/components/GradeLevelSelector";
import type { GradeLevel } from "@/lib/gradeLevels";

type Teacher = {
  id: string;
  name: string;
  active: boolean;
  organization_id: string;
  grade_level_ids: string[];
};

type TeacherListProps = {
  teachers: Array<Teacher>;
  organizationName: string;
};

export function TeacherList({ teachers, organizationName }: TeacherListProps) {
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
    loadGradeLevels();
  }, []);

  const visibleTeachers = useMemo(() => {
    if (!normalizedQuery) return teachers;

    return teachers.filter((teacher) => {
      const haystack = `${teacher.name}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, teachers]);

  const handleSaveGradeLevels = async (teacherId: string, gradeLevelIds: string[]) => {
    try {
      const response = await fetch("/api/gradeLevels", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target: "teacher",
          targetId: teacherId,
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
            Organization
          </p>
          <h1 className="text-2xl font-semibold">{organizationName}</h1>
          <p className="text-sm text-gray-600">
            {teachers.length} teachers
          </p>
        </div>
        <SearchTextField
          name="teacher-search"
          onSubmit={(event) => event.preventDefault()}
          controlProps={{
            value: query,
            onChange: (event) => setQuery(event.currentTarget.value),
            placeholder: "Search teachers",
          }}
        />
      </div>
      <div className="mt-6 grid gap-4">
        {visibleTeachers.length === 0 ? (
          <p className="text-sm text-gray-600">
            No teachers match this search.
          </p>
        ) : (
          visibleTeachers.map((teacher) => (
            <Card
              key={teacher.id}
              className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <Card.Title>{teacher.name}</Card.Title>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold border",
                    teacher.active
                      ? "border-emerald-300 bg-emerald-100 text-emerald-700"
                      : "border-amber-300 bg-amber-100 text-amber-700"
                  )}
                >
                  {teacher.active ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-64">
                  {loadingGradeLevels ? null : (
                    <GradeLevelSelector
                      gradeLevels={gradeLevels}
                      selectedGradeLevelIds={teacher.grade_level_ids}
                      onSave={async (selectedIds: string[]) => {
                        handleSaveGradeLevels(teacher.id, selectedIds);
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
