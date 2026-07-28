import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Mail, PawPrint, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  ApiError,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatusBadge,
  TableSkeleton,
} from "@/components/common/ui-bits";
import { AppLayout } from "@/components/layout/AppLayout";
import { OwnerFormDialog } from "@/components/owners/OwnerFormDialog";
import { PetFormDialog } from "@/components/pets/PetFormDialog";
import { Button } from "@/components/ui/button";
import { useDeleteOwner, useOwner, usePets } from "@/hooks/api";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/owners/$ownerId")({
  head: () => ({
    meta: [
      { title: "Owner details — VetCare Patient Management" },
      {
        name: "description",
        content: "View an owner's contact details and the pets registered under their care.",
      },
      { property: "og:title", content: "Owner details — VetCare Patient Management" },
      {
        property: "og:description",
        content: "View an owner's contact details and their registered pets.",
      },
    ],
  }),
  component: OwnerDetailPage,
});

function OwnerDetailPage() {
  return (
    <AppLayout>
      <OwnerDetailContent />
    </AppLayout>
  );
}

function OwnerDetailContent() {
  const { ownerId } = Route.useParams();
  const id = Number(ownerId);
  const navigate = useNavigate();
  const owner = useOwner(id);
  const pets = usePets({ limit: 200, page: 1 });
  const deleteOwner = useDeleteOwner();
  const [editOpen, setEditOpen] = useState(false);
  const [petOpen, setPetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const ownerPets = useMemo(
    () => (pets.data ?? []).filter((pet) => pet.owner_id === id),
    [pets.data, id],
  );

  const handleDelete = async () => {
    try {
      await deleteOwner.mutateAsync(id);
      setConfirmOpen(false);
      navigate({ to: "/owners" });
    } catch {
      /* toast handled */
    }
  };

  if (owner.isLoading) {
    return (
      <div className="surface-card p-6">
        <TableSkeleton rows={4} cols={2} />
      </div>
    );
  }

  if (owner.isError || !owner.data) {
    return <ApiError error={owner.error} onRetry={() => owner.refetch()} />;
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link to="/owners">
          <ArrowLeft className="size-4" />
          Back to owners
        </Link>
      </Button>

      <PageHeader
        title={owner.data.name}
        description={`Owner #${owner.data.id}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="size-4" />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="surface-card space-y-4 p-5 lg:col-span-1">
          <h2 className="font-semibold">Contact</h2>
          <div className="space-y-3 text-sm">
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" />
              {owner.data.email}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 text-muted-foreground" />
              {owner.data.phone}
            </p>
          </div>
          <div className="space-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
            <p>Created {formatDateTime(owner.data.created_at)}</p>
            <p>Updated {formatDateTime(owner.data.updated_at)}</p>
          </div>
        </section>

        <section className="surface-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Pets ({ownerPets.length})</h2>
            <Button size="sm" onClick={() => setPetOpen(true)}>
              <Plus className="size-4" />
              Add pet
            </Button>
          </div>
          {pets.isLoading ? (
            <TableSkeleton rows={3} cols={3} />
          ) : pets.isError ? (
            <ApiError error={pets.error} onRetry={() => pets.refetch()} />
          ) : ownerPets.length === 0 ? (
            <EmptyState
              title="No pets registered"
              description="This owner has no patients on file yet."
              icon={PawPrint}
            />
          ) : (
            <ul className="divide-y divide-border">
              {ownerPets.map((pet) => (
                <li key={pet.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to="/pets/$petId"
                      params={{ petId: String(pet.id) }}
                      className="font-medium hover:text-primary"
                    >
                      {pet.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {pet.species} · {pet.breed}
                    </p>
                  </div>
                  <StatusBadge>{pet.age} yrs</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <OwnerFormDialog open={editOpen} onOpenChange={setEditOpen} owner={owner.data} />
      <PetFormDialog open={petOpen} onOpenChange={setPetOpen} defaultOwnerId={id} />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete owner?"
        description={`This will permanently remove ${owner.data.name} from the clinic records.`}
        loading={deleteOwner.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
