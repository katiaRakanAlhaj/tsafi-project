import BusinessBenefits from "@/features/Business/component/businessBenefits";
import BusinessFaq from "@/features/Business/component/businessFaq";
import BusinessHero from "@/features/Business/component/businessHero";
import BusinessIntroduction from "@/features/Business/component/businessIntroduction";
import BusinessSteps from "@/features/Business/component/businessSteps";
import { useFetchBusinessPage } from "@/features/Business/hook/useFetchBusiness";
import Loader from "@/component/loader/loader";
import ScrollToTop from "@/component/ScrollToTop/ScrollToTop";
import MetaHelmet from "@/component/metaHelmet/metaHelmet";
import ErrorMessageNetwork from "@/component/errorMessage/errorMessage";

// "الأعمال" — every text and image comes from GET /v2/website/business
const Business = () => {
  const { data: sections, isLoading, error } = useFetchBusinessPage();

  if (isLoading) return <Loader />;
  if (error) return <ErrorMessageNetwork />;

  return (
    <div>
      <ScrollToTop />
      <MetaHelmet title={sections.hero?.title} description={sections.hero?.description} />
      <BusinessHero section={sections.hero} />
      <BusinessIntroduction section={sections.introduction} />
      <BusinessBenefits section={sections.benefits} />
      <BusinessSteps section={sections.how_it_works} />
      <BusinessFaq section={sections.faq} />
    </div>
  );
};

export default Business;
