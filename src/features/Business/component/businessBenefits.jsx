import { imageUrl } from "../imageUrl";

const BusinessBenefits = ({ section }) => {
  if (!section?.items?.length) return null;

  return (
    <section className="container7 mx-auto pb-14 lg:pb-24 text-center">
      <h2 className="font-bold text-[1.5rem] lg:text-[2rem] uppercase text-[#FF914D]">{section.title}</h2>
      {section.description && (
        <p className="mt-4 mx-auto max-w-2xl text-base md:text-lg leading-relaxed md:leading-[2rem] text-[#1F5852]">{section.description}</p>
      )}
      <div className="mt-10 lg:mt-14 flex flex-wrap justify-center gap-10">
        {section.items.map((item, i) => {
          const icon = imageUrl(item.image);
          return (
            <div key={i} className="w-full sm:w-[17rem] lg:w-[19rem] flex flex-col items-center">
              {icon && <img src={icon} alt="" className="h-20 max-w-32 object-contain" />}
              <h3 className="mt-5 font-bold text-lg md:text-xl lg:text-2xl text-primary">{item.title}</h3>
              <p className="mt-3 text-base md:text-lg leading-relaxed md:leading-[1.9rem] text-[#1F5852]">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BusinessBenefits;
