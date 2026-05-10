import SectionHeading from '../components/SectionHeading';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
      <div className="text-center">
        <SectionHeading soft="ABOUT " strong="US" />
      </div>

      <div className="mt-12 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Visual side */}
        <div className="relative">
          <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
            <div className="relative w-full h-full">
              <img
                src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=900&q=80"
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-tr from-black/40 via-transparent to-transparent" />
            </div>
          </div>
          {/* Floating accent */}
          <div className="hidden sm:block absolute -bottom-6 -right-6 w-40 h-40 bg-brand-accent/10 -z-10" />
          <div className="hidden sm:block absolute -top-6 -left-6 w-24 h-24 border-2 border-brand-ink -z-10" />
        </div>

        {/* Copy side */}
        <div className="space-y-6 text-gray-600 leading-relaxed">
          <p>
            Welcome to <strong className="text-brand-ink">OTX</strong>, your premier destination for authentic streetwear
            and urban fashion. Founded with a passion for style and self-expression, we&apos;ve been crafting quality apparel
            that speaks to the heart of street culture since our inception.
          </p>
          <p>
            Our collection features carefully designed pieces that blend comfort with contemporary urban aesthetics.
            From our signature t-shirts to our distinctive accessories, each item is created with attention to detail
            and a commitment to quality that our customers have come to trust and expect.
          </p>

          <div className="pt-4">
            <h3 className="text-lg font-extrabold tracking-tight">Our Mission</h3>
            <p className="mt-3">
              At OTX, our mission is to redefine streetwear culture by creating authentic, high-quality apparel
              that empowers self-expression. We strive to build a community where style meets comfort, and where
              every piece tells a unique story of urban creativity and individual flair.
            </p>
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 border-y border-gray-100 py-10">
        {[
          { num: '10K+', label: 'Happy Customers' },
          { num: '200+', label: 'Unique Designs' },
          { num: '5+', label: 'Years Crafting' },
          { num: '24/7', label: 'Support' },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {s.num}
            </p>
            <p className="mt-2 text-xs sm:text-sm text-gray-500 uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
