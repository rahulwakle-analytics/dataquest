import { SolvesSync } from "@/components/practice/solves-sync";
import { getViewer } from "@/lib/auth/session";

export default async function PracticeLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  return (
    <>
      <SolvesSync enabled={Boolean(viewer)} />
      {children}
    </>
  );
}
