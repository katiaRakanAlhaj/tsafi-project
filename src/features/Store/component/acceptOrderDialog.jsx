import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import i18next from "i18next";
import PrimaryButton from "@/component/ux/primaryButton";
import { FormField, Spinner, inputClasses } from "@/component/ux/formField";
import { getErrorMessage } from "@/api/unwrap";
import { useAcceptOrder } from "../hook/useStore";

const schema = () =>
  z.object({
    code: z.string().trim().min(1, i18next.t("store.accept.code_required")),
  });

// Opens with the order number already filled in (`code` from the order response,
// e.g. "ORD-6B1E5F04C8E03"), then POST /orders/acceptOrder { id_order, code }
const AcceptOrderDialog = ({ orderId, orderCode, open, onClose }) => {
  const dialogRef = useRef(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema()), defaultValues: { code: "" } });

  const { mutate, isPending } = useAcceptOrder({
    onSuccess: (res) => {
      toast.success(res?.message || i18next.t("store.accept.success"));
      onClose();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, i18next.t("store.accept.failed"))),
  });

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      reset({ code: String(orderCode ?? "") });
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, orderCode, reset]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl p-0 backdrop:bg-black/40"
    >
      <form
        onSubmit={handleSubmit(({ code }) => mutate({ id_order: orderId, code }))}
        noValidate
        className="p-6 bg-[#F8F3EF]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0E5C54]">
              {i18next.t("store.accept.title")}
            </h2>
            <p className="text-sm text-[#6B7280] mt-1">{i18next.t("store.accept.subtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="size-9 rounded-full bg-white text-[#374151] flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <FormField
          id="order-number"
          label={i18next.t("store.accept.code")}
          error={errors.code?.message}
          className="mt-5"
        >
          <input
            id="order-number"
            dir="ltr"
            autoComplete="off"
            autoFocus
            className={`${inputClasses} text-center text-lg font-bold tracking-wide ${
              errors.code ? "ring-1 ring-red-500" : ""
            }`}
            {...register("code")}
          />
        </FormField>

        <PrimaryButton
          type="submit"
          disabled={isPending}
          className="w-full mt-6 !h-12 !rounded-xl"
        >
          {isPending ? <Spinner /> : i18next.t("store.accept.submit")}
        </PrimaryButton>
      </form>
    </dialog>
  );
};

export default AcceptOrderDialog;
