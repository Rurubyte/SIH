"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle, Plus, Sparkles } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useDataStore } from "@/stores/dataStore";
import type { MaintenanceCategory, MaintenancePriority, TicketStatus } from "@/types";

const categories: MaintenanceCategory[] = [
  "plumbing",
  "electrical",
  "hygiene",
  "internet",
  "furniture",
  "security",
];

const priorities: MaintenancePriority[] = ["low", "medium", "high", "critical"];
const statuses: TicketStatus[] = ["Pending", "Assigned", "In Progress", "Resolved"];

function pill(priority: MaintenancePriority) {
  if (priority === "critical") return "border-red-200 bg-error-light text-error-dark";
  if (priority === "high") return "border-amber-200 bg-warning-light text-warning-dark";
  if (priority === "medium") return "border-primary-200 bg-primary-50 text-primary-700";
  return "border-neutral-200 bg-neutral-100 text-neutral-600";
}

export default function MaintenancePage() {
  const tickets = useDataStore((s) => s.maintenanceTickets);
  const addTicket = useDataStore((s) => s.addTicket);
  const updateStatus = useDataStore((s) => s.updateTicketStatus);
  const addComment = useDataStore((s) => s.addTicketComment);
  const addImage = useDataStore((s) => s.addTicketImage);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Water leakage near sink");
  const [category, setCategory] = useState<MaintenanceCategory>("plumbing");
  const [priority, setPriority] = useState<MaintenancePriority>("medium");
  const [description, setDescription] = useState("Leak started today morning, getting worse.");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [commentDraft, setCommentDraft] = useState<Record<string, string>>({});

  const criticalActive = useMemo(
    () => tickets.filter((t) => t.priority === "critical" && t.status !== "Resolved").length,
    [tickets],
  );

  function create() {
    if (!title.trim()) return;
    addTicket({
      title,
      category,
      priority,
      status: "Pending",
      description,
      imageUrls: [],
      comments: [],
    });
    setOpen(false);
  }

  async function onPickImage(ticketId: string, file: File) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("read_failed"));
      reader.readAsDataURL(file);
    });
    addImage(ticketId, dataUrl);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Maintenance</h1>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            Full ticket flow: Pending → Assigned → In Progress → Resolved with animated timelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {criticalActive > 0 && (
            <Badge className="border-red-200 bg-error-light text-error-dark">
              <AlertTriangle className="mr-2 h-3.5 w-3.5" /> {criticalActive} critical
            </Badge>
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className={cn(buttonVariants({ size: "sm" }))}>
              <Plus className="mr-2 h-4 w-4" /> New ticket
            </DialogTrigger>
            <DialogContent className="border-neutral-200 bg-white text-neutral-900 shadow-xl">
              <DialogHeader>
                <DialogTitle>Create maintenance request</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-neutral-700">Title</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Category</Label>
                  <Select value={category} onValueChange={(v) => setCategory(v as MaintenanceCategory)}>
                    <SelectTrigger className="border-neutral-200 bg-neutral-50">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Priority</Label>
                  <Select value={priority} onValueChange={(v) => setPriority(v as MaintenancePriority)}>
                    <SelectTrigger className="border-neutral-200 bg-neutral-50">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      {priorities.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-neutral-700">Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>
              </div>
              <Separator className="my-2 bg-neutral-200" />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button className="" onClick={create}>
                  Create ticket
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {tickets.map((t) => (
          <div key={t.id}>
            <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-semibold">{t.title}</div>
                  <div className="mt-1 text-sm text-neutral-500">
                    {t.category} • {new Date(t.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-xs ${pill(t.priority)}`}>
                    {t.priority}
                  </span>
                  <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">
                    {t.status}
                  </Badge>
                </div>
              </div>

              <div className="mt-3 text-sm text-neutral-600">{t.description}</div>

              {t.priority === "critical" && t.status !== "Resolved" && (
                <div className="mt-4 rounded-md border border-red-200 bg-error-light p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-error-dark">
                    <AlertTriangle className="h-4 w-4" /> Emergency escalation enabled
                  </div>
                  <div className="mt-1 text-sm text-neutral-700">
                    This ticket is flagged as critical for faster response and safety checks.
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-4">
                <div className="text-sm font-semibold">Timeline</div>
                <div className="mt-3 space-y-2">
                  {t.timeline.slice(-4).map((x, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <div className="text-neutral-700">{x.label}</div>
                      <div className="text-neutral-500">{new Date(x.at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold">Issue media</div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        void onPickImage(t.id, f);
                        e.currentTarget.value = "";
                      }}
                    />
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:bg-neutral-50"
                    >
                      Upload image
                    </button>
                  </div>
                </div>
                {t.imageUrls.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {t.imageUrls.slice(0, 6).map((src) => (
                      // data URLs are local previews for MVP
                      <Image
                        key={src}
                        src={src}
                        alt="Issue"
                        width={240}
                        height={160}
                        className="h-20 w-full rounded-xl object-cover"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 text-sm text-neutral-500">
                    No images yet. Upload a photo to speed up resolution.
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-4">
                <div className="text-sm font-semibold">Comments</div>
                <div className="mt-3 space-y-2">
                  {t.comments.length ? (
                    t.comments.slice(-4).map((c) => (
                      <div
                        key={c.id}
                        className="rounded-md border border-neutral-200 bg-neutral-50 p-3"
                      >
                        <div className="flex items-center justify-between text-xs text-neutral-500">
                          <span className="text-neutral-600">{c.author}</span>
                          <span>{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="mt-1 text-sm text-neutral-700">{c.message}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-neutral-500">No comments yet.</div>
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <Input
                    value={commentDraft[t.id] ?? ""}
                    onChange={(e) =>
                      setCommentDraft((s) => ({ ...s, [t.id]: e.target.value }))
                    }
                    placeholder="Add an update…"
                  />
                  <Button
                    className=""
                    onClick={() => {
                      const msg = (commentDraft[t.id] ?? "").trim();
                      if (!msg) return;
                      addComment(t.id, "You", msg);
                      setCommentDraft((s) => ({ ...s, [t.id]: "" }));
                    }}
                  >
                    Send
                  </Button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {statuses
                  .filter((s) => s !== t.status)
                  .map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(t.id, s)}
                      className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:bg-neutral-50"
                    >
                      Set {s}
                    </button>
                  ))}
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}

