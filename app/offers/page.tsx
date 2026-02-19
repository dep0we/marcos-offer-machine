import { Header } from "@/components/layout/header";
import { OfferCatalogGrid } from "@/components/offers/offer-catalog-grid";

export default function OffersPage() {
  return (
    <div>
      <Header title="Offer Catalog" description="Browse all available promotional offer templates" />
      <div className="p-8">
        <OfferCatalogGrid />
      </div>
    </div>
  );
}
