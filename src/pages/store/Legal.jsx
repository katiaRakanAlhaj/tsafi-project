import i18next from "i18next";
import { ErrorState, PageHeader } from "@/component/store/ui";
import { useLegalContent } from "@/features/Legal/hook/useLegalContent";

// Privacy policy / Terms & conditions — the text comes from GET /v2/legal-content
// `field` is the key in the response: "privacy_policy" | "terms"
// `standalone`: shown on the public site (visitor not logged in), not inside the dashboard
const Legal = ({ field, titleKey, standalone = false }) => {
  const { data, isLoading, isError, refetch } = useLegalContent();
  const text = data?.[field]?.trim();

  const content = (
    <>
      <PageHeader title={i18next.t(titleKey)} />

      {isLoading ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 space-y-3 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-4 rounded bg-[#EEF0F2]" style={{ width: `${95 - (i % 3) * 15}%` }} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : text ? (
        <article className="bg-white rounded-3xl p-6 sm:p-8 text-[#374151] leading-8 whitespace-pre-line break-words">
          {text}
        </article>
      ) : (
        <div className="bg-white rounded-3xl py-14 px-6 text-center text-[#6B7280]">
          {i18next.t("store.legal.empty")}
        </div>
      )}
    </>
  );

  if (!standalone) return content;
  return (
    <section className="bg-[#F5F5F4] py-10 md:py-14">
      <div className="max-w-4xl mx-auto px-5">{content}</div>
    </section>
  );
};

export default Legal;
