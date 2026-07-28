import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MoreHorizontal, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";
import {
  ApiError,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Pagination,
  SearchBar,
  TableSkeleton,
} from "@/components/common/ui-bits";
import { AppLayout } from "@/components/layout/AppLayout";
import { OwnerFormDialog } from "@/components/owners/OwnerFormDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteOwner, useOwners } from "@/hooks/api";
import type { OwnerResponse } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/owners/")({
  head: () => ({
    meta: [
      { title: "Owners — VetCare Patient Management" },
      {
        name: "description",
        content: "Browse, search, create and update pet owners registered at the clinic.",
      },
      { property: "og:title", content: "Owners — VetCare Patient Management" },
      {
        property: "og:description",
        content: "Browse, search, create and update pet owners registered at the clinic.",
      },
    ],
  }),
  component: OwnersPage,
});

const PAGE_SIZE = 10;

function OwnersPage() {
  return (
    <AppLayout>
      <OwnersContent />
    </AppLayout>
  );
}

function OwnersContent() {
  const owners = useOwners();
  const deleteOwner = useDeleteOwner();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OwnerResponse | null>(null);
  const [pendingDelete, setPendingDelete] = useState<OwnerResponse | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = owners.data ?? [];
    if (!term) return list;
    return list.filter((owner) =>
      [owner.name, owner.email, owner.phone].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [owners.data, search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteOwner.mutateAsync(pendingDelete.id);
      setPendingDelete(null);
    } catch {
      /* toast handled */
    }
  };

  return (
    <>
      <PageHeader
        title="Owners"
        description="Everyone who has a patient registered with the clinic."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" />
            New owner
          </Button>
        }
      />

      <div className="surface-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search owners…"
          />
          <p className="text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "owner" : "owners"}
          </p>
        </div>

        {owners.isLoading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : owners.isError ? (
          <ApiError error={owners.error} onRetry={() => owners.refetch()} />
        ) : paged.length === 0 ? (
          <EmptyState
            title={search ? "No matching owners" : "No owners yet"}
            description={
              search ? "Try a different search term." : "Create your first owner record."
            }
            icon={Users}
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
                  New owner
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="hidden md:table-cell">Registered</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((owner) => (
                    <TableRow key={owner.id}>
                      <TableCell>
                        <Link
                          to="/owners/$ownerId"
                          params={{ ownerId: String(owner.id) }}
                          className="font-medium hover:text-primary"
                        >
                          {owner.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="size-3.5" />
                          {owner.email}
                        </span>
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="size-3.5" />
                          {owner.phone}
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                        {formatDate(owner.created_at)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Owner actions">
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link
                                to="/owners/$ownerId"
                                params={{ ownerId: String(owner.id) }}
                              >
                                View details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setEditing(owner);
                                setFormOpen(true);
                              }}
                            >
                              <Pencil className="size-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setPendingDelete(owner)}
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
            <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
          </>
        )}
      </div>

      <OwnerFormDialog open={formOpen} onOpenChange={setFormOpen} owner={editing} />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete owner?"
        description={`This will permanently remove ${pendingDelete?.name ?? "this owner"} from the clinic records.`}
        loading={deleteOwner.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
