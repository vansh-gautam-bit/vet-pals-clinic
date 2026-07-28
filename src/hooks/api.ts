import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/api/client";
import { ownersService, petsService, visitsService } from "@/lib/api/services";
import type {
  OwnerCreate,
  OwnerUpdate,
  PetCreate,
  PetQuery,
  PetUpdate,
  VisitCreate,
  VisitUpdate,
} from "@/lib/api/types";

export const queryKeys = {
  owners: ["owners"] as const,
  owner: (id: number) => ["owners", id] as const,
  pets: (params?: PetQuery) => ["pets", params ?? {}] as const,
  pet: (id: number) => ["pets", id] as const,
  visits: (petId: number) => ["visits", petId] as const,
};

const fail = (error: unknown) => toast.error(getApiErrorMessage(error));

/* --------------------------------- Owners -------------------------------- */

export function useOwners() {
  return useQuery({ queryKey: queryKeys.owners, queryFn: ownersService.list });
}

export function useOwner(id: number) {
  return useQuery({
    queryKey: queryKeys.owner(id),
    queryFn: () => ownersService.get(id),
    enabled: Number.isFinite(id),
  });
}

export function useCreateOwner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: OwnerCreate) => ownersService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.owners });
      toast.success("Owner created");
    },
    onError: fail,
  });
}

export function useUpdateOwner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: OwnerUpdate }) =>
      ownersService.update(id, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.owners });
      qc.invalidateQueries({ queryKey: queryKeys.owner(vars.id) });
      toast.success("Owner updated");
    },
    onError: fail,
  });
}

export function useDeleteOwner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ownersService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.owners });
      toast.success("Owner deleted");
    },
    onError: fail,
  });
}

/* ---------------------------------- Pets --------------------------------- */

export function usePets(params: PetQuery = {}) {
  return useQuery({
    queryKey: queryKeys.pets(params),
    queryFn: () => petsService.list(params),
    placeholderData: (prev) => prev,
  });
}

export function usePet(id: number) {
  return useQuery({
    queryKey: queryKeys.pet(id),
    queryFn: () => petsService.get(id),
    enabled: Number.isFinite(id),
  });
}

export function useCreatePet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PetCreate) => petsService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pets"] });
      toast.success("Pet created");
    },
    onError: fail,
  });
}

export function useUpdatePet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PetUpdate }) =>
      petsService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pets"] });
      toast.success("Pet updated");
    },
    onError: fail,
  });
}

export function useDeletePet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => petsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pets"] });
      toast.success("Pet deleted");
    },
    onError: fail,
  });
}

/* --------------------------------- Visits -------------------------------- */

export function useVisits(petId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.visits(petId),
    queryFn: () => visitsService.listByPet(petId),
    enabled: enabled && Number.isFinite(petId),
  });
}

export function useCreateVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ petId, payload }: { petId: number; payload: VisitCreate }) =>
      visitsService.create(petId, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.visits(vars.petId) });
      toast.success("Visit recorded");
    },
    onError: fail,
  });
}

export function useUpdateVisit(petId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ visitId, payload }: { visitId: number; payload: VisitUpdate }) =>
      visitsService.update(visitId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.visits(petId) });
      toast.success("Visit updated");
    },
    onError: fail,
  });
}

export function useDeleteVisit(petId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (visitId: number) => visitsService.remove(visitId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.visits(petId) });
      toast.success("Visit deleted");
    },
    onError: fail,
  });
}
