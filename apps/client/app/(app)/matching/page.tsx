"use client";

import { useMemo, useState } from "react";
import { Heart, ShieldAlert, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDataStore } from "@/stores/dataStore";
import { useProfileStore } from "@/stores/profileStore";
import { computeRoommateCompatibility } from "@/services/compatibility";
import { CompatibilityRadar } from "@/components/matching/Radar";
import type { StudentProfile } from "@/types";

export default function MatchingPage() {
  const profile = useProfileStore((s) => s.profile) as StudentProfile;
  const roommates = useDataStore((s) => s.roommates);
  const shortlist = useDataStore((s) => s.shortlistRoommateIds);
  const like = useDataStore((s) => s.likeRoommate);
  const unshortlist = useDataStore((s) => s.unshortlistRoommate);

  const [index, setIndex] = useState(0);
  const [compareOpen, setCompareOpen] = useState(false);

  const ranked = useMemo(() => {
    return roommates
      .map((rm) => ({ rm, comp: computeRoommateCompatibility(profile, rm) }))
      .sort((a, b) => b.comp.score - a.comp.score);
  }, [profile, roommates]);

  const current = ranked[index];
  const shortlisted = useMemo(() => {
    return shortlist
      .map((id) => roommates.find((r) => r.id === id))
      .filter(Boolean)
      .map((rm) => ({
        rm: rm!,
        comp: computeRoommateCompatibility(profile, rm!),
      }))
      .sort((a, b) => b.comp.score - a.comp.score);
  }, [profile, shortlist, roommates]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              AI Roommate Matching
            </h1>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            Weighted compatibility with explanations + conflict detection. Shortlist updates globally.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">
            Shortlisted: {shortlist.length}
          </Badge>
          <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
            <DialogTrigger
              disabled={shortlist.length === 0}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "disabled:pointer-events-none",
              )}
            >
              Compare
            </DialogTrigger>
            <DialogContent className="max-w-5xl border-neutral-200 bg-white text-neutral-900 shadow-xl">
              <DialogHeader>
                <DialogTitle>Shortlist comparison</DialogTitle>
              </DialogHeader>
              {shortlisted.length ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {shortlisted.slice(0, 3).map((x) => (
                    <Card
                      key={x.rm.id}
                      className="rounded-md border border-neutral-200 bg-white p-4 shadow-sm text-neutral-900"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Image
                            src={x.rm.avatarUrl}
                            alt={x.rm.name}
                            width={44}
                            height={44}
                            className="h-11 w-11 rounded-full object-cover ring-2 ring-white"
                          />
                          <div>
                            <div className="text-sm font-semibold">{x.rm.name}</div>
                            <div className="text-xs text-neutral-500">
                              {x.rm.city} • {x.rm.university}
                            </div>
                          </div>
                        </div>
                        <div className="text-lg font-semibold text-primary-600">
                          {x.comp.score}%
                        </div>
                      </div>
                      <div className="mt-3">
                        <CompatibilityRadar
                          data={[
                            { key: "Clean", value: x.comp.dimensions.cleanliness },
                            { key: "Social", value: x.comp.dimensions.social },
                            { key: "Study", value: x.comp.dimensions.study },
                            { key: "Routine", value: x.comp.dimensions.sleep },
                            { key: "Lifestyle", value: x.comp.dimensions.lifestyle },
                          ]}
                        />
                      </div>
                      <div className="mt-2 text-sm text-neutral-500">{x.comp.explanation}</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {x.rm.personalityTags.slice(0, 4).map((t) => (
                          <Badge
                            key={t}
                            className="border-neutral-200 bg-neutral-50 text-neutral-800"
                          >
                            {t}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-3">
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => unshortlist(x.rm.id)}
                        >
                          Remove from shortlist
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-neutral-500">No shortlisted roommates yet.</div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {current ? (
        <div key={current.rm.id} className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Image
                  src={current.rm.avatarUrl}
                  alt={current.rm.name}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-white"
                />
                <div>
                  <div className="text-lg font-semibold">{current.rm.name}</div>
                  <div className="text-sm text-neutral-500">
                    {current.rm.university} • {current.rm.city} • {current.rm.age}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-neutral-500">Compatibility</div>
                <div className="text-3xl font-semibold text-primary-600">
                  {current.comp.score}%
                </div>
              </div>
            </div>

            <div className="mt-3 text-sm text-neutral-600">{current.rm.bio}</div>

            <div className="mt-4 flex flex-wrap gap-2">
              {current.rm.personalityTags.map((t) => (
                <Badge key={t} className="border-neutral-200 bg-neutral-50 text-neutral-800">
                  {t}
                </Badge>
              ))}
            </div>

            <div className="mt-5 rounded-md border border-neutral-200 bg-neutral-50 p-4">
              <div className="text-sm font-semibold">AI explanation</div>
              <div className="mt-1 text-sm text-neutral-500">{current.comp.explanation}</div>
            </div>

            {current.comp.conflicts.length > 0 && (
              <div className="mt-4 rounded-md border border-red-200 bg-error-light p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-error-dark">
                  <ShieldAlert className="h-4 w-4" /> Conflict detection
                </div>
                <ul className="mt-2 space-y-1 text-sm text-neutral-700">
                  {current.comp.conflicts.slice(0, 4).map((c) => (
                    <li key={c}>- {c}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIndex((i) => Math.min(i + 1, ranked.length - 1))}
              >
                <X className="mr-2 h-4 w-4" /> Pass
              </Button>
              {shortlist.includes(current.rm.id) ? (
                <Button className="flex-1 " onClick={() => unshortlist(current.rm.id)}>
                  <Heart className="mr-2 h-4 w-4" /> Shortlisted
                </Button>
              ) : (
                <Button className="flex-1 " onClick={() => like(current.rm.id)}>
                  <Heart className="mr-2 h-4 w-4" /> Like
                </Button>
              )}
            </div>
          </Card>

          <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
            <div className="text-sm font-semibold">Compatibility breakdown</div>
            <div className="mt-3">
              <CompatibilityRadar
                data={[
                  { key: "Clean", value: current.comp.dimensions.cleanliness },
                  { key: "Social", value: current.comp.dimensions.social },
                  { key: "Study", value: current.comp.dimensions.study },
                  { key: "Routine", value: current.comp.dimensions.sleep },
                  { key: "Noise", value: current.comp.dimensions.lifestyle },
                ]}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {Object.entries(current.comp.dimensions).map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-md border border-neutral-200 bg-neutral-50 p-3"
                >
                  <div className="text-xs text-neutral-500">{k}</div>
                  <div className="mt-1 font-semibold text-neutral-900">{v}%</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <Card className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm text-neutral-600">
          No more profiles. Adjust onboarding preferences to refresh ranking.
        </Card>
      )}
    </div>
  );
}

