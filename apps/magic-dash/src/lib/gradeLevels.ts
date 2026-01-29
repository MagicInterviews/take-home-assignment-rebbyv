import { request } from "./request";

export type GradeLevel = {
  id: string;
  code: string;
  display_name: string;
};

export type GradeLevelsData = {
  gradeLevels: GradeLevel[];
};

const defaultGradeLevelsData: GradeLevelsData = {
  gradeLevels: [],
};

export async function fetchGradeLevels() {
  const response = await request("api/gradeLevels");
  const data: GradeLevelsData = response.ok ? await response.json() : defaultGradeLevelsData;
  return { response, data };
}

