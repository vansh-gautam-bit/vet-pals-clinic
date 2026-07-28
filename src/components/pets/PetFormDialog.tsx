import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreatePet, useOwners, useUpdatePet } from "@/hooks/api";
import type { PetResponse } from "@/lib/api/types";

const petSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  species: z.string().trim().min(1, "Species is required").max(60),
  breed: z.string().trim().min(1, "Breed is required").max(60),
  age: z.coerce.number().int("Age must be a whole number").min(0, "Age cannot be negative").max(200),
  owner_id: z.coerce.number().int().positive("Select an owner"),
});

type PetFormValues = z.infer<typeof petSchema>;

export function PetFormDialog({
  open,
  onOpenChange,
  pet,
  defaultOwnerId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pet?: PetResponse | null;
  defaultOwnerId?: number;
}) {
  const createPet = useCreatePet();
  const updatePet = useUpdatePet();
  const owners = useOwners();
  const isEdit = Boolean(pet);

  const form = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      name: "",
      species: "",
      breed: "",
      age: 0,
      owner_id: defaultOwnerId ?? 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      name: pet?.name ?? "",
      species: pet?.species ?? "",
      breed: pet?.breed ?? "",
      age: pet?.age ?? 0,
      owner_id: pet?.owner_id ?? defaultOwnerId ?? 0,
    });
  }, [open, pet, defaultOwnerId, form]);

  const submitting = createPet.isPending || updatePet.isPending;

  const onSubmit = async (values: PetFormValues) => {
    try {
      if (pet) {
        await updatePet.mutateAsync({ id: pet.id, payload: values });
      } else {
        await createPet.mutateAsync(values);
        form.reset({
          name: "",
          species: "",
          breed: "",
          age: 0,
          owner_id: defaultOwnerId ?? 0,
        });
      }
      onOpenChange(false);
    } catch {
      /* handled by mutation toast */
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit pet" : "New pet"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update this patient's record." : "Add a new patient to the clinic."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Bella" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="species"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Species</FormLabel>
                    <FormControl>
                      <Input placeholder="Dog" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="breed"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Breed</FormLabel>
                    <FormControl>
                      <Input placeholder="Labrador" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (years)</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="owner_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Owner</FormLabel>
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={owners.isLoading ? "Loading owners…" : "Select an owner"}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(owners.data ?? []).map((owner) => (
                        <SelectItem key={owner.id} value={String(owner.id)}>
                          {owner.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
                {isEdit ? "Save changes" : "Create pet"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
