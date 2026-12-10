import vanilla from "../assets/vanilla-dream.png";
import bubble from "../assets/bubble-bliss.png";
import lavender from "../assets/lavender Glow.png";
import { useNavigate } from "react-router-dom";


function OurCollection() {
  const navigate = useNavigate();
  
  const products = [
    {
      id: 1,
      name: "Vanilla Dream",
      price: 299,
      type: "Scented",
      color: "bg-[#F3DFCC]",
      image: vanilla
    },
    {
      id: 4,
name: "Bubble Bliss",
      price: 249,
      type: "Decorative",
      color: "bg-[#EBCBD2]",
      image: bubble
    },
    {
      id: 3,
      name: "Lavender Glow",
      price: 349,
      type: "Floral",
      color: "bg-[#DCD6E9]",
      image:lavender
    }
  ];

  return (
    <section className="py-16 px-6 bg-[#FFF9F1]">
      <h2 className="text-3xl text-center font-serif text-[#765B46]">
        Our Collection
      </h2>

      <p className="text-center text-[#967B68] mt-3">
        Find your little moment of happiness ♡
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">

        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl p-6 text-center shadow-sm"
          >
            <div className={`h-56 ${product.color} rounded-xl flex items-center justify-center`}>
              <img
  src={product.image}
  alt={product.name}
  onClick={() => navigate(`/products/${product.id}`)}
  className="h-40 w-40 object-contain rounded-xl cursor-pointer"
/>
            </div>

            <h3 className="text-xl font-serif text-[#765B46] mt-5">
              {product.name}
            </h3>

            <p className="text-[#967B68] mt-2">
              {product.type}
            </p>

            <p className="font-semibold text-[#765B46] mt-3">
              ₹{product.price}
            </p>
          </div>
        ))}

      </div>
    </section>
  );
}

export default OurCollection;
