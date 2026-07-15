import type { Metadata } from "next";

import { getWorkspaceContext } from "@/services/workspace";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const workspace = await getWorkspaceContext();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Paramètres</h1>
        <p className="text-sm text-muted-foreground">
          Gérez votre organisation et vos préférences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organisation</CardTitle>
          <CardDescription>Visible par les membres de votre équipe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="org-name">Nom de l&apos;organisation</Label>
            <Input id="org-name" defaultValue={workspace.organizationName} disabled />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Membres</CardTitle>
          <CardDescription>
            L&apos;invitation d&apos;équipe multi-membres arrive dans une prochaine
            phase (rôles OWNER / ADMIN / MEMBER déjà modélisés en base)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>
                {workspace.fullName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{workspace.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">{workspace.email}</p>
            </div>
            <Badge variant="secondary">Propriétaire</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
