import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Plus, Stethoscope, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  ApiError,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SearchBar,
  StatusBadge,
  TableSkeleton,
} from "@/components/common/ui-bits";
import { AppLayout } from "@/components/layout/AppLayout";
import { VisitFormDialog } from "@/components/visits/VisitFormDialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDeleteVisit, usePets, useVisits } from "@/hooks/api";
import type { VisitResponse } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/visits/")({
  head: () => ({
    meta: [
      { title: "Visits — VetCare Patient Management" },
      {
        name: "description",
        content: "Review, record, update and delete clinical visits for each patient.",
      },
      { property: "og:title", content: "Visits — VetCare Patient Management" },
      {
        property: "og:description",
        content: "Review, record, update and delete clinical visits for each patient.",
      },
    ],
  }),
  component: VisitsPage,
});

function VisitsPage() {
  return (
    <AppLayout>
      <VisitsContent />
    </AppLayout>
  );
}

function VisitsContent() {
  const pets = usePets({ limit: 200, page: 1 });
  const [petId, setPetId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<VisitResponse | null>(null);
  const [pendingDelete, setPendingDelete] = useState<VisitResponse | null>(null);

  useEffect(() => {
    if (petId === null && pets.data && pets.data.length > 0) {
      setPetId(pets.data[0].id);
    }
  }, [pets.data, petId]);

  const visits = useVisits(petId ?? Number.NaN, petId !== null);
  const deleteVisit = useDeleteVisit(petId ?? Number.NaN);

  const selectedPet = useMemo(
    () => (pets.data ?? []).find((pet) => pet.id === petId) ?? null,
    [pets.data, petId],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = [...(visits.data ?? [])].sort(
      (a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime(),
    );
    if (!term) return list;
    return list.filter((visit) =>
      [visit.reason, visit.notes].some((value) => value.toLowerCase().includes(term)),
    );
  }, [visits.data, search]);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteVisit.mutateAsync(pendingDelete.id);
      setPendingDelete(null);
    } catch {
      /* toast handled */
    }
  };

  return (
    <>
      <PageHeader
        title="Visits"
        description="Clinical visits are recorded per patient. Choose a patient to view their history."
        actions={
          <Button
            disabled={petId === null}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" />
            Record visit
          </Button>
        }
      />

      <div className="surface-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Select
            value={petId !== null ? String(petId) : ""}
            onValueChange={(value) => setPetId(Number(value))}
          >
            <SelectTrigger className="w-full sm:w-72">
              <SelectValue placeholder={pets.isLoading ? "Loading pets…" : "Select a patient"} />
            </SelectTrigger>
            <SelectContent>
              {(pets.data ?? []).map((pet) => (
                <SelectItem key={pet.id} value={String(pet.id)}>
                  {pet.name} — {pet.species}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SearchBar value={search} onChange={setSearch} placeholder="Search visits…" />
        </div>

        {pets.isError ? (
          <ApiError error={pets.error} onRetry={() => pets.refetch()} />
        ) : pets.isLoading ? (
          <TableSkeleton rows={4} cols={3} />
        ) : (pets.data ?? []).length === 0 ? (
          <EmptyState
            title="No patients yet"
            description="Register a pet before recording visits."
            icon={Stethoscope}
            action={
              <Button asChild size="sm">
                <Link to="/pets">Go to pets</Link>
              </Button>
            }
          />
        ) : visits.isLoading ? (
          <TableSkeleton rows={4} cols={3} />
        ) : visits.isError ? (
          <ApiError error={visits.error} onRetry={() => visits.refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={search ? "No matching visits" : "No visits recorded"}
            description={
              search
                ? "Try a different search term."
                : `Log the first visit for ${selectedPet?.name ?? "this patient"}.`
            }
            icon={Stethoscope}
            action={
              search ? undefined : (
                <Button
                  size="sm"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="size-4" />
                  Record visit
                </Button>
              )
            }
          />
        ) : (
          <ul className="space-y-3">
            {filtered.map((visit) => (
              <li key={visit.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{visit.reason}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <StatusBadge>{formatDateTime(visit.visit_date)}</StatusBadge>
                      {selectedPet ? (
                        <Link
                          to="/pets/$petId"
                          params={{ petId: String(selectedPet.id) }}
                          className="text-sm text-muted-foreground hover:text-primary"
                        >
                          {selectedPet.name}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit visit"
                      onClick={() => {
                        setEditing(visit);
                        setFormOpen(true);
                      }}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete visit"
                      className="text-destructive"
                      onClick={() => setPendingDelete(visit)}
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
      </div>

      {petId !== null ? (
        <VisitFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          petId={petId}
          visit={editing}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete visit?"
        description="This clinical visit record will be permanently removed."
        loading={deleteVisit.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
