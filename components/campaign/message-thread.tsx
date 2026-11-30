"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Panel, SectionLabel } from "@/components/ui/card";
import { Textarea } from "@/components/ui/field";
import { findCompany, findCreator, useStore } from "@/lib/store";
import { fmtDateTime } from "@/lib/time";
import type { Campaign } from "@/lib/types";

/**
 * Comments hang off one item — the direction, a storyboard, a content piece —
 * so review talk stays next to the thing being reviewed. No chat app needed.
 */
export function MessageThread({
  campaign,
  topic,
  label = "Comments",
  canPost,
}: {
  campaign: Campaign;
  topic: string;
  label?: string;
  canPost: boolean;
}) {
  const db = useStore((s) => s.db);
  const me = useStore((s) => s.session.userId);
  const postMessage = useStore((s) => s.postMessage);
  const [text, setText] = useState("");

  const messages = campaign.thread.filter((m) => m.topic === topic);

  const who = (id: string) => {
    const creator = findCreator(db, id);
    if (creator)
      return { name: creator.name, initials: creator.initials, color: creator.color, square: false };
    const company = findCompany(db, id);
    if (company)
      return { name: company.name, initials: company.initials, color: company.color, square: true };
    const admin = db.admins.find((a) => a.id === id);
    return {
      name: admin?.name ?? "Someone",
      initials: admin?.initials ?? "??",
      color: admin?.color ?? "#91B2DD",
      square: true,
    };
  };

  return (
    <div className="flex flex-col gap-3">
      <SectionLabel>{label}</SectionLabel>
      {messages.length === 0 ? (
        <p className="text-[15px] text-text-muted">
          No comments yet. Questions and answers about this step go here.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {messages.map((message, i) => {
            const sender = who(message.fromId);
            return (
              <li key={`${message.t}-${i}`} className="flex items-start gap-3">
                <Avatar
                  initials={sender.initials}
                  color={sender.color}
                  size="sm"
                  square={sender.square}
                />
                <Panel className="min-w-0 flex-1 gap-1">
                  <span className="flex flex-wrap items-baseline gap-2">
                    <strong className="text-[15px]">
                      {sender.name}
                      {message.fromId === me ? " (you)" : ""}
                    </strong>
                    <span className="text-[13px] text-text-muted">{fmtDateTime(message.t)}</span>
                  </span>
                  <p className="text-[15px]">{message.text}</p>
                </Panel>
              </li>
            );
          })}
        </ul>
      )}

      {canPost ? (
        <div className="flex flex-col gap-2">
          <label className="sr-only" htmlFor={`message-${topic}`}>
            Write a comment
          </label>
          <Textarea
            id={`message-${topic}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask a question or answer the other side…"
            className="min-h-20"
          />
          <div className="flex">
            <span className="flex-1" />
            <Button
              size="sm"
              onClick={() => {
                postMessage(campaign.id, topic, text);
                setText("");
              }}
              disabled={!text.trim()}
            >
              <Send aria-hidden="true" />
              Send
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
