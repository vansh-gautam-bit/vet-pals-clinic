import { createFileRoute, Link } from "@tanstack/react-router";
import { MoreHorizontal, PawPrint, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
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
import { PetFormDialog } from "@/components/pets/PetFormDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeletePet, useOwners, usePets } from "@/hooks/api";
import type { PetQuery, PetResponse } from "@/lib/api/types";

export const Route = createFileRoute("/pets/")({
  head: () => ({
    meta: [
      { title: "Pets — VetCare Patient Management" },
      {
        name: "description",
        content: "Search, filter and manage every patient registered at the veterinary clinic.",
      },
      { property: "og:title", content: "Pets — VetCare Patient Management" },
      {
        property: "og:description",
        content: "Search, filter and manage every patient registered at the clinic.",
      },
    ],
  }),
  component: PetsPage,
});

const LIMIT = 10;

function PetsPage() {
  return (
    <AppLayout>
      <PetsContent />
    </AppLayout>
  );
}

function PetsContent() {
  const [search, setSearch] = useState("");
  const [species, setSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PetResponse | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PetResponse | null>(null);

  const params: PetQuery = useMemo(() => {
    const next: PetQuery = { limit: LIMIT, page };
    if (search.trim()) next.search = search.trim();
    if (species.trim()) next.species = species.trim();
    if (breed.trim()) next.breed = breed.trim();
    if (minAge !== "" && !Number.isNaN(Number(minAge))) next.min_age = Number(minAge);
    if (maxAge !== "" && !Number.isNaN(Number(maxAge))) next.max_age = Number(maxAge);
    return next;
  }, [search, species, breed, minAge, maxAge, page]);

  const pets = usePets(params);
  const owners = useOwners();
  const deletePet = useDeletePet();

  const ownerById = useMemo(
    () => new Map((owners.data ?? []).map((owner) => [owner.id, owner])),
    [owners.data],
  );

  const list = pets.data ?? [];

  const resetToFirstPage = () => setPage(1);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deletePet.mutateAsync(pendingDelete.id);
      setPendingDelete(null);
    } catch {
      /* toast handled */
    }
  };

  return (
    <>
      <PageHeader
        title="Pets"
        description="All patients currently registered with the clinic."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" />
            New pet
          </Button>
        }
      />

      <div className="surface-card p-5">
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <SearchBar
            value={search}
            onChange={(value) => {
              setSearch(value);
              resetToFirstPage();
            }}
            placeholder="Search pets…"
            className="sm:max-w-none lg:col-span-2"
          />
          <Input
            value={species}
            onChange={(event) => {
              setSpecies(event.target.value);
              resetToFirstPage();
            }}
            placeholder="Species"
            aria-label="Filter by species"
          />
          <Input
            value={breed}
            onChange={(event) => {
              setBreed(event.target.value);
              resetToFirstPage();
            }}
            placeholder="Breed"
            aria-label="Filter by breed"
          />
          <div className="flex gap-2">
            <Input
              type="number"
              min={0}
              value={minAge}
              onChange={(event) => {
                setMinAge(event.target.value);
                resetToFirstPage();
              }}
              placeholder="Min age"
              aria-label="Minimum age"
            />
            <Input
              type="number"
              min={0}
              value={maxAge}
              onChange={(event) => {
                setMaxAge(event.target.value);
                resetToFirstPage();
              }}
              placeholder="Max age"
              aria-label="Maximum age"
            />
          </div>
        </div>

        {pets.isLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : pets.isError ? (
          <ApiError error={pets.error} onRetry={() => pets.refetch()} />
        ) : list.length === 0 ? (
          <EmptyState
            title={page > 1 ? "No pets on this page" : "No pets found"}
            description={
              page > 1
                ? "Go back to the previous page."
                : "Adjust your filters or register a new patient."
            }
            icon={PawPrint}
            action={
              page > 1 ? (
                <Button size="sm" variant="outline" onClick={() => setPage(page - 1)}>
                  Previous page
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="size-4" />
                  New pet
                </Button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Species</TableHead>
                  <TableHead className="hidden sm:table-cell">Breed</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead className="hidden md:table-cell">Owner</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((pet) => (
                  <TableRow key={pet.id}>
                    <TableCell>
                      <Link
                        to="/pets/$petId"
                        params={{ petId: String(pet.id) }}
                        className="font-medium hover:text-primary"
                      >
                        {pet.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <StatusBadge>{pet.species}</StatusBadge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{pet.breed}</TableCell>
                    <TableCell>{pet.age}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Link
                        to="/owners/$ownerId"
                        params={{ ownerId: String(pet.owner_id) }}
                        className="text-sm text-muted-foreground hover:text-primary"
                      >
                        {ownerById.get(pet.owner_id)?.name ?? `Owner #${pet.owner_id}`}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label="Pet actions">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to="/pets/$petId" params={{ petId: String(pet.id) }}>
                              View details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setEditing(pet);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="size-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setPendingDelete(pet)}
                          >
                            <Trash2 className="size-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-4">
          <p className="text-sm text-muted-foreground">Page {page}</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={list.length < LIMIT}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <PetFormDialog open={formOpen} onOpenChange={setFormOpen} pet={editing} />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete pet?"
        description={`This will permanently remove ${pendingDelete?.name ?? "this patient"} and cannot be undone.`}
        loading={deletePet.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
