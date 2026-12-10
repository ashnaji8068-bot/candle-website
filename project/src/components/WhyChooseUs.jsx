
function WhyChooseUs() {
  const features = [
    {
      id: 1,
      title: "Handcrafted",
      description: "Made with love and care",
      color: "bg-[#F3DFCC]",
      icon: "♡"
    },
    {
      id: 2,
      title: "Lovely Scents",
      description: "Beautiful fragrances",
      color: "bg-[#EBCBD2]",
      icon: "✧"
    },
    {
      id: 3,
      title: "Perfect Gifts",
      description: "Special gifts for every moment",
      color: "bg-[#DCD6E9]",
      icon: "♡"
    }
  ];

  return (
    <section className="py-16 px-6 bg-[#FFF9F1]">
      <h2 className="text-3xl text-center font-serif text-[#765B46]">
        Why Choose Us
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {features.map((feature) => (
          <div
            key={feature.id}
            className={`${feature.color} rounded-2xl p-8 text-center`}
          >
            <p className="text-4xl text-[#765B46]">
              {feature.icon}
            </p>

            <h3 className="text-xl font-serif text-[#765B46] mt-4">
              {feature.title}
            </h3>

            <p className="text-[#967B68] mt-2">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WhyChooseUs;
