import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Pencil, Plus, Stethoscope, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  ApiError,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatusBadge,
  TableSkeleton,
} from "@/components/common/ui-bits";
import { AppLayout } from "@/components/layout/AppLayout";
import { PetFormDialog } from "@/components/pets/PetFormDialog";
import { VisitFormDialog } from "@/components/visits/VisitFormDialog";
import { Button } from "@/components/ui/button";
import { useDeletePet, useDeleteVisit, useOwner, usePet, useVisits } from "@/hooks/api";
import type { VisitResponse } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/pets/$petId")({
  head: () => ({
    meta: [
      { title: "Patient record — VetCare Patient Management" },
      {
        name: "description",
        content: "Patient profile with owner details and the full clinical visit history.",
      },
      { property: "og:title", content: "Patient record — VetCare Patient Management" },
      {
        property: "og:description",
        content: "Patient profile with owner details and full visit history.",
      },
    ],
  }),
  component: PetDetailPage,
});

function PetDetailPage() {
  return (
    <AppLayout>
      <PetDetailContent />
    </AppLayout>
  );
}

function PetDetailContent() {
  const { petId } = Route.useParams();
  const id = Number(petId);
  const navigate = useNavigate();
  const pet = usePet(id);
  const owner = useOwner(pet.data?.owner_id ?? Number.NaN);
  const visits = useVisits(id);
  const deletePet = useDeletePet();
  const deleteVisit = useDeleteVisit(id);

  const [editOpen, setEditOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState<VisitResponse | null>(null);
  const [confirmPet, setConfirmPet] = useState(false);
  const [pendingVisit, setPendingVisit] = useState<VisitResponse | null>(null);

  if (pet.isLoading) {
    return (
      <div className="surface-card p-6">
        <TableSkeleton rows={4} cols={2} />
      </div>
    );
  }

  if (pet.isError || !pet.data) {
    return <ApiError error={pet.error} onRetry={() => pet.refetch()} />;
  }

  const handleDeletePet = async () => {
    try {
      await deletePet.mutateAsync(id);
      setConfirmPet(false);
      navigate({ to: "/pets" });
    } catch {
      /* toast handled */
    }
  };

  const handleDeleteVisit = async () => {
    if (!pendingVisit) return;
    try {
      await deleteVisit.mutateAsync(pendingVisit.id);
      setPendingVisit(null);
    } catch {
      /* toast handled */
    }
  };

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link to="/pets">
          <ArrowLeft className="size-4" />
          Back to pets
        </Link>
      </Button>

      <PageHeader
        title={pet.data.name}
        description={`${pet.data.species} · ${pet.data.breed} · ${pet.data.age} years old`}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={() => setConfirmPet(true)}>
              <Trash2 className="size-4" />
              Delete
            </Button>
            <Button
              onClick={() => {
                setEditingVisit(null);
                setVisitOpen(true);
              }}
            >
              <Plus className="size-4" />
              Record visit
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="surface-card space-y-4 p-5">
          <h2 className="font-semibold">Owner</h2>
          {owner.isLoading ? (
            <TableSkeleton rows={2} cols={1} />
          ) : owner.data ? (
            <div className="space-y-2 text-sm">
              <Link
                to="/owners/$ownerId"
                params={{ ownerId: String(owner.data.id) }}
                className="font-medium hover:text-primary"
              >
                {owner.data.name}
              </Link>
              <p className="text-muted-foreground">{owner.data.email}</p>
              <p className="text-muted-foreground">{owner.data.phone}</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Owner #{pet.data.owner_id}</p>
          )}
          <div className="space-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
            <p>Created {formatDateTime(pet.data.created_at)}</p>
            <p>Updated {formatDateTime(pet.data.updated_at)}</p>
          </div>
        </section>

        <section className="surface-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Visit history ({visits.data?.length ?? 0})</h2>
          </div>
          {visits.isLoading ? (
            <TableSkeleton rows={3} cols={3} />
          ) : visits.isError ? (
            <ApiError error={visits.error} onRetry={() => visits.refetch()} />
          ) : (visits.data ?? []).length === 0 ? (
            <EmptyState
              title="No visits recorded"
              description="Log the first clinical visit for this patient."
              icon={Stethoscope}
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingVisit(null);
                    setVisitOpen(true);
                  }}
                >
                  <Plus className="size-4" />
                  Record visit
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {[...(visits.data ?? [])]
                .sort(
                  (a, b) =>
                    new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime(),
                )
                .map((visit) => (
                  <li key={visit.id} className="rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{visit.reason}</p>
                        <StatusBadge>{formatDateTime(visit.visit_date)}</StatusBadge>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit visit"
                          onClick={() => {
                            setEditingVisit(visit);
                            setVisitOpen(true);
                          }}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete visit"
                          className="text-destructive"
                          onClick={() => setPendingVisit(visit)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                      {visit.notes}
                    </p>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>

      <PetFormDialog open={editOpen} onOpenChange={setEditOpen} pet={pet.data} />
      <VisitFormDialog
        open={visitOpen}
        onOpenChange={setVisitOpen}
        petId={id}
        visit={editingVisit}
      />
      <ConfirmDialog
        open={confirmPet}
        onOpenChange={setConfirmPet}
        title="Delete pet?"
        description={`This will permanently remove ${pet.data.name} and cannot be undone.`}
        loading={deletePet.isPending}
        onConfirm={handleDeletePet}
      />
      <ConfirmDialog
        open={Boolean(pendingVisit)}
        onOpenChange={(open) => !open && setPendingVisit(null)}
        title="Delete visit?"
        description="This clinical visit record will be permanently removed."
        loading={deleteVisit.isPending}
        onConfirm={handleDeleteVisit}
      />
    </>
  );
}
