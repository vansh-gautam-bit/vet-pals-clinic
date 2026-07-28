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
import { Textarea } from "@/components/ui/textarea";
import { useCreateVisit, useUpdateVisit } from "@/hooks/api";
import type { VisitResponse } from "@/lib/api/types";

const createSchema = z.object({
  reason: z.string().trim().min(1, "Reason is required").max(200),
  notes: z.string().trim().min(1, "Notes are required").max(2000),
  visit_date: z.string().optional(),
});

type VisitFormValues = z.infer<typeof createSchema>;

function toLocalInput(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function VisitFormDialog({
  open,
  onOpenChange,
  petId,
  visit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  petId: number;
  visit?: VisitResponse | null;
}) {
  const createVisit = useCreateVisit();
  const updateVisit = useUpdateVisit(petId);
  const isEdit = Boolean(visit);

  const form = useForm<VisitFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { reason: "", notes: "", visit_date: "" },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      reason: visit?.reason ?? "",
      notes: visit?.notes ?? "",
      visit_date: visit?.visit_date ? toLocalInput(visit.visit_date) : "",
    });
  }, [open, visit, form]);

  const submitting = createVisit.isPending || updateVisit.isPending;

  const onSubmit = async (values: VisitFormValues) => {
    try {
      if (visit) {
        const visitDate = values.visit_date
          ? new Date(values.visit_date).toISOString()
          : visit.visit_date;
        await updateVisit.mutateAsync({
          visitId: visit.id,
          payload: {
            reason: values.reason,
            notes: values.notes,
            visit_date: visitDate,
            updated_at: new Date().toISOString(),
          },
        });
      } else {
        await createVisit.mutateAsync({
          petId,
          payload: { reason: values.reason, notes: values.notes },
        });
        form.reset({ reason: "", notes: "", visit_date: "" });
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
          <DialogTitle>{isEdit ? "Edit visit" : "Record visit"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the clinical record for this visit."
              : "Log a new clinical visit for this patient."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>
                  <FormControl>
                    <Input placeholder="Annual vaccination" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea rows={5} placeholder="Clinical observations…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isEdit ? (
              <FormField
                control={form.control}
                name="visit_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visit date</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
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
                {isEdit ? "Save changes" : "Record visit"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
