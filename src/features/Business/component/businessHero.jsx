import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useIsGuest, useIsLoggedIn } from "@/utils/auth";
import { imageUrl } from "../imageUrl";

const BusinessHero = ({ section }) => {
  const { t } = useTranslation();
  const { lang } = useParams();
  // Same rule as the navbar: no sign-up for a store that already has an account
  const isLoggedIn = useIsLoggedIn();
  const isGuest = useIsGuest();

  if (!section) return null;
  const image = imageUrl(section.image);

  return (
    <section className="bg-primary text-white">
      <div className={`container7 mx-auto grid ${image ? "md:grid-cols-2" : ""} items-center gap-8 lg:gap-16 pt-8 pb-12 lg:pt-10 lg:pb-20`}>
        {image && (
          <img src={image} alt="" className="w-full h-[18rem] md:h-[26rem] lg:h-[33rem] object-cover" />
        )}
        <div>
          <h1 className="font-bold text-2xl md:text-[2.5rem] lg:text-[3.5rem] leading-[1.25] uppercase">
            {section.title}
          </h1>
          {section.description && (
            <p className="mt-5 text-base md:text-lg leading-relaxed md:leading-[2rem] text-white/90 max-w-xl">{section.description}</p>
          )}
          {!isLoggedIn && !isGuest && (
            <Link
              to={`/${lang || "ar"}/SignUp`}
              className="mt-8 inline-flex items-center justify-center w-full md:w-auto h-[3.3rem] px-10 rounded-full bg-[#F5F5F5] text-black text-base md:text-lg font-semibold hover:bg-white transition-colors"
            >
              {t("sign_up")}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default BusinessHero;
