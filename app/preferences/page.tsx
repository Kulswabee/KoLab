"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { CATEGORIES, PLATFORMS, SEGMENTS, STYLES } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { toDateInput, fromDateInput } from "@/lib/time";
import type { Category, Platform, Segment, Style } from "@/lib/types";

/** What a creator wants. KoLab ranks their requests against it. */
export default function PreferencesPage() {
  const router = useRouter();
  const me = useMe();
  const savePreferences = useStore((s) => s.savePreferences);
  const now = useStore((s) => s.db.now);

  const [prefs, setPrefs] = useState(
    () =>
      me.creator?.prefs ?? {
        categories: [],
        segments: [],
        platforms: [],
        styles: [],
        minFee: 5000,
        availableFrom: now,
        set: false,
      },
  );
  const [saved, setSaved] = useState(false);

  if (me.role !== "creator") {
    return (
      <Page narrow="md">
        <PageHeading kicker="Preferences" title="Creators" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to a creator account to set preferences.</p>
        </Card>
      </Page>
    );
  }

  const toggle = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  return (
    <Page narrow="md">
      <PageHeading kicker="Preferences" title="What you want to" emphasis="work on" />

      <Card>
        <p className="text-[15px] text-text-muted">
          KoLab uses these to rank clans for you on Find Clan, and to compare your requests against
          a slot. Your profile numbers count too.
        </p>

        <div className="flex flex-col gap-2">
          <SectionLabel>Categories</SectionLabel>
          <ToggleGroup>
            {CATEGORIES.map((c) => (
              <Toggle
                key={c}
                pressed={prefs.categories.includes(c as Category)}
                onClick={() =>
                  setPrefs({ ...prefs, categories: toggle(prefs.categories, c as Category) })
                }
              >
                {c}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Audience segments you reach</SectionLabel>
          <ToggleGroup>
            {SEGMENTS.map((s) => (
              <Toggle
                key={s}
                pressed={prefs.segments.includes(s as Segment)}
                onClick={() => setPrefs({ ...prefs, segments: toggle(prefs.segments, s as Segment) })}
              >
                {s}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Platforms</SectionLabel>
          <ToggleGroup>
            {PLATFORMS.map((p) => (
              <Toggle
                key={p}
                pressed={prefs.platforms.includes(p as Platform)}
                onClick={() =>
                  setPrefs({ ...prefs, platforms: toggle(prefs.platforms, p as Platform) })
                }
              >
                {p}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel>Content styles</SectionLabel>
          <ToggleGroup>
            {STYLES.map((s) => (
              <Toggle
                key={s}
                pressed={prefs.styles.includes(s as Style)}
                onClick={() => setPrefs({ ...prefs, styles: toggle(prefs.styles, s as Style) })}
              >
                {s}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Minimum fee per campaign (THB)">
            <Input
              type="number"
              min={0}
              value={prefs.minFee}
              onChange={(e) => setPrefs({ ...prefs, minFee: Number(e.target.value) })}
            />
          </Field>
          <Field label="Available from">
            <Input
              type="date"
              value={toDateInput(prefs.availableFrom)}
              onChange={(e) => setPrefs({ ...prefs, availableFrom: fromDateInput(e.target.value) })}
            />
          </Field>
        </div>

        {saved ? <p className="text-[15px] text-success">Preferences saved.</p> : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => {
              savePreferences({ ...prefs, set: true });
              setSaved(true);
            }}
          >
            Save preferences
          </Button>
          <Button variant="ghost" onClick={() => router.push("/find-clans")}>
            Find a clan
          </Button>
        </div>
      </Card>
    </Page>
  );
}
