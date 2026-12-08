import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PythonWorkspace } from "@/components/practice/python-workspace";
import { getChallenge } from "@/lib/practice/repo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getChallenge("python", slug);
  if (!found) return {};
  const c = found.challenge;
  return { title: `${c.title}: Python challenge (${c.difficulty})`, description: c.task, alternates: { canonical: `/practice/python/${c.slug}` } };
}

export default async function ChallengePage({ params }: Props) {
  const { slug } = await params;
  const found = await getChallenge("python", slug);
  if (!found) notFound();
  const { challenge, next } = found;
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-sm text-muted">
        <Link href="/practice/python" className="hover:text-foreground">
          Python practice
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="text-foreground">{challenge.title}</span>
      </nav>
      <PythonWorkspace key={slug} challenge={challenge} next={next && { slug: next.slug, title: next.title }} />
    </div>
  );
}
