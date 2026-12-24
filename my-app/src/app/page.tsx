import { redirect } from "next/navigation";
import { getOptionalDashboardUser } from "@/composition/serverDashboardAuth";
import { getDashboardPathForUser } from "@/domain/value-objects/DashboardRole";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getOptionalDashboardUser();
  if (user) {
    redirect(getDashboardPathForUser(user));
  }

  redirect("/login");
}
