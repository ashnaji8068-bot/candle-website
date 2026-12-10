import OurCollection from "../components/OurCollection.jsx";
import { useNavigate } from "react-router-dom";
import WhyChooseUs from "../components/WhyChooseUs.jsx";
import Footer from "../components/Footer.jsx";

import candleImage from "../assets/glow-theory-candles.png";

function Home() {

  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8F1E5] text-[#765B46] px-6 md:px-16 py-5">

 

     <section className="flex flex-col md:flex-row items-center justify-between gap-12 mt-16">

        <div className="w-full md:w-[30%]">

         <img
  src={candleImage}
  alt="Glow Berry candles"
  className="w-full max-h-[650px] object-cover rounded-2xl"
/>
        </div>

        <div className="w-full md:w-[55%] text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold tracking-[4px] text-[#526344] mb-5">
  GLOW BERRY
</h1>
          <h2 className="text-2xl md:text-3xl font-semibold text-[#765B46] mb-5">
  Every glow tells a story.
</h2>
          <p className="text-lg leading-8 text-[#765B46] mb-8">
  Bring warmth and happiness to your space.
</p>

          <button
  onClick={() => navigate("/products")}
  className="bg-[#526344] text-white px-8 py-4 rounded-lg text-base hover:bg-[#3f5035] transition duration-300"
>
  Shop Now →
</button>
        </div>

      </section>
      <OurCollection />
      <WhyChooseUs />
      <Footer />

    </div>
  );
}

export default Home;