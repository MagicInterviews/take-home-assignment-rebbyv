import { createClient } from "@/utils/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: teacher, error: teacherError } = await supabase
    .from("teachers")
    .select("id, name, active, organization_id, organizations ( name )")
    .eq("user_id", user.id)
    .maybeSingle();

  if (teacherError) {
    return NextResponse.json({ error: teacherError.message }, { status: 500 });
  }

  if (!teacher) {
    const { data: admin } = await supabase
      .from("admins")
      .select("id, name, organization_id, organizations ( id, name )")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!admin) {
      return NextResponse.json({ error: "Teacher access required" }, { status: 403 });
    }
  }

  const { data: tools, error: toolsError } = await supabase
    .from("tools")
    .select(
      "id, name, description, created_at, updated_at, teacher_tools ( disabled, teacher_id ), tool_grade_levels ( grade_level_id )",
    );

  if (toolsError) {
    return NextResponse.json({ error: toolsError.message }, { status: 500 });
  }

  const toolsWithGradeLevels = (tools ?? []).map((tool) => ({
    id: tool.id,
    name: tool.name,
    description: tool.description,
    created_at: tool.created_at,
    updated_at: tool.updated_at,
    teacher_tools: tool.teacher_tools,
    tool_grade_levels:
      (tool.tool_grade_levels as Array<{ grade_level_id: string }> | null)?.map(
        (row) => row.grade_level_id,
      ) ?? [],
  }));

  return NextResponse.json({
    tools: toolsWithGradeLevels,
    teacherName: teacher?.name || 'All Teachers',
    teacherId: teacher?.id,
    organizationName: teacher?.organizations?.name ?? "Your Organization",
    teacherActive: teacher?.active ?? true,
  });
}
