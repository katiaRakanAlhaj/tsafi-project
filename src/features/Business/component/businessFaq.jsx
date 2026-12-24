import { imageUrl } from "../imageUrl";

const BusinessFaq = ({ section }) => {
  if (!section?.items?.length) return null;
  const image = imageUrl(section.image); // shown as soon as the API sends one

  return (
    <section className="bg-primary text-white border-b border-b-[#67D695]">
      <div className={`container7 mx-auto grid ${image ? "md:grid-cols-2" : ""} items-center gap-8 lg:gap-16 py-14 lg:py-20`}>
        {image && (
          <img src={image} alt="" className="w-full h-[18rem] md:h-[26rem] lg:h-[33rem] object-cover" />
        )}
        <div>
          <h2 className="font-bold text-[1.5rem] lg:text-[2rem] text-[#FFFB9B]">{section.title}</h2>
          {section.description && <p className="mt-3 text-base md:text-lg leading-relaxed md:leading-[2rem]">{section.description}</p>}
          <dl className="mt-6 flex flex-col gap-6">
            {section.items.map((item, i) => (
              <div key={i}>
                <dt className="font-bold text-base md:text-lg lg:text-xl">{item.title}</dt>
                <dd className="mt-2 text-base md:text-lg leading-relaxed md:leading-[1.9rem] text-[#A5E8C1]">{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default BusinessFaq;
