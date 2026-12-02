
import ProductDetailPage from "./pages/product-detail-page";
import "./App.css";

import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";

import CartPage from "./pages/cart-page";
import HomePage from "./pages/home-page";
import ShopPage from "./pages/shop-page";
import CustomizePage from "./pages/customize-page";
import BridalBouquetPage from "./pages/bridal-bouquet-page";
import FaqPage from "./pages/faq-page";
import ProductsPage from "./pages/products-page";
import OrderPage from "./pages/order-page";
import RootLayout from "./root";
import WorkshopPage from "./pages/workshop-page";
import WeddingsEventsPage from "./pages/weddings-events-page";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [

      // HOME
      {
        path: "/",
        element: <HomePage />,
      },

      // SHOP
      {
        path: "/shop",
        element: <ShopPage />,
      },

      // PRODUCT COLLECTIONS AND OCCASION FILTERS
      {
        path: "/shop/:id",
        element: <ProductsPage />,
      },

      // PRODUCT DETAILS
      {
        path: "/product/:id",
        element: <ProductDetailPage />,
      },

      // CUSTOMER ORDERS
      {
        path: "/order",
        element: <OrderPage />,
      },

      // SHOPPING CART
      {
        path: "/cart",
        element: <CartPage />,
      },

      // CUSTOM ARRANGEMENTS
      {
        path: "/customize",
        element: <CustomizePage />,
      },

      // BRIDAL BOUQUETS
      {
        path: "/bridal-bouquet",
        element: <BridalBouquetPage />,
      },

      // FLOWER WORKSHOP
      {
        path: "/workshop",
        element: <WorkshopPage />,
      },

      // WEDDINGS AND EVENTS
      {
        path: "/weddings-events",
        element: <WeddingsEventsPage />,
      },

      // FAQ
      {
        path: "/faq",
        element: <FaqPage />,
      },

    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
