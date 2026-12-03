import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import i18next from "i18next";
import { X } from "lucide-react";
import { getErrorMessage } from "@/api/unwrap";
import OfferForm from "@/features/Store/component/offerForm";
import { useAddOffer } from "@/features/Store/hook/useStore";
import { toApiDateTime } from "@/utils/format";

const t = (key) => i18next.t(`store.add.${key}`);

// "إضافة عرض" — POST /v2/meals/add
const AddOffer = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const offersPath = `/${lang || "ar"}/Store/Offers`;

  const { mutate, isPending } = useAddOffer({
    onSuccess: (res) => {
      toast.success(res?.message || t("success"));
      navigate(offersPath);
    },
    onError: (error) => toast.error(getErrorMessage(error, t("failed"))),
  });

  const onSubmit = (v) => {
    const body = {
      category_id: v.category_id,
      description: v.description,
      quantity: v.quantity,
      price_before: v.price_before,
      price_after: v.price_after,
      start_time: toApiDateTime(v.start_time),
      end_time: toApiDateTime(v.end_time),
    };
    if (v.notes) body.notes = v.notes;
    mutate(body);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-[1.75rem] font-bold text-[#0E5C54]">{t("title")}</h1>
          <p className="text-sm text-[#6B7280] mt-1">{t("subtitle")}</p>
        </div>
        <Link
          to={offersPath}
          aria-label={i18next.t("store.back")}
          className="size-10 rounded-full bg-white text-[#1F2A37] flex items-center justify-center shadow-sm hover:bg-[#E8F3F1] transition-colors"
        >
          <X size={20} />
        </Link>
      </div>

      <OfferForm withCategory submitLabel={t("submit")} isPending={isPending} onSubmit={onSubmit} />
    </div>
  );
};

export default AddOffer;
