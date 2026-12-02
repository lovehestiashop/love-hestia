
import { useEffect, useMemo, useState } from "react";
import {
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import HeaderComponent from "../components/header";
import FooterComponent from "../components/footer";
import { productService } from "../services/product-service";

const PRODUCT_TYPE_MAP = {
  7: "Flower Dome",
  6: "Vase Arrangements",
  5: "Flower Bouquets",
  78: "Valentine's Day",
};

const STORAGE_KEY = "all_products";

// OCCASIONS CONFIGURED IN WORDPRESS.
const OCCASION_CONFIG = [
  {
    name: "Birthday",
    slug: "birthday",
  },
  {
    name: "Anniversary",
    slug: "anniversary",
  },
  {
    name: "Just Because / Thank You",
    slug: "just-because-thank-you",
  },
  {
    name: "Graduation / Congratulations",
    slug: "graduation-congratulations",
  },
];

// GET OCCASION IDS ASSIGNED TO A PRODUCT.
function getProductOccasionIds(product) {
  const assigned =
    product?.occasions ??
    product?.occasion ??
    [];

  const values = Array.isArray(assigned)
    ? assigned
    : [assigned];

  return values
    .map((value) => {
      if (value && typeof value === "object") {
        return Number(value.id ?? value.term_id);
      }

      return Number(value);
    })
    .filter((value) => Number.isFinite(value));
}

function ProductsPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  // READ AND UPDATE URL QUERY PARAMETERS.
  const [searchParams, setSearchParams] = useSearchParams();

  const productTypeId = Number(id);

  const [products, setProducts] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sortOrder, setSortOrder] = useState("high-to-low");
  const [selectedOccasion, setSelectedOccasion] = useState("");

  // --------------------------------------------------
  // LOAD PRODUCTS AND OCCASIONS FROM WORDPRESS.
  // --------------------------------------------------

  useEffect(() => {
    let isActive = true;

    async function loadData() {
      const results = await Promise.allSettled([
        productService.getAll(),
        productService.getOccasions(),
      ]);

      if (!isActive) return;

      const productsResult = results[0];
      const occasionsResult = results[1];

      // LOAD PRODUCTS.
      if (productsResult.status === "fulfilled") {
        const data = Array.isArray(productsResult.value)
          ? productsResult.value
          : [];

        setProducts(data);

        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
          );
        } catch (err) {
          console.error(
            "Unable to cache products:",
            err
          );
        }

      } else {
        console.error(
          "Failed to load products:",
          productsResult.reason
        );
      }

      // LOAD OCCASIONS.
      if (occasionsResult.status === "fulfilled") {
        setOccasions(
          Array.isArray(occasionsResult.value)
            ? occasionsResult.value
            : []
        );

      } else {
        console.error(
          "Failed to load occasions:",
          occasionsResult.reason
        );
      }

      setLoading(false);
    }

    loadData();

    return () => {
      isActive = false;
    };
  }, []);

  // --------------------------------------------------
  // MATCH OCCASIONS WITH WORDPRESS TERM IDS.
  // --------------------------------------------------

  const occasionOptions = useMemo(() => {
    return OCCASION_CONFIG
      .map((config) => {
        const matchingTerm = occasions.find(
          (term) =>
            String(term.slug || "").toLowerCase() === config.slug
        );

        if (!matchingTerm) {
          return null;
        }

        return {
          id: matchingTerm.id,
          name: config.name,
          slug: config.slug,
        };
      })
      .filter(Boolean);
  }, [occasions]);

  // --------------------------------------------------
  // AUTOMATICALLY SELECT OCCASION FROM NAVIGATION URL.
  // --------------------------------------------------

  useEffect(() => {
    const requestedSlug = searchParams.get("occasion");

    // No occasion in URL: show all occasions.
    if (!requestedSlug) {
      setSelectedOccasion("");
      return;
    }

    // Wait until WordPress occasions have loaded.
    if (loading) {
      return;
    }

    const matchingOccasion = occasionOptions.find(
      (occasion) => occasion.slug === requestedSlug
    );

    if (matchingOccasion) {
      setSelectedOccasion(String(matchingOccasion.id));
    } else {
      console.warn(
        "The requested occasion was not found in WordPress:",
        requestedSlug,
        occasionOptions
      );

      setSelectedOccasion("");
    }
  }, [searchParams, occasionOptions, loading]);

  // --------------------------------------------------
  // FIND SELECTED OCCASION NAME.
  // --------------------------------------------------

  const selectedOccasionName = occasionOptions.find(
    (occasion) =>
      String(occasion.id) === String(selectedOccasion)
  )?.name;

  // CHANGE HEADING WHEN AN OCCASION IS SELECTED.
  const pageTitle = selectedOccasionName
    ? `Arrangements for ${selectedOccasionName}`
    : PRODUCT_TYPE_MAP[productTypeId] || "Products";

  // --------------------------------------------------
  // HANDLE MANUAL OCCASION FILTER CHANGES.
  // KEEP THE URL IN SYNC WITH THE DROPDOWN.
  // --------------------------------------------------

  const handleOccasionChange = (event) => {
    const value = event.target.value;

    setSelectedOccasion(value);

    const matchingOccasion = occasionOptions.find(
      (occasion) => String(occasion.id) === value
    );

    const nextParams = new URLSearchParams(searchParams);

    if (matchingOccasion) {
      nextParams.set("occasion", matchingOccasion.slug);
    } else {
      nextParams.delete("occasion");
    }

    setSearchParams(nextParams, {
      replace: true,
    });
  };

  // --------------------------------------------------
  // FILTER PRODUCTS BY COLLECTION OR GLOBAL OCCASION.
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    const selectedOccasionId = selectedOccasion
      ? Number(selectedOccasion)
      : null;

    return products
      .filter((item) => {

        // WHEN AN OCCASION IS SELECTED:
        // Show matching products across ALL collections.
        if (selectedOccasionId !== null) {
          const assignedOccasionIds =
            getProductOccasionIds(item);

          return assignedOccasionIds.includes(
            selectedOccasionId
          );
        }

        // WHEN ALL OCCASIONS IS SELECTED:
        // Show products belonging to the current collection.
        return (
          item["product-type"]?.includes(productTypeId) ??
          false
        );
      })
      .sort((a, b) => {

        // CHECK PRODUCT AVAILABILITY.
        const stockA = Number(a.acf?.stock ?? 0);
        const stockB = Number(b.acf?.stock ?? 0);

        const availableA = stockA > 0;
        const availableB = stockB > 0;

        // AVAILABLE PRODUCTS ALWAYS APPEAR FIRST.
        if (availableA !== availableB) {
          return availableA ? -1 : 1;
        }

        // SORT BY PRICE.
        const priceA = Number(
          a.acf?.price ??
          a.meta?.price ??
          a.price ??
          0
        );

        const priceB = Number(
          b.acf?.price ??
          b.meta?.price ??
          b.price ??
          0
        );

        return sortOrder === "low-to-high"
          ? priceA - priceB
          : priceB - priceA;
      });

  }, [
    products,
    productTypeId,
    selectedOccasion,
    sortOrder,
  ]);

  // --------------------------------------------------
  // LOADING DISPLAY.
  // --------------------------------------------------

  if (loading) {
    return (
      <p className="py-24 text-center text-lg text-neutral-600 md:text-xl">
        Loading products...
      </p>
    );
  }

  // --------------------------------------------------
  // PAGE DISPLAY.
  // --------------------------------------------------

  return (
    <div className="bg-[#faf9f7]">

      <HeaderComponent />

      <section className="py-20 md:py-24">

        {/* PAGE TITLE */}
        <h2
          className="
            mb-8
            text-center
            text-[36px]
            font-light
            leading-none
            text-neutral-700
            md:text-[72px]
          "
          style={{
            fontFamily: "'Cormorant Garamond', serif",
          }}
        >
          {pageTitle}
        </h2>

        {/* SHOP BY OCCASION AND PRICE SORTING */}
        <div
          className="
            mx-auto
            mb-10
            flex
            max-w-7xl
            flex-col
            gap-4
            px-5
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >

          {/* OCCASION FILTER */}
          <label
            className="
              flex
              flex-col
              items-start
              gap-2
              text-sm
              text-neutral-700
            "
          >
            <span className="whitespace-nowrap">
              Shop by Occasion:
            </span>

            <select
              value={selectedOccasion}
              onChange={handleOccasionChange}
              className="
                w-full
                min-w-[240px]
                cursor-pointer
                border
                border-neutral-300
                bg-white
                px-3
                py-2
                text-sm
                text-neutral-700
                focus:outline-none
                focus:ring-1
                focus:ring-neutral-500
              "
            >
              <option value="">
                All Occasions
              </option>

              {occasionOptions.map((occasion) => (
                <option
                  key={occasion.id}
                  value={String(occasion.id)}
                >
                  {occasion.name}
                </option>
              ))}
            </select>
          </label>

          {/* PRICE SORTING */}
          <label
            className="
              flex
              flex-col
              items-start
              gap-2
              text-sm
              text-neutral-700
              sm:flex-row
              sm:items-center
            "
          >
            <span className="whitespace-nowrap">
              Sort by price:
            </span>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="
                w-full
                max-w-[190px]
                cursor-pointer
                border
                border-neutral-300
                bg-white
                px-3
                py-2
                text-sm
                text-neutral-700
                focus:outline-none
                focus:ring-1
                focus:ring-neutral-500
              "
            >
              <option value="high-to-low">
                Highest to lowest
              </option>

              <option value="low-to-high">
                Lowest to highest
              </option>
            </select>
          </label>

        </div>

        {/* PRODUCT GRID */}
        {filteredProducts.length === 0 ? (
          <p className="py-12 text-center text-neutral-600">
            {selectedOccasion
              ? "No arrangements found for this occasion. Please try another option."
              : "No products are currently available in this collection."}
          </p>
        ) : (
          <div
            className="
              mx-auto
              grid
              max-w-7xl
              grid-cols-2
              gap-x-6
              gap-y-12
              px-5
              md:grid-cols-3
              md:gap-x-10
              md:gap-y-16
            "
          >
            {filteredProducts.map((item) => {
              const imageUrl =
                item._embedded?.["wp:featuredmedia"]?.[0]
                  ?.source_url || "/placeholder.jpg";

              const price =
                item.acf?.price ??
                item.meta?.price ??
                item.price ??
                0;

              const stock = Number(item.acf?.stock ?? 0);
              const isAvailable = stock > 0;

              return (
                <div
                  key={item.id}
                  className="group flex flex-col"
                >

                  {/* PRODUCT IMAGE */}
                  <div
                    className="
                      relative
                      aspect-[3/4]
                      cursor-pointer
                      overflow-hidden
                    "
                    onClick={() =>
                      navigate(`/product/${item.id}`, {
                        state: {
                          product: item,
                        },
                      })
                    }
                  >
                    <img
                      src={imageUrl}
                      alt={item.title?.rendered || "Product"}
                      loading="lazy"
                      className="
                        h-full
                        w-full
                        object-cover
                        transition-transform
                        duration-700
                        ease-out
                        group-hover:scale-105
                      "
                    />

                    {/* SOLD OUT BADGE */}
                    {!isAvailable && (
                      <div
                        className="
                          pointer-events-none
                          absolute
                          bottom-2
                          left-2
                          z-10
                        "
                      >
                        <span
                          className="
                            inline-block
                            rounded-full
                            bg-[#f5eedc]
                            px-3
                            py-1
                            text-[11px]
                            font-medium
                            tracking-wide
                            text-[#6b624f]
                          "
                        >
                          Sold out
                        </span>
                      </div>
                    )}

                  </div>

                  {/* PRODUCT NAME AND PRICE */}
                  <div className="mt-5 text-center">

                    <h3
                      className="
                        text-[20px]
                        font-semibold
                        leading-tight
                        text-neutral-700
                        md:text-[28px]
                      "
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                      }}
                    >
                      {item.title?.rendered || "Product"}
                    </h3>

                    <p
                      className="
                        mt-2
                        text-[16px]
                        tracking-wide
                        text-neutral-600
                        md:text-[18px]
                      "
                    >
                      ₱
                      {Number(price).toLocaleString("en-PH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

      <FooterComponent />

    </div>
  );
}

export default ProductsPage;
