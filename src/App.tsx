import { MarketProvider, useMarket } from './context/MarketContext';
import { StoreHeader } from './components/StoreHeader';
import { StoreFooter } from './components/StoreFooter';
import { StorefrontHome } from './components/StorefrontHome';
import { ProductDetailView } from './components/ProductDetailView';
import { CartCheckoutView } from './components/CartCheckoutView';
import { AdminPanelView } from './components/AdminPanelView';
import { LearningView } from './components/LearningView';
import { TrackingView } from './components/TrackingView';
import { WishlistDrawer } from './components/WishlistDrawer';
import { Toast } from './components/Toast';

function MarketShell() {
  const { view } = useMarket();

  if (view === 'admin') {
    return (
      <>
        <AdminPanelView />
        <Toast />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <StoreHeader />
      <div className="flex-1 flex flex-col">
        {view === 'home' && <StorefrontHome />}
        {view === 'product' && <ProductDetailView />}
        {view === 'cart' && <CartCheckoutView />}
        {view === 'learning' && <LearningView />}
        {view === 'tracking' && <TrackingView />}
      </div>
      <StoreFooter />
      <WishlistDrawer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <MarketProvider>
      <MarketShell />
    </MarketProvider>
  );
}
