import { Link } from "react-router-dom";

import Transition from "../components/Transition";
import Marquee from "../components/Marquee";
import Parallax from "../components/motion/Parallax";
import SplitHeading from "../components/motion/SplitHeading";
import Reveal from "../components/motion/Reveal";

import Hero from "../components/home/Hero";
import Showcase from "../components/home/Showcase";
import FeaturedRail from "../components/home/FeaturedRail";
import CollectionGrid from "../components/home/CollectionGrid";
import Manifesto from "../components/home/Manifesto";
import Testimonials from "../components/home/Testimonials";
import ServicePoints from "../components/home/ServicePoints";

import { MARQUEE_WORDS } from "../data/site";
import {
  useGetFeaturedProductsQuery,
  useGetLatestProductsQuery,
} from "../redux/queries/productApi";

/** Endpoints return either a bare array or `{ products: [...] }`. */
const asProducts = (payload) =>
  Array.isArray(payload) ? payload : Array.isArray(payload?.products) ? payload.products : [];

export default function Home() {
  const { data: latest, isLoading: loadingLatest } = useGetLatestProductsQuery();
  const { data: featured, isLoading: loadingFeatured } = useGetFeaturedProductsQuery();

  const latestProducts = asProducts(latest);
  const featuredProducts = asProducts(featured);

  return (
    <Transition>
      <main>
        <Hero />

        <div className="border-y border-ink-line py-5">
          <Marquee
            items={MARQUEE_WORDS}
            className="text-ink-muted"
            itemClassName="whitespace-nowrap font-mono text-micro uppercase"
          />
        </div>

        <FeaturedRail
          eyebrow="New this week"
          title="Just landed."
          products={latestProducts}
          isLoading={loadingLatest}
          to="/shop?sort=new"
          linkLabel="All new arrivals"
        />

        <Showcase />

        <CollectionGrid />

        {/* Editorial split */}
        <section className="section shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-gutter">
            <div className="lg:col-span-5">
              <Reveal as="p" className="eyebrow" duration={0.6}>
                The fabric
              </Reveal>
              <SplitHeading className="mt-6 text-title font-medium">
                420gsm, brushed twice, cut once.
              </SplitHeading>
              <Reveal delay={0.15} className="mt-8 max-w-prose text-pretty leading-relaxed text-ink-muted">
                Our fleece is knitted from long-staple cotton, washed to take the shrink out before
                it is cut, then brushed on the inside so it softens rather than thins. It is heavier
                than you expect in the hand and lighter than you expect on the shoulders.
              </Reveal>
              <Reveal delay={0.25} className="mt-10">
                <Link to="/about" className="btn btn-ghost">
                  <span>How it is made</span>
                </Link>
              </Reveal>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-6 lg:col-start-7">
              <Parallax
                src="/about/tool-2.jpg"
                alt="Fabric on the roll"
                className="aspect-[3/4] rounded-card"
                speed={0.14}
              />
              <Parallax
                src="/about/tool-5.jpg"
                alt="Stitching detail"
                className="mt-12 aspect-[3/4] rounded-card"
                speed={0.2}
              />
            </div>
          </div>
        </section>

        <FeaturedRail
          eyebrow="Most wanted"
          title="The pieces people come back for."
          products={featuredProducts.length > 0 ? featuredProducts : latestProducts}
          isLoading={loadingFeatured && loadingLatest}
          to="/shop"
          linkLabel="Shop everything"
        />

        <Manifesto />
        <Testimonials />
        <ServicePoints />
      </main>
    </Transition>
  );
}
