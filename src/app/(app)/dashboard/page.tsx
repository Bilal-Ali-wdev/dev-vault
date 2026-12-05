import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/icons";
import { EmptyState } from "@/components/page-header";
import { StartSessionButton } from "@/components/session-modals";
import { Dot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { PRIORITY_PILL } from "@/lib/catalog";
import { byPriorityThenDue, plain, progressOf } from "@/lib/data";
import { cn, daysAgo, daysSince, dueLabel, duration, greeting, plural, relativeDay, shortDate, timeOfDay } from "@/lib/format";
import { recentCommits } from "@/lib/github";
import { Project, Task, WorkSession, type IProject, type ITask, type IWorkSession } from "@/lib/models";
import { ProjectsTable, type ProjectRow } from "./projects-table";
import { ResumeSuggestion } from "./resume-suggestion";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user } = await requireUser();
  const [projects, tasks, sessions] = await Promise.all([
    Project.find({ userId: user._id }).sort({ lastWorkedAt: -1, updatedAt: -1 }).lean<IProject[]>(),
    Task.find({ userId: user._id }).lean<ITask[]>(),
    WorkSession.find({ userId: user._id }).sort({ startedAt: -1 }).limit(30).lean<IWorkSession[]>(),
  ]);
  const byProject = new Map(projects.map((p) => [String(p._id), p]));
  const tasksOf = (id: string) => tasks.filter((t) => String(t.projectId) === id);
  const open = tasks.filter((t) => t.status !== "completed");
  const active = projects.filter((p) => p.status === "Active");
  const paused = projects.filter((p) => p.status === "Paused" || p.status === "On Hold");
  const completed = projects.filter((p) => p.status === "Completed");
  const monthAgo = daysAgo(30);
  const weekAgo = daysAgo(7);
  const running = sessions.find((s) => !s.endedAt);

  const rows: ProjectRow[] = projects.map((p) => {
    const ts = tasksOf(String(p._id));
    const next = ts.filter((t) => t.status !== "completed").sort(byPriorityThenDue)[0];
    return {
      id: String(p._id),
      name: p.name,
      desc: p.description,
      color: p.color,
      status: p.status,
      stack: p.stack.slice(0, 3).join(" · ") || "—",
      pct: progressOf(ts),
      next: next?.title ?? "—",
      last: relativeDay(p.lastWorkedAt ?? p.updatedAt),
      lastTs: new Date(p.lastWorkedAt ?? p.updatedAt).getTime(),
      gh: !!p.repoUrl,
    };
  });

  // Resume my work: most recently worked project.
  const focus = projects[0];
  const focusId = focus ? String(focus._id) : "";
  const lastSession = sessions.find((s) => String(s.projectId) === focusId && s.endedAt);
  const lastDone = tasksOf(focusId)
    .filter((t) => t.completedAt)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())[0];

  const pending = open.sort(byPriorityThenDue).slice(0, 5);
  const repoUrls = projects.filter((p) => p.repoUrl).slice(0, 3).map((p) => p.repoUrl);
  const recent = sessions.filter((s) => s.endedAt).slice(0, 4);
  const oldestPaused = paused.reduce((m, p) => Math.max(m, daysSince(p.lastWorkedAt ?? p.updatedAt)), 0);

  const stats: { label: string; value: number; note: string; icon: IconName; hero?: boolean }[] = [
    { label: "Active", value: active.length, note: `${active.filter((p) => p.lastWorkedAt && new Date(p.lastWorkedAt).getTime() > weekAgo).length} worked on this week`, icon: "play", hero: true },
    { label: "Total projects", value: projects.length, note: `${projects.filter((p) => new Date(p.createdAt).getTime() > monthAgo).length} added this month`, icon: "folder" },
    { label: "Paused", value: paused.length, note: paused.length ? `Oldest paused ${oldestPaused} days` : "Nothing on hold", icon: "clock" },
    { label: "Completed", value: completed.length, note: completed.length ? `Last shipped ${shortDate(completed[0].updatedAt)}` : "Ship your first one", icon: "flag" },
  ];
  const first = user.name.split(" ")[0];

  return (
    <>
      <main className="mx-auto flex w-full max-w-[1240px] flex-col gap-3.5 px-6 pb-10 max-sm:px-4">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-[20px] bg-coal px-7 py-7 text-white max-sm:px-5 max-sm:py-6">
          <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-lime/25 blur-[90px]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_left,black,transparent_70%)]" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-[640px] min-w-0 flex-col gap-2">
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/8 px-3 py-1 text-xs font-medium text-white/75 ring-1 ring-white/10">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                {running ? `Session running · ${byProject.get(String(running.projectId))?.name ?? "project"}` : "All changes synced"}
              </span>
              <h1 className="m-0 font-display text-[clamp(26px,3.2vw,36px)] leading-tight font-bold tracking-[-0.03em]">
                {greeting()}, <span className="text-lime">{first}</span>
              </h1>
              <p className="m-0 text-[15px] leading-relaxed text-white/65">
                {projects.length ? `You have ${plural(active.length, "active project")} and ${plural(open.length, "open task")}. Here's where you left off.` : "Create a project to start tracking tasks, sessions and secrets."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <StartSessionButton
                projects={projects.map((p) => ({ id: String(p._id), name: p.name }))}
                disabled={!!running || !projects.length}
                className="btn h-10 border border-white/15 bg-white/8 px-4 text-white hover:bg-white/15 hover:text-white"
              />
              {focus ? (
                <Link href={`/projects/${focusId}`} className="btn-primary h-10 px-4">
                  Resume {focus.name}
                  <Icon name="arrowRight" size={15} />
                </Link>
              ) : (
                <Link href="/projects/new" className="btn-primary h-10 px-4">
                  <Icon name="plus" size={15} strokeWidth={2.4} />
                  Create a project
                </Link>
              )}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-4 gap-3.5 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {stats.map((s) => (
            <div key={s.label} className={cn("flex min-w-0 flex-col gap-3 rounded-2xl border px-[18px] py-4", s.hero ? "border-lime bg-lime text-coal" : "border-line bg-white")}>
              <div className="flex items-center justify-between">
                <span className={cn("text-[13px] font-semibold", s.hero ? "text-coal/70" : "text-muted")}>{s.label}</span>
                <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg", s.hero ? "bg-coal text-lime" : "bg-chip text-ink-2")}>
                  <Icon name={s.icon} size={14} />
                </span>
              </div>
              <span className="font-display text-[32px] leading-none font-bold tracking-[-0.03em]">{s.value}</span>
              <span className={cn("text-xs", s.hero ? "text-coal/70" : "text-muted")}>{s.note}</span>
            </div>
          ))}
        </div>

        {!projects.length ? (
          <EmptyState
            icon="folder"
            title="No projects yet"
            action={
              <Link href="/projects/new" className="btn-primary">
                <Icon name="plus" size={15} />
                New project
              </Link>
            }
          >
            Add a project with its stack and third-party services. DevVault will remember tasks, sessions and secrets for it.
          </EmptyState>
        ) : (
          <div className="grid items-start gap-[18px] lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-w-0 flex-col gap-[18px]">
              {/* Resume my work */}
              <section aria-labelledby="resume-h" className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-coal text-lime">
                      <Icon name="sparkle" />
                    </div>
                    <div className="flex flex-col">
                      <h2 id="resume-h" className="m-0 text-[15px] font-semibold">
                        Resume my work
                      </h2>
                      <span className="text-xs text-muted">
                        {focus.name} ·{" "}
                        {lastSession ? `last session ${relativeDay(lastSession.startedAt).toLowerCase()}, ${timeOfDay(lastSession.startedAt)} – ${timeOfDay(lastSession.endedAt!)}` : "no sessions logged yet"}
                      </span>
                    </div>
                  </div>
                  <Link href={`/projects/${focusId}/assistant`} className="btn-secondary h-8 px-3">
                    Ask the assistant
                    <Icon name="arrowRight" size={14} strokeWidth={2.2} />
                  </Link>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
                  <div className="flex flex-col gap-3.5 border-r border-line-soft px-5 py-[18px]">
                    <span className="eyebrow bg-chip text-ink-2">From your records</span>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted">Last completed task</span>
                      <span className="font-medium">{lastDone ? lastDone.title : "Nothing completed yet"}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-muted">Recently worked on</span>
                      {lastSession?.files.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {lastSession.files.slice(0, 4).map((f) => (
                            <code key={f} className="code-chip">
                              {f}
                            </code>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[13px] text-muted">{lastSession?.summary || "Log a session to see files here."}</span>
                      )}
                    </div>
                    {lastSession?.blockers && (
                      <div className="flex items-start gap-2.5 rounded-lg bg-danger-50 px-3 py-2.5">
                        <Icon name="alert" className="mt-px text-danger" />
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-semibold text-danger">Known blocker</span>
                          <span className="text-[13px]">{lastSession.blockers}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <ResumeSuggestion projectId={focusId} />
                </div>
              </section>

              <ProjectsTable rows={plain(rows)} />
            </div>

            <div className="flex min-w-0 flex-col gap-[18px] lg:sticky lg:top-6">
              <section aria-labelledby="tasks-h" className="card flex flex-col gap-3 px-[18px] py-4">
                <CardHead id="tasks-h" icon="checkbox" title="Pending tasks" count={open.length}>
                  <Link href="/tasks" className="text-xs font-semibold text-ink hover:text-brand">
                    View all
                  </Link>
                </CardHead>
                {pending.length === 0 && <p className="m-0 text-[13px] text-muted">No open tasks. Nice.</p>}
                {pending.map((t) => (
                  <Link key={String(t._id)} href={`/projects/${t.projectId}/tasks`} className="-mx-2 flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-ink hover:bg-canvas hover:text-ink">
                    <span className="mt-0.5 h-4 w-4 flex-none rounded-[5px] border-[1.5px] border-[#CBD2DA]" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="leading-snug font-medium">{t.title}</span>
                      <span className="text-xs text-muted">
                        {byProject.get(String(t.projectId))?.name} · {t.dueDate ? `Due ${dueLabel(t.dueDate).toLowerCase()}` : t.key}
                      </span>
                    </div>
                    <span className={`pill ${PRIORITY_PILL[t.priority]}`}>{t.priority}</span>
                  </Link>
                ))}
              </section>

              <section aria-labelledby="gh-h" className="card flex flex-col gap-3 px-[18px] py-4">
                <CardHead id="gh-h" icon="commit" title="GitHub activity">
                  <span className="text-xs text-muted">Read-only</span>
                </CardHead>
                <Suspense fallback={<ListSkeleton />}>
                  <GitHubActivity repoUrls={repoUrls} />
                </Suspense>
              </section>

              <section aria-labelledby="sess-h" className="card flex flex-col gap-3 px-[18px] py-4">
                <CardHead id="sess-h" icon="clock" title="Recent sessions" />
                {recent.length === 0 && <p className="m-0 text-[13px] text-muted">Start a session to log what you work on.</p>}
                {recent.map((s) => {
                  const p = byProject.get(String(s.projectId));
                  return (
                    <Link key={String(s._id)} href={`/projects/${s.projectId}/sessions`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 text-ink hover:bg-canvas hover:text-ink">
                      <Dot color={p?.color ?? "#94A3B8"} />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="font-medium">{p?.name}</span>
                        <span className="truncate text-xs text-muted">{s.summary || "No summary"}</span>
                      </div>
                      <span className="rounded-md bg-chip px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-ink-2">{duration(new Date(s.endedAt!).getTime() - new Date(s.startedAt).getTime())}</span>
                    </Link>
                  );
                })}
              </section>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function CardHead({ id, icon, title, count, children }: { id: string; icon: IconName; title: string; count?: number; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-chip text-ink-2">
        <Icon name={icon} size={14} />
      </span>
      <h2 id={id} className="m-0 flex-1 text-[15px] font-semibold">
        {title}
        {count ? <span className="ml-1.5 rounded-full bg-lime px-1.5 py-px align-[1px] text-[11px] font-bold text-coal">{count}</span> : null}
      </h2>
      {children}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-label="Loading">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-start gap-2.5">
          <span className="h-4 w-4 animate-pulse rounded bg-line-soft" />
          <div className="flex flex-1 flex-col gap-1.5">
            <span className="h-3 w-[85%] animate-pulse rounded bg-line-soft" />
            <span className="h-2.5 w-[50%] animate-pulse rounded bg-line-soft" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Streams in after the rest of the dashboard — the GitHub API shouldn't hold up the page. */
async function GitHubActivity({ repoUrls }: { repoUrls: string[] }) {
  const commits = (await Promise.all(repoUrls.map((u) => recentCommits(u, 4))))
    .flatMap((c) => c ?? [])
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 5);
  if (!commits.length) return <p className="m-0 text-[13px] leading-normal text-muted">Add a GitHub repository URL to a project to see recent commits here.</p>;
  return (
    <>
      {commits.map((c) => (
        <a key={c.sha + c.repo} href={c.url} target="_blank" rel="noreferrer" className="-mx-2 flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-ink hover:bg-canvas hover:text-ink">
          <Icon name="commit" className="mt-0.5 text-muted" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="leading-snug">{c.msg}</span>
            <span className="text-xs text-muted">
              <span className="font-mono">{c.sha}</span> · {c.repo} · {relativeDay(c.at) === "Today" ? timeOfDay(c.at) : shortDate(c.at)}
            </span>
          </div>
        </a>
      ))}
    </>
  );
}
