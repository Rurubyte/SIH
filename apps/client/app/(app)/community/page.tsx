"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  MapPin,
  Phone,
  ShieldAlert,
  Sparkles,
  Siren,
  Plus,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useDataStore } from "@/stores/dataStore";
type PostKind = "announcement" | "help" | "roommate_request" | "event" | "safety";
const kinds: PostKind[] = ["announcement", "help", "roommate_request", "event", "safety"];

export default function CommunityPage() {
  const posts = useDataStore((s) => s.communityPosts);
  const addPost = useDataStore((s) => s.addCommunityPost);

  const [openPost, setOpenPost] = useState(false);
  const [kind, setKind] = useState<PostKind>("help");
  const [title, setTitle] = useState("Need quiet PG near metro");
  const [body, setBody] = useState("Budget 12–16k, WiFi + quiet environment. Any leads?");

  const [sosOpen, setSosOpen] = useState(false);
  const [loc, setLoc] = useState<null | { lat: number; lng: number }>(null);

  const safetyScore = useMemo(() => {
    // simple derived score based on recent safety posts volume
    const safetyPosts = posts.filter((p) => p.kind === "safety").length;
    return Math.max(72, Math.min(92, 86 - safetyPosts * 3));
  }, [posts]);

  async function shareLocation() {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
        toast.success("Location shared (mock UI).");
      },
      () => toast.error("Location permission denied."),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function createPost() {
    if (!title.trim() || !body.trim()) return;
    addPost({
      author: {
        name: "You",
        verifiedStudent: true,
        avatarUrl:
          "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=256&q=70",
      },
      kind,
      title,
      body,
      tags: kind === "help" ? ["help", "recommendations"] : [kind],
    });
    setOpenPost(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Community & Safety</h1>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            Verified student feed + announcements + local help posts + SOS experience.
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={openPost} onOpenChange={setOpenPost}>
            <DialogTrigger className={cn(buttonVariants({ size: "sm" }))}>
              <Plus className="mr-2 h-4 w-4" /> New post
            </DialogTrigger>
            <DialogContent className="border-neutral-200 bg-white text-neutral-900 shadow-xl">
              <DialogHeader>
                <DialogTitle>Create community post</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label className="text-neutral-700">Type</Label>
                  <Select value={kind} onValueChange={(v) => setKind(v as PostKind)}>
                    <SelectTrigger className="border-neutral-200 bg-neutral-50">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      {kinds.map((k) => (
                        <SelectItem key={k} value={k}>
                          {k}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Title</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Body</Label>
                  <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="min-h-[120px]"
                  />
                </div>
              </div>
              <Separator className="my-2 bg-neutral-200" />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpenPost(false)}>
                  Cancel
                </Button>
                <Button className="" onClick={createPost}>
                  Publish
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={sosOpen} onOpenChange={setSosOpen}>
            <DialogTrigger
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "border-red-200 bg-error-light text-error-dark hover:bg-error-light",
              )}
            >
              <Siren className="mr-2 h-4 w-4" /> SOS
            </DialogTrigger>
            <DialogContent className="border-red-200 bg-white text-neutral-900 shadow-xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-error-dark">
                  <ShieldAlert className="h-5 w-5" /> Emergency SOS
                </DialogTitle>
              </DialogHeader>
              <div className="rounded-md border border-red-200 bg-error-light p-4">
                <div className="text-sm font-semibold text-error-dark">
                  RoomVaasi will notify your emergency contacts + roommates
                </div>
                <div className="mt-1 text-sm text-neutral-700">
                  This is a premium mock experience. Location sharing uses browser permissions.
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={shareLocation}
                  className="rounded-md border border-neutral-200 bg-neutral-50 p-4 text-left transition hover:bg-neutral-100"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <MapPin className="h-4 w-4 text-primary-600" /> Share live location
                  </div>
                  <div className="mt-1 text-xs text-neutral-500">
                    {loc ? `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : "Not shared yet"}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => toast.success("Calling emergency contact (mock).")}
                  className="rounded-md border border-neutral-200 bg-neutral-50 p-4 text-left transition hover:bg-neutral-100"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Phone className="h-4 w-4 text-success-dark" /> Call emergency contact
                  </div>
                  <div className="mt-1 text-xs text-neutral-500">Primary contact: Mom</div>
                </button>
              </div>

              <Separator className="my-2 bg-neutral-200" />
              <div className="flex justify-end">
                <Button
                  variant="destructive"
                  onClick={() => {
                    toast.success("SOS sent to roommates (mock).");
                    setSosOpen(false);
                  }}
                >
                  Send SOS alert
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
          <div className="text-xs text-neutral-500">Student verification</div>
          <div className="mt-2 text-lg font-semibold">Verified badge enabled</div>
          <div className="mt-2 text-sm text-neutral-500">
            Posts from verified students appear with trust indicators.
          </div>
        </Card>
        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
          <div className="text-xs text-neutral-500">Area safety score</div>
          <div className="mt-2 text-3xl font-semibold text-success-dark">{safetyScore}</div>
          <div className="mt-1 text-sm text-neutral-500">Derived from community signals (mock).</div>
        </Card>
        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
          <div className="text-sm font-semibold">AI safety suggestion</div>
          <div className="mt-2 text-sm text-neutral-600">
            Share your route after 9pm and prefer verified zones near metro exits for safer commutes.
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id}>
            <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Image
                    src={p.author.avatarUrl}
                    alt={p.author.name}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover ring-2 ring-white"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-semibold">{p.author.name}</div>
                      {p.author.verifiedStudent && (
                        <Badge className="border-green-200 bg-success-light text-success-dark">
                          <BadgeCheck className="mr-1 h-3.5 w-3.5" /> Verified
                        </Badge>
                      )}
                      <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">
                        {p.kind}
                      </Badge>
                    </div>
                    <div className="mt-1 text-xs text-neutral-500">
                      {new Date(p.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs text-neutral-500">
                  {p.likes} likes • {p.comments} comments
                </div>
              </div>

              <div className="mt-3 text-base font-semibold">{p.title}</div>
              <div className="mt-2 text-sm text-neutral-600">{p.body}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.tags.map((t) => (
                  <Badge key={t} className="border-neutral-200 bg-neutral-50 text-neutral-800">
                    {t}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}

