import { Header } from "../organisms/Header";
import { CategoryGrid } from "../organisms/CategoryGrid";
import { ProductGrid } from "../organisms/ProductGrid";
import { Footer } from "../organisms/Footer";

import HeroSection from "../organisms/HeroSection";
import FeaturesBanner from "../organisms/FeaturesBanner";
import PromoSection from "../organisms/PromoSection";
import CatalogStatus from "../molecules/CatalogStatus";

export const HomeTemplate = ({
  productos,
  categorias,
  catalogLoading,
  catalogError,
}) => {
  return (
    <div className="principal">
      <Header />

      <HeroSection />

      <FeaturesBanner />

      <CatalogStatus loading={catalogLoading} error={catalogError} />

      <div className="calugas-cont">
        <CategoryGrid categorias={categorias} />
      </div>

      <PromoSection />

      <div className="calugas-cont">
        {!catalogLoading && !catalogError && (
          <ProductGrid productos={productos} />
        )}
      </div>

      <Footer />
    </div>
  );
};
