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

  const { data: gradeLevels, error: gradeLevelsError } = await supabase
    .from("grade_levels")
    .select("id, code, display_name")
    .order("sort_order");

  if (gradeLevelsError) {
    return NextResponse.json({ error: gradeLevelsError.message }, { status: 500 });
  }

  return NextResponse.json({
    gradeLevels: gradeLevels ?? [],
  });
}

export async function PUT(request: Request) {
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

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    return NextResponse.json({ error: adminError.message }, { status: 500 });
  }

  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));

  const target: unknown = body.target;
  const targetId: unknown = body.targetId ?? body.teacherId ?? body.toolId;
  const gradeLevelIds: unknown = body.grade_level_ids ?? body.gradeLevelIds;

  if (target !== "teacher" && target !== "tool") {
    return NextResponse.json(
      { error: 'target must be "teacher" or "tool"' },
      { status: 400 },
    );
  }

  if (typeof targetId !== "string" || !targetId) {
    return NextResponse.json({ error: "targetId is required" }, { status: 400 });
  }

  if (!Array.isArray(gradeLevelIds)) {
    return NextResponse.json(
      { error: "grade_level_ids must be an array" },
      { status: 400 },
    );
  }

  const ids = (gradeLevelIds as unknown[]).filter(
    (id): id is string => typeof id === "string" && id.length > 0,
  );

  if (target === "teacher") {
    const { data: teacher, error: teacherError } = await supabase
      .from("teachers")
      .select("id")
      .eq("id", targetId)
      .maybeSingle();

    if (teacherError) {
      return NextResponse.json({ error: teacherError.message }, { status: 500 });
    }
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const { error: deleteError } = await supabase
      .from("teacher_grade_levels")
      .delete()
      .eq("teacher_id", targetId);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    if (ids.length > 0) {
      const rows = ids.map((grade_level_id) => ({
        teacher_id: targetId,
        grade_level_id,
      }));
      const { error: insertError } = await supabase
        .from("teacher_grade_levels")
        .insert(rows);
      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ message: "Teacher grade levels updated successfully" });
  }

  const { data: tool, error: toolError } = await supabase
    .from("tools")
    .select("id")
    .eq("id", targetId)
    .maybeSingle();

  if (toolError) {
    return NextResponse.json({ error: toolError.message }, { status: 500 });
  }
  if (!tool) {
    return NextResponse.json({ error: "Tool not found" }, { status: 404 });
  }

  const { error: deleteError } = await supabase
    .from("tool_grade_levels")
    .delete()
    .eq("tool_id", targetId);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  if (ids.length > 0) {
    const rows = ids.map((grade_level_id) => ({
      tool_id: targetId,
      grade_level_id,
    }));
    const { error: insertError } = await supabase.from("tool_grade_levels").insert(rows);
    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ message: "Tool grade levels updated successfully" });
}