import { searchAnything, getUserLite } from "@/lib/api";
import { notFound } from "next/navigation";
import PlayerDashboard from "@/components/PlayerDashboard";

export const dynamic = "force-dynamic";

export default async function PlayerPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const decoded = decodeURIComponent(username);

  try {
    const searchResult = await searchAnything(decoded);
    if (!searchResult.hasData || !searchResult.userIds?.length) return notFound();
    const user = await getUserLite(searchResult.userIds[0]);
    return <PlayerDashboard user={user} />;
  } catch {
    return notFound();
  }
}
