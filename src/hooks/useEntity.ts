import { ConfirmDialogT } from "@/components/alerts/alert-confirmation";
import {
  useMutation,
  useQuery,
  useQueryClient,
  QueryKey,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
export function useEntity<EntityT, FormDataT>({
  entityName,
  queryKey,
  getAllFn,
  createFn,
  updateFn,
  updateUserStatusFn,
  deleteFn,
  formatData,
  getId,
}: {
  entityName: string;
  queryKey: QueryKey;
  getAllFn: () => Promise<EntityT[]>;
  createFn: (data: FormDataT) => Promise<unknown>;
  updateFn: (id: number | string, data: FormDataT) => Promise<unknown>;
  updateUserStatusFn?: (
    id: number | string,
    banned: boolean
  ) => Promise<unknown>;
  deleteFn?: (id: number | string) => Promise<unknown>;
  formatData: (data: FormDataT) => FormDataT;
  getId: (entity: EntityT) => number | string;
}) {
  const [open, setOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<EntityT | null>(null);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [dialogDetails, setDialogDetails] = useState<ConfirmDialogT | null>(
    null
  );

  const queryClient = useQueryClient();

  const {
    data: entities = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<EntityT[]>({
    queryKey,
    queryFn: getAllFn,
  });

  const addMutation = useMutation({
    mutationFn: (data: FormDataT) => createFn(formatData(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      setSelectedEntity(null);
      setOpen(false);
      toast.success(`${entityName} has been added.`);
    },
    onError: (err: unknown) => {
      const message = (err as Error).message;
      toast.error(
        message?.includes("duplicate key")
          ? `${entityName} already exists.`
          : "Something went wrong. Please try again."
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: FormDataT }) =>
      updateFn(id, formatData(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      setOpen(false);
      setSelectedEntity(null);
      toast.success(`${entityName} has been updated.`);
    },
    onError: (err: unknown) => {
      const message = (err as Error).message;
      toast.error(
        message?.includes("duplicate key")
          ? `${entityName} already exists.`
          : "Something went wrong. Please try again."
      );
    },
  });

  const updateUserStatus = useMutation({
    mutationFn: ({ id, banned }: { id: string; banned: boolean }) => {
      if (!updateUserStatusFn) throw new Error("Status update not supported");
      return updateUserStatusFn(id, banned);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success(`${entityName} status has been updated.`);
    },
    onError: (err: unknown) => {
      const message = (err as Error).message;
      toast.error(
        message.includes("not supported")
          ? `Status toggle not supported for ${entityName}.`
          : "Something went wrong. Please try again."
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number | string) => {
      if (!deleteFn) throw new Error("Delete function not available");
      return deleteFn(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      setSelectedEntity(null);
      toast.success(`${entityName} has been deleted.`);
    },
    onError: (err: unknown) => {
      const message = (err as Error).message;
      toast.error(
        message === "Delete function not available"
          ? `Delete is not supported for ${entityName}.`
          : "Something went wrong. Please try again."
      );
    },
  });

  const handleAdd = () => {
    setSelectedEntity(null);
    setOpen(true);
  };

  const handleEdit = (entity: EntityT) => {
    setSelectedEntity(entity);
    setOpen(true);
  };

  const handleConfirm = (details: ConfirmDialogT) => {
    setDialogDetails(details);
    setConfirmDialog(true);
  };

  const handleSubmit = (data: FormDataT) => {
    if (selectedEntity) {
      updateMutation.mutateAsync({ id: getId(selectedEntity), data });
    } else {
      addMutation.mutateAsync(data);
    }
    setConfirmDialog(false);
  };

  const handleDelete = (id: number | string) => {
    if (!deleteFn) {
      toast.error(`Delete is not supported for ${entityName}.`);
      return;
    }
    deleteMutation.mutateAsync(id);
    setConfirmDialog(false);
  };

  const handleUserStatus = (id: string, banned: boolean) => {
    if (!updateUserStatusFn) {
      toast.error(`Status toggle not supported for ${entityName}.`);
      return;
    }
    updateUserStatus.mutateAsync({ id, banned });
    setConfirmDialog(false);
  };

  return {
    open,
    setOpen,
    selectedEntity,
    confirmDialog,
    setConfirmDialog,
    dialogDetails,
    entities,
    isLoading,
    isError,
    refetch,
    handleConfirm,
    handleAdd,
    handleEdit,
    handleSubmit,
    handleDelete,
    handleUserStatus,
    canDelete: !!deleteFn,
    canToggleStatus: !!updateUserStatusFn,
  };
}
