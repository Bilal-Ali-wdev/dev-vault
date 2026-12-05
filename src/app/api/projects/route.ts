import { z } from "zod";
import { apiUser, body, handler, ok } from "@/lib/api";
import { PROJECT_COLORS, SERVICE_CATALOG } from "@/lib/catalog";
import { encrypt } from "@/lib/crypto";
import { serviceForVar } from "@/lib/env-import";
import { projectKey } from "@/lib/format";
import { ENVIRONMENTS, Project, PROJECT_STATUSES, Secret, Service, type IProject } from "@/lib/models";
import { audit } from "@/lib/vault";

const url = z.union([z.literal(""), z.url("Enter a full URL including https://").max(500)]);

const ServiceInput = z.object({
  catalogId: z.string().max(40),
  name: z.string().max(120).optional(),
  accountEmail: z.string().max(200).default(""),
  signInWith: z.string().max(40).default("Google account"),
  plan: z.string().max(80).default(""),
  region: z.string().max(200).default(""),
  dashboardUrl: z.string().max(500).default(""),
  notes: z.string().max(2000).default(""),
});

const ProjectInput = z.object({
  name: z.string().trim().min(1, "Give the project a name").max(120),
  description: z.string().max(2000).default(""),
  type: z.string().max(60).default("Web app / API"),
  status: z.enum(PROJECT_STATUSES).default("Planning"),
  startDate: z.string().optional().nullable(),
  repoUrl: url.default(""),
  liveUrl: url.default(""),
  stack: z.array(z.string().max(40)).max(40).default([]),
  services: z.array(ServiceInput).max(40).default([]),
  createVaultKeys: z.boolean().default(true),
  /** Variables imported from a .env file. Values are encrypted before they touch the database. */
  envVars: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(200).regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "Variable names use letters, numbers and underscores"),
        value: z.string().max(20000),
      })
    )
    .max(500)
    .default([]),
  envEnvironments: z.array(z.enum(ENVIRONMENTS)).min(1).max(3).default(["development"]),
});

export const GET = handler(async () => {
  const a = await apiUser();
  const projects = await Project.find({ userId: a.user._id }).sort({ lastWorkedAt: -1, updatedAt: -1 }).lean<IProject[]>();
  return ok({ projects: projects.map((p) => ({ id: String(p._id), name: p.name, color: p.color, status: p.status, key: p.key })) });
});

export const POST = handler(async (req) => {
  const a = await apiUser();
  const input = await body(req, ProjectInput);
  const count = await Project.countDocuments({ userId: a.user._id });
  const project = await Project.create({
    userId: a.user._id,
    name: input.name,
    key: projectKey(input.name),
    description: input.description,
    type: input.type,
    status: input.status,
    color: PROJECT_COLORS[count % PROJECT_COLORS.length],
    stack: input.stack,
    startDate: input.startDate ? new Date(input.startDate) : null,
    repoUrl: input.repoUrl,
    liveUrl: input.liveUrl,
  });

  // Imported vars, upper-cased and de-duplicated (last one wins, like dotenv).
  const imported = new Map<string, string>();
  for (const v of input.envVars) imported.set(v.key.toUpperCase(), v.value);
  const importedByService = new Map<string, string[]>();
  for (const [key, value] of imported) {
    const id = serviceForVar({ key, value });
    if (id) importedByService.set(id, [...(importedByService.get(id) ?? []), key]);
  }

  const userId = a.user._id;
  const projectId = project._id;
  const secretKeys = new Map<string, string>();
  const keyService = new Map<string, string>();
  const serviceDocs = input.services.map((s) => {
    const cat = SERVICE_CATALOG.find((c) => c.id === s.catalogId);
    const name = cat?.name ?? s.name ?? "Custom service";
    for (const k of cat?.env ?? []) secretKeys.set(k, name);
    for (const k of importedByService.get(s.catalogId) ?? []) keyService.set(k, name);
    return {
      userId,
      projectId,
      catalogId: s.catalogId,
      name,
      category: cat?.cat ?? "Other",
      usedFor: s.notes,
      accountEmail: s.accountEmail,
      signInWith: s.signInWith,
      plan: s.plan,
      region: s.region,
      dashboardUrl: s.dashboardUrl || cat?.url || "",
      envVars: [...new Set([...(cat?.env ?? []), ...(importedByService.get(s.catalogId) ?? [])])],
      notes: s.notes,
    };
  });

  // Imported values, encrypted, in every chosen environment.
  const now = new Date();
  const secretDocs: Record<string, unknown>[] = input.envEnvironments.flatMap((environment) =>
    [...imported].map(([key, value]) => ({
      userId,
      projectId,
      environment,
      key,
      service: keyService.get(key) ?? "",
      valueEnc: value ? encrypt(value) : null,
      version: value ? 1 : 0,
      rotatedAt: value ? now : null,
    }))
  );
  // Empty development placeholders for catalog keys the import didn't already fill there.
  if (input.createVaultKeys) {
    const devFilled = input.envEnvironments.includes("development");
    for (const [key, service] of secretKeys) {
      if (devFilled && imported.has(key)) continue;
      secretDocs.push({ userId, projectId, environment: "development", key, service, valueEnc: null, version: 0 });
    }
  }

  // One round-trip per collection, all in parallel.
  await Promise.all([
    serviceDocs.length ? Service.insertMany(serviceDocs) : null,
    secretDocs.length ? Secret.insertMany(secretDocs, { ordered: false }) : null,
    imported.size ? audit(userId, projectId, "Created", `${imported.size} variables imported from .env`, input.envEnvironments.join(", ")) : null,
  ]);
  return ok({ id: String(project._id) }, { status: 201 });
});
