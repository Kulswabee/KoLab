"use client";

import { useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useStore } from "@/lib/store";
import type { Campaign, Scene } from "@/lib/types";

const BLANK: Scene = { n: 1, sketch: "", shot: "", text: "", seconds: 3 };

/** Three to eight scene cards, built from the leader's direction. */
export function StoryboardEditor({
  campaign,
  initial,
  onDone,
}: {
  campaign: Campaign;
  initial: {
    scenes: Scene[];
    hook: string;
    cta: string;
    hashtags: string;
    disclosure: string;
  } | null;
  onDone: () => void;
}) {
  const saveStoryboard = useStore((s) => s.saveStoryboard);
  const [scenes, setScenes] = useState<Scene[]>(
    initial?.scenes.length ? initial.scenes : [ { ...BLANK, n: 1 }, { ...BLANK, n: 2 }, { ...BLANK, n: 3 } ],
  );
  const [hook, setHook] = useState(initial?.hook ?? "");
  const [cta, setCta] = useState(initial?.cta ?? "");
  const [hashtags, setHashtags] = useState(initial?.hashtags ?? "");
  const [disclosure, setDisclosure] = useState(initial?.disclosure ?? "#ad");
  const [error, setError] = useState("");

  const setScene = (index: number, key: keyof Scene, value: string | number) =>
    setScenes((list) =>
      list.map((s, i) => (i === index ? { ...s, [key]: value } : s)),
    );

  const renumber = (list: Scene[]) => list.map((s, i) => ({ ...s, n: i + 1 }));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {scenes.map((scene, i) => (
          <Panel key={i} className="gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-bg">
                {scene.n}
              </span>
              <SectionLabel className="min-w-0 flex-1">Scene {scene.n}</SectionLabel>
              {scenes.length > 3 ? (
                <button
                  onClick={() => setScenes((list) => renumber(list.filter((_, j) => j !== i)))}
                  aria-label={`Remove scene ${scene.n}`}
                  className="rounded-full p-1 text-text-muted hover:text-danger"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_100px]">
              <Field label="Shot">
                <Input
                  value={scene.shot}
                  onChange={(e) => setScene(i, "shot", e.target.value)}
                  placeholder="Close-up, morning light"
                />
              </Field>
              <Field label="On-screen text or voice-over">
                <Input
                  value={scene.text}
                  onChange={(e) => setScene(i, "text", e.target.value)}
                  placeholder="“Day 1 of the test”"
                />
              </Field>
              <Field label="Seconds">
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={scene.seconds}
                  onChange={(e) => setScene(i, "seconds", Number(e.target.value))}
                />
              </Field>
            </div>
            <Field label="Image or sketch" hint="Prototype: describe the frame instead of uploading.">
              <div className="flex items-center gap-2">
                <ImagePlus className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
                <Input
                  value={scene.sketch}
                  onChange={(e) => setScene(i, "sketch", e.target.value)}
                  placeholder="Hand reaching for the jar"
                />
              </div>
            </Field>
          </Panel>
        ))}
      </div>

      {scenes.length < 8 ? (
        <div>
          <Button
            variant="ghost"
            onClick={() => setScenes((list) => renumber([...list, { ...BLANK, n: list.length + 1 }]))}
          >
            <Plus aria-hidden="true" />
            Add scene
          </Button>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Hook (first 3 seconds)">
          <Textarea value={hook} onChange={(e) => setHook(e.target.value)} className="min-h-16" />
        </Field>
        <Field label="Call to action">
          <Textarea value={cta} onChange={(e) => setCta(e.target.value)} className="min-h-16" />
        </Field>
        <Field label="Hashtags">
          <Input value={hashtags} onChange={(e) => setHashtags(e.target.value)} />
        </Field>
        <Field label="Ad disclosure" hint="Required on every post.">
          <Input value={disclosure} onChange={(e) => setDisclosure(e.target.value)} />
        </Field>
      </div>

      {error ? (
        <p role="alert" className="text-[15px] text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <span className="flex-1" />
        <Button
          onClick={() => {
            const failure = saveStoryboard(
              campaign.id,
              scenes.map((s, i) => ({ ...s, n: i + 1 })),
              hook,
              cta,
              hashtags,
              disclosure,
            );
            if (failure) {
              setError(failure);
              return;
            }
            setError("");
            onDone();
          }}
        >
          Submit to the Clan Leader
        </Button>
      </div>
    </div>
  );
}
