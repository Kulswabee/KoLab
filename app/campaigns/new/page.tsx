"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FileText, Lock, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { useStore, type NewCampaignInput } from "@/lib/store";
import {
  CAMPAIGN_TYPES,
  CATEGORIES,
  PACKAGES,
  PLATFORMS,
  REGIONS,
  SEGMENTS,
  SKIN_TYPES,
  TIERS,
} from "@/lib/catalog";
import { fromDateInput, toDateInput } from "@/lib/time";
import type {
  Attachment,
  Category,
  Platform,
  Region,
  Segment,
  SkinType,
  Tier,
} from "@/lib/types";

function fileSize(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1000) return `${Math.round(bytes / 1000)} KB`;
  return `${bytes} B`;
}

const STEPS = ["Product", "Audience", "Clan", "Dates and brief"];

export default function CreateCampaignPage() {
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const createCampaign = useStore((s) => s.createCampaign);
  const fileInput = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [form, setForm] = useState<NewCampaignInput>(() => ({
    product: "",
    objective: "",
    type: "Awareness",
    category: "Skincare",
    audience: {
      segments: ["Students"],
      categories: ["Skincare"],
      skin: "Any",
      regions: ["Bangkok"],
      ageMin: 18,
      ageMax: 30,
    },
    budgetMin: 40000,
    budgetMax: 60000,
    start: db.now + 14 * 24,
    end: db.now + 44 * 24,
    deadlines: {
      direction: db.now + 5 * 24,
      storyboard: db.now + 12 * 24,
      content: db.now + 20 * 24,
      posts: db.now + 24 * 24,
    },
    tier: "Micro",
    packageId: "starter",
    deliverables: "",
    platforms: ["TikTok", "Instagram"],
    fullBrief: "",
    attachments: [],
  }));

  const set = <K extends keyof NewCampaignInput>(key: K, value: NewCampaignInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const setAudience = <K extends keyof NewCampaignInput["audience"]>(
    key: K,
    value: NewCampaignInput["audience"][K],
  ) => setForm((f) => ({ ...f, audience: { ...f.audience, [key]: value } }));
  const toggleIn = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  if (me.role !== "company") {
    return (
      <Page narrow="md">
        <PageHeading kicker="Create campaign" title="Brands" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to a company account to create a campaign.</p>
        </Card>
      </Page>
    );
  }

  if (!me.verified) {
    return (
      <Page narrow="md">
        <PageHeading kicker="Create campaign" title="Verification" emphasis="needed" />
        <Card>
          <p className="text-[15px]">KoLab must verify your brand before you can post.</p>
          <div>
            <Button onClick={() => router.push("/verify")}>Get verified</Button>
          </div>
        </Card>
      </Page>
    );
  }

  const next = () => {
    if (step === 1 && (!form.product.trim() || !form.objective.trim())) {
      setError("Add a product name and an objective.");
      return;
    }
    if (step === 2 && form.audience.segments.length === 0) {
      setError("Pick at least one audience segment.");
      return;
    }
    if (step === 3 && form.platforms.length === 0) {
      setError("Pick at least one platform.");
      return;
    }
    if (step === 3 && form.budgetMin > form.budgetMax) {
      setError("The budget range is the wrong way round.");
      return;
    }
    if (step === 4) {
      if (!form.deliverables.trim()) {
        setError("List the deliverables.");
        return;
      }
      if (form.end <= form.start) {
        setError("The end date must be after the start date.");
        return;
      }
      const id = createCampaign(form);
      router.push(`/campaigns/${id}`);
      return;
    }
    setError("");
    setStep(step + 1);
  };

  return (
    <Page narrow="md">
      <PageHeading
        kicker={`Create campaign · step ${step} of 4 · ${STEPS[step - 1]}`}
        title="A new"
        emphasis="campaign"
      />

      <Card>
        {step === 1 ? (
          <div className="flex flex-col gap-4">
            <Field label="Product name">
              <Input
                value={form.product}
                onChange={(e) => set("product", e.target.value)}
                placeholder="Dewy Glow Serum"
              />
            </Field>
            <Field label="Objective">
              <Textarea
                value={form.objective}
                onChange={(e) => set("objective", e.target.value)}
                placeholder="What should this campaign achieve?"
              />
            </Field>
            <Field label="Product category">
              <Select
                value={form.category}
                onChange={(e) => set("category", e.target.value as Category)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Field>
            <div className="flex flex-col gap-2">
              <SectionLabel>Campaign type</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-3">
                {CAMPAIGN_TYPES.map((t) => (
                  <button
                    key={t.type}
                    onClick={() => set("type", t.type)}
                    aria-pressed={form.type === t.type}
                    className={`flex flex-col items-start gap-1 rounded-[14px] border p-3.5 text-left transition-colors duration-200 ${
                      form.type === t.type
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface hover:bg-surface-2"
                    }`}
                  >
                    <strong>{t.type}</strong>
                    <span className="text-[13px] text-text-muted">{t.blurb}</span>
                  </button>
                ))}
              </div>
            </div>
            <Panel className="flex-row items-center gap-3">
              <Lock className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span className="text-[13px] text-text-muted">
                Product image and brand logo use generated placeholders in this prototype.
              </span>
            </Panel>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <SectionLabel>Audience segments</SectionLabel>
              <ToggleGroup>
                {SEGMENTS.map((s) => (
                  <Toggle
                    key={s}
                    pressed={form.audience.segments.includes(s)}
                    onClick={() => setAudience("segments", toggleIn(form.audience.segments, s as Segment))}
                  >
                    {s}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
            <div className="flex flex-col gap-2">
              <SectionLabel>Interests</SectionLabel>
              <ToggleGroup>
                {CATEGORIES.map((c) => (
                  <Toggle
                    key={c}
                    pressed={form.audience.categories.includes(c)}
                    onClick={() => setAudience("categories", toggleIn(form.audience.categories, c as Category))}
                  >
                    {c}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Youngest age">
                <Input
                  type="number"
                  min={13}
                  max={80}
                  value={form.audience.ageMin}
                  onChange={(e) => setAudience("ageMin", Number(e.target.value))}
                />
              </Field>
              <Field label="Oldest age">
                <Input
                  type="number"
                  min={13}
                  max={80}
                  value={form.audience.ageMax}
                  onChange={(e) => setAudience("ageMax", Number(e.target.value))}
                />
              </Field>
              <Field label="Skin type">
                <Select
                  value={form.audience.skin}
                  onChange={(e) => setAudience("skin", e.target.value as SkinType)}
                >
                  {SKIN_TYPES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <SectionLabel>Where they are</SectionLabel>
              <ToggleGroup>
                {REGIONS.map((r) => (
                  <Toggle
                    key={r}
                    pressed={form.audience.regions.includes(r)}
                    onClick={() => setAudience("regions", toggleIn(form.audience.regions, r as Region))}
                  >
                    {r}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <SectionLabel>Creator tier</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-3">
                {TIERS.map((t) => (
                  <button
                    key={t.tier}
                    onClick={() => set("tier", t.tier as Tier)}
                    aria-pressed={form.tier === t.tier}
                    className={`flex flex-col items-start gap-1 rounded-[14px] border p-3.5 text-left transition-colors duration-200 ${
                      form.tier === t.tier
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface hover:bg-surface-2"
                    }`}
                  >
                    <strong>{t.tier}</strong>
                    <span className="text-[13px] text-text-muted">{t.range}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <SectionLabel>Platforms</SectionLabel>
              <ToggleGroup>
                {PLATFORMS.map((p) => (
                  <Toggle
                    key={p}
                    pressed={form.platforms.includes(p as Platform)}
                    onClick={() =>
                      set(
                        "platforms",
                        form.platforms.includes(p as Platform)
                          ? form.platforms.filter((v) => v !== p)
                          : [...form.platforms, p as Platform],
                      )
                    }
                  >
                    {p}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
            <div className="flex flex-col gap-2">
              <SectionLabel>Package</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-3">
                {PACKAGES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => set("packageId", p.id)}
                    aria-pressed={form.packageId === p.id}
                    className={`flex flex-col items-start gap-1 rounded-[14px] border p-3.5 text-left transition-colors duration-200 ${
                      form.packageId === p.id
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface hover:bg-surface-2"
                    }`}
                  >
                    <strong>
                      {p.name} · {p.creators} creators
                    </strong>
                    <span className="text-[13px] text-text-muted">{p.blurb}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Budget from (THB)">
                <Input
                  type="number"
                  min={0}
                  value={form.budgetMin}
                  onChange={(e) => set("budgetMin", Number(e.target.value))}
                />
              </Field>
              <Field label="Budget to (THB)">
                <Input
                  type="number"
                  min={0}
                  value={form.budgetMax}
                  onChange={(e) => set("budgetMax", Number(e.target.value))}
                />
              </Field>
            </div>
            <p className="text-[13px] text-text-muted">
              Creators see the range, the tier and the package on the summary card. The Clan Leader
              sets each slot fee inside the budget.
            </p>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Campaign starts">
                <Input
                  type="date"
                  value={toDateInput(form.start)}
                  onChange={(e) => set("start", fromDateInput(e.target.value))}
                />
              </Field>
              <Field label="Campaign ends">
                <Input
                  type="date"
                  value={toDateInput(form.end)}
                  onChange={(e) => set("end", fromDateInput(e.target.value))}
                />
              </Field>
            </div>

            <div className="flex flex-col gap-2">
              <SectionLabel>Deadlines on the tracker</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Direction due">
                  <Input
                    type="date"
                    value={toDateInput(form.deadlines.direction)}
                    onChange={(e) =>
                      set("deadlines", { ...form.deadlines, direction: fromDateInput(e.target.value) })
                    }
                  />
                </Field>
                <Field label="Storyboards due">
                  <Input
                    type="date"
                    value={toDateInput(form.deadlines.storyboard)}
                    onChange={(e) =>
                      set("deadlines", { ...form.deadlines, storyboard: fromDateInput(e.target.value) })
                    }
                  />
                </Field>
                <Field label="Content due">
                  <Input
                    type="date"
                    value={toDateInput(form.deadlines.content)}
                    onChange={(e) =>
                      set("deadlines", { ...form.deadlines, content: fromDateInput(e.target.value) })
                    }
                  />
                </Field>
                <Field label="Posts live by">
                  <Input
                    type="date"
                    value={toDateInput(form.deadlines.posts)}
                    onChange={(e) =>
                      set("deadlines", { ...form.deadlines, posts: fromDateInput(e.target.value) })
                    }
                  />
                </Field>
              </div>
            </div>

            <Field label="Deliverables">
              <Textarea
                value={form.deliverables}
                onChange={(e) => set("deliverables", e.target.value)}
                placeholder="1 hero video per creator, 2 supporting clips"
              />
            </Field>

            <Field
              label="Full brief (private)"
              hint="Only the matched Clan Leader sees this, after accepting confidentiality."
            >
              <Textarea
                value={form.fullBrief}
                onChange={(e) => set("fullBrief", e.target.value)}
                placeholder="Claims you must or must not make, launch timing, sample shipping…"
              />
            </Field>

            <div className="flex flex-col gap-2">
              <SectionLabel>Attachments (private)</SectionLabel>
              <input
                ref={fileInput}
                type="file"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const added: Attachment[] = Array.from(e.target.files ?? []).map((f) => ({
                    name: f.name,
                    size: fileSize(f.size),
                  }));
                  set("attachments", [...form.attachments, ...added]);
                  e.target.value = "";
                }}
              />
              <div>
                <Button variant="ghost" onClick={() => fileInput.current?.click()}>
                  <Paperclip aria-hidden="true" />
                  Add files
                </Button>
              </div>
              {form.attachments.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {form.attachments.map((a, i) => (
                    <li key={`${a.name}-${i}`}>
                      <Panel className="flex-row items-center gap-3">
                        <FileText className="size-4 text-text-muted" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-[15px]">{a.name}</span>
                        <span className="text-[13px] text-text-muted">{a.size}</span>
                        <button
                          onClick={() =>
                            set(
                              "attachments",
                              form.attachments.filter((_, j) => j !== i),
                            )
                          }
                          aria-label={`Remove ${a.name}`}
                          className="rounded-full p-1 text-text-muted hover:text-danger"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      </Panel>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="text-[13px] text-text-muted">
                Prototype: file names are listed, nothing is uploaded.
              </p>
            </div>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-[15px] text-danger">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => (step === 1 ? router.push("/home") : setStep(step - 1))}
          >
            {step === 1 ? "Cancel" : "Back"}
          </Button>
          <span className="flex-1" />
          <Button onClick={next}>{step === 4 ? "Send to KoLab" : "Next"}</Button>
        </div>
      </Card>
    </Page>
  );
}
