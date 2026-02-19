import { Header } from "@/components/layout/header";
import { StoreDetailTabs } from "@/components/stores/store-detail-tabs";

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return (
    <div>
      <Header
        title={`Store: ${storeId}`}
        description="Store details and performance analysis"
      />
      <div className="p-8">
        <StoreDetailTabs storeId={storeId} />
      </div>
    </div>
  );
}
