import { Header } from "@/components/layout/header";
import { StoreList } from "@/components/stores/store-list";

export default function StoresPage() {
  return (
    <div>
      <Header
        title="Store Explorer"
        description="Browse and analyze all Marco's Pizza locations"
      />
      <div className="p-8">
        <StoreList />
      </div>
    </div>
  );
}
