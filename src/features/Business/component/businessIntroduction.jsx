import { imageUrl } from "../imageUrl";

const BusinessIntroduction = ({ section }) => {
  if (!section) return null;
  const image = imageUrl(section.image);

  return (
    <section className="container7 mx-auto grid md:grid-cols-12 items-center gap-8 lg:gap-16 py-14 lg:py-24">
      {image && (
        <img src={image} alt="" className="md:col-span-5 w-full h-[18rem] lg:h-[26rem] object-contain" />
      )}
      <div className={image ? "md:col-span-7" : "md:col-span-12"}>
        <h2 className="font-bold text-[1.5rem] lg:text-[2rem] uppercase text-[#FF914D]">{section.title}</h2>
        {section.description && (
          <p className="mt-5 text-base md:text-lg lg:text-xl leading-relaxed md:leading-[2rem] lg:leading-[2.2rem] text-[#1F5852] whitespace-pre-line">
            {section.description}
          </p>
        )}
      </div>
    </section>
  );
};

export default BusinessIntroduction;
