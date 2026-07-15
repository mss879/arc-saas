"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { updateBusiness, type SettingsState } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function SettingsForm({
  initial,
}: {
  initial: { name: string; industry: string; description: string };
}) {
  const [state, formAction, pending] = useActionState<SettingsState, FormData>(
    updateBusiness,
    {}
  );

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border border-border bg-card/40 p-6"
    >
      <div className="space-y-2">
        <Label htmlFor="name">Business name</Label>
        <Input id="name" name="name" defaultValue={initial.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="industry">Industry</Label>
        <Input
          id="industry"
          name="industry"
          defaultValue={initial.industry}
          placeholder="e.g. Restaurant & food"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Business description</Label>
        <Textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={initial.description}
        />
      </div>
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state.saved && (
        <p className="text-sm text-emerald-400">Settings saved.</p>
      )}
      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
        Save changes
      </Button>
    </form>
  );
}
