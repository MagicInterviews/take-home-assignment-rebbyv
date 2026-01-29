CREATE TABLE grade_levels (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    code text NOT NULL UNIQUE, -- 'pre-K', 'K', '1', '2', ..., '12'
    display_name text NOT NULL, -- 'Pre-Kindergarten', 'Kindergarten', '1st Grade', etc.
    sort_order integer NOT NULL UNIQUE, -- For ordering in lists
    created_at timestamp DEFAULT now(),
    updated_at timestamp DEFAULT now()
);

INSERT INTO grade_levels (code, display_name, sort_order) VALUES
('pre-K', 'Pre-Kindergarten', 0),
('K', 'Kindergarten', 1),
('1', '1st Grade', 2),
('2', '2nd Grade', 3),
('3', '3rd Grade', 4),
('4', '4th Grade', 5),
('5', '5th Grade', 6),
('6', '6th Grade', 7),
('7', '7th Grade', 8),
('8', '8th Grade', 9),
('9', '9th Grade', 10),
('10', '10th Grade', 11),
('11', '11th Grade', 12),
('12', '12th Grade', 13);

CREATE TABLE teacher_grade_levels (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id uuid NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    grade_level_id uuid NOT NULL REFERENCES grade_levels(id) ON DELETE CASCADE,
    created_at timestamp DEFAULT now(),
    updated_at timestamp DEFAULT now(),
    UNIQUE (teacher_id, grade_level_id)
);

CREATE TABLE tool_grade_levels (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id uuid NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
    grade_level_id uuid NOT NULL REFERENCES grade_levels(id) ON DELETE CASCADE,
    created_at timestamp DEFAULT now(),
    updated_at timestamp DEFAULT now(),
    UNIQUE (tool_id, grade_level_id)
);

CREATE INDEX idx_teacher_grade_levels_teacher_id ON teacher_grade_levels(teacher_id);
CREATE INDEX idx_teacher_grade_levels_grade_level_id ON teacher_grade_levels(grade_level_id);
CREATE INDEX idx_tool_grade_levels_tool_id ON tool_grade_levels(tool_id);
CREATE INDEX idx_tool_grade_levels_grade_level_id ON tool_grade_levels(grade_level_id);
