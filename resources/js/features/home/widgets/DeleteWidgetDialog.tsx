"use client";

import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";

export type DeleteWidgetDialogProps = {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteWidgetDialog({
  visible,
  onCancel,
  onConfirm,
}: DeleteWidgetDialogProps) {
  const { t } = useTranslation();

  return (
    <AlertDialog
      open={visible}
      onOpenChange={(open) => {
        if (!open) {
          onCancel();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 className="size-5 text-destructive" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            {t("home.widgets.common.deleteWidgetTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("home.widgets.common.deleteWidgetMessage")}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>
            {t("home.widgets.common.deleteWidgetCancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-background hover:bg-destructive/90"
            onClick={onConfirm}
          >
            {t("home.widgets.common.deleteWidgetConfirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
