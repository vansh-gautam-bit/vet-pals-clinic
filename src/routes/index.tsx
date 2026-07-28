import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarPlus,
  PawPrint,
  Plus,
  Search,
  Stethoscope,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { OwnerFormDialog } from "@/components/owners/OwnerFormDialog";
import { PetFormDialog } from "@/components/pets/PetFormDialog";
import {
  ApiError,
  EmptyState,
  PageHeader,
  StatusBadge,
  TableSkeleton,
} from "@/components/common/ui-bits";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOwners, usePets } from "@/hooks/api";
import { visitsService } from "@/lib/api/services";
import type { VisitResponse } from "@/lib/api/types";
import { formatDate, formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — VetCare Patient Management" },
      {
        name: "description",
        content:
          "Clinic overview with owner, patient and visit totals plus recent activity from your veterinary API.",
      },
      { property: "og:title", content: "Dashboard — VetCare Patient Management" },
      {
        property: "og:description",
        content: "Clinic overview with owner, patient and visit totals plus recent activity.",
      },
    ],
  }),
  component: DashboardPage,
});

function StatCard({
  label,
  value,
  icon: Icon,
  loading,
  to,
}: {
  label: string;
  value: number | string;
  icon: typeof Users;
  loading?: boolean;
  to: "/owners" | "/pets" | "/visits";
}) {
  return (
    <Link to={to} className="surface-card group p-5 transition-shadow hover:shadow-elevated">
      <div className="flex items-start justify-between">
        <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-5" />
        </span>
        <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="mt-1 h-8 w-16" />
      ) : (
        <p className="text-3xl font-semibold tracking-tight">{value}</p>
      )}
    </Link>
  );
}

function DashboardPage() {
  return (
    <AppLayout>
      <DashboardContent />
    </AppLayout>
  );
}

function DashboardContent() {
  const owners = useOwners();
  const pets = usePets({ limit: 200, page: 1 });
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [petOpen, setPetOpen] = useState(false);

  const petList = useMemo(() => pets.data ?? [], [pets.data]);

  const visitsQuery = useQuery({
    queryKey: ["dashboard-visits", petList.map((p) => p.id)],
    enabled: petList.length > 0,
    queryFn: async () => {
      const results = await Promise.all(
        petList.map((pet) =>
          visitsService.listByPet(pet.id).catch(() => [] as VisitResponse[]),
        ),
      );
      return results.flat();
    },
  });

  const ownerById = useMemo(
    () => new Map((owners.data ?? []).map((owner) => [owner.id, owner])),
    [owners.data],
  );
  const petById = useMemo(() => new Map(petList.map((pet) => [pet.id, pet])), [petList]);

  const recentPets = useMemo(
    () =>
      [...petList]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5),
    [petList],
  );

  const recentVisits = useMemo(
    () =>
      [...(visitsQuery.data ?? [])]
        .sort(
          (a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime(),
        )
        .slice(0, 5),
    [visitsQuery.data],
  );

  return (
    <>
      <PageHeader
        title="Clinic dashboard"
        description="Live overview of owners, patients and clinical visits."
        actions={
          <>
            <Button variant="outline" onClick={() => setOwnerOpen(true)}>
              <Plus className="size-4" />
              New owner
            </Button>
            <Button onClick={() => setPetOpen(true)}>
              <PawPrint className="size-4" />
              New pet
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total owners"
          value={owners.data?.length ?? 0}
          icon={Users}
          loading={owners.isLoading}
          to="/owners"
        />
        <StatCard
          label="Total pets"
          value={petList.length}
          icon={PawPrint}
          loading={pets.isLoading}
          to="/pets"
        />
        <StatCard
          label="Total visits"
          value={visitsQuery.data?.length ?? 0}
          icon={Stethoscope}
          loading={visitsQuery.isLoading && petList.length > 0}
          to="/visits"
        />
      </div>

      <div className="surface-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Search className="size-5" />
          </span>
          <div>
            <p className="font-medium">Find a patient fast</p>
            <p className="text-sm text-muted-foreground">
              Search pets by name, species or breed.
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link to="/pets">Open pet search</Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="surface-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent pets</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/pets">View all</Link>
            </Button>
          </div>
          {pets.isLoading ? (
            <TableSkeleton rows={4} cols={3} />
          ) : pets.isError ? (
            <ApiError error={pets.error} onRetry={() => pets.refetch()} />
          ) : recentPets.length === 0 ? (
            <EmptyState
              title="No pets yet"
              description="Add your first patient to get started."
              icon={PawPrint}
              action={
                <Button size="sm" onClick={() => setPetOpen(true)}>
                  <Plus className="size-4" />
                  New pet
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {recentPets.map((pet) => (
                <li key={pet.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to="/pets/$petId"
                      params={{ petId: String(pet.id) }}
                      className="truncate font-medium hover:text-primary"
                    >
                      {pet.name}
                    </Link>
                    <p className="truncate text-sm text-muted-foreground">
                      {pet.species} · {pet.breed} ·{" "}
                      {ownerById.get(pet.owner_id)?.name ?? `Owner #${pet.owner_id}`}
                    </p>
                  </div>
                  <StatusBadge>{formatDate(pet.created_at)}</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent visits</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/visits">View all</Link>
            </Button>
          </div>
          {visitsQuery.isLoading && petList.length > 0 ? (
            <TableSkeleton rows={4} cols={3} />
          ) : visitsQuery.isError ? (
            <ApiError error={visitsQuery.error} onRetry={() => visitsQuery.refetch()} />
          ) : recentVisits.length === 0 ? (
            <EmptyState
              title="No visits recorded"
              description="Visits appear here once logged for a patient."
              icon={CalendarPlus}
              action={
                <Button asChild size="sm" variant="outline">
                  <Link to="/visits">Record a visit</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {recentVisits.map((visit) => (
                <li key={visit.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{visit.reason}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {petById.get(visit.pet_id)?.name ?? `Pet #${visit.pet_id}`} ·{" "}
                      {formatDateTime(visit.visit_date)}
                    </p>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/pets/$petId" params={{ petId: String(visit.pet_id) }}>
                      Open
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <OwnerFormDialog open={ownerOpen} onOpenChange={setOwnerOpen} />
      <PetFormDialog open={petOpen} onOpenChange={setPetOpen} />
    </>
  );
}
