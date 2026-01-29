import { isAdmin } from "@/lib/user";
import { AppHeaderClient } from "./AppHeaderClient";

export async function AppHeader() {
  const admin = await isAdmin();
  return <AppHeaderClient isAdmin={admin} />;
}
