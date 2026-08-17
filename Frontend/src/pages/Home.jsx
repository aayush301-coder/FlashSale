import Navbar from "../components/Navbar";
import FlashBanner from "../components/FlashBanner";
import CategoryStrip from "../components/CategoryStrip";
import ProductSection from "../components/product/ProductSection";
import UpcomingSales from "../components/sales/UpcomingSales";
import PastSalesSection from "../components/sales/PastSalesSection";
import LiveActivity from "../components/activity/LiveActivity";
import MainLayout from "../layouts/MainLayout";

export default function Home() {
  return (
    <>
      <Navbar />
      <MainLayout sidebar={<LiveActivity />}>
        <FlashBanner />
        <CategoryStrip />
        <ProductSection />
        <UpcomingSales />
        <PastSalesSection />
      </MainLayout>
    </>
  );
}
