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
import { useCreateOwner, useUpdateOwner } from "@/hooks/api";
import type { OwnerResponse } from "@/lib/api/types";

const ownerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().min(1, "Phone is required").max(40),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
});

type OwnerFormValues = z.infer<typeof ownerSchema>;

export function OwnerFormDialog({
  open,
  onOpenChange,
  owner,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owner?: OwnerResponse | null;
}) {
  const createOwner = useCreateOwner();
  const updateOwner = useUpdateOwner();
  const isEdit = Boolean(owner);

  const form = useForm<OwnerFormValues>({
    resolver: zodResolver(ownerSchema),
    defaultValues: { name: "", phone: "", email: "" },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      name: owner?.name ?? "",
      phone: owner?.phone ?? "",
      email: owner?.email ?? "",
    });
  }, [open, owner, form]);

  const submitting = createOwner.isPending || updateOwner.isPending;

  const onSubmit = async (values: OwnerFormValues) => {
    try {
      if (owner) {
        await updateOwner.mutateAsync({ id: owner.id, payload: values });
      } else {
        await createOwner.mutateAsync(values);
        form.reset({ name: "", phone: "", email: "" });
      }
      onOpenChange(false);
    } catch {
      /* error toast handled in mutation */
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit owner" : "New owner"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the owner's contact details."
              : "Register a new pet owner in the clinic."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input placeholder="Jane Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 555 0100" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="jane@example.com" {...field} />
                  </FormControl>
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
                {isEdit ? "Save changes" : "Create owner"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
