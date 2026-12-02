
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import logo from "../assets/love-hestia-logo-3.png";

const navItemClass = `
  uppercase
  tracking-[0.15em]
  text-[16px]
  text-neutral-700
  transition-all
  duration-300
  hover:text-neutral-500
`;

const mobileSubItemClass = `
  pl-4
  text-sm
  uppercase
  tracking-[0.12em]
  text-neutral-500
  transition-all
  duration-300
  hover:text-[#98776f]
`;

function NavItemsComponent() {
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  // LOAD CART COUNT
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const cart = JSON.parse(
          localStorage.getItem("cart") || "[]"
        );

        setCartCount(
          Array.isArray(cart) ? cart.length : 0
        );
      } catch (error) {
        console.error("Unable to read cart:", error);
        setCartCount(0);
      }
    };

    updateCartCount();

    window.addEventListener("storage", updateCartCount);

    window.addEventListener("cartUpdated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cartUpdated", updateCartCount);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="w-full">

      {/* DESKTOP NAVIGATION */}
      <div className="hidden md:block">

        {/* LOGO */}
        <div className="mb-4 flex justify-center">
          <Link to="/">
            <img
              src={logo}
              alt="Love Hestia"
              className="h-32 w-auto"
            />
          </Link>
        </div>

        {/* DESKTOP MENU */}
        <ul className="flex items-center justify-center gap-12">

          <li>
            <Link to="/" className={navItemClass}>
              Home
            </Link>
          </li>

          <li>
            <Link to="/shop" className={navItemClass}>
              Shop
            </Link>
          </li>

          <li>
            <Link to="/faq" className={navItemClass}>
              FAQ's
            </Link>
          </li>

          <li>
            <Link
              to="/cart"
              className={`${navItemClass} flex items-center gap-2`}
            >
              <span style={{ fontSize: "15px" }}>
                🛒
              </span>

              <span>Cart</span>

              {cartCount > 0 && (
                <span
                  style={{
                    background: "#3d3421",
                    color: "#fff",
                    borderRadius: "999px",
                    minWidth: "18px",
                    height: "18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "10px",
                    padding: "0 4px",
                  }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </li>

        </ul>
      </div>

      {/* MOBILE NAVIGATION */}
      <div className="px-6 md:hidden">

        {/* MOBILE HEADER */}
        <div className="flex items-center justify-between">

          {/* HAMBURGER MENU */}
          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-menu"
            className="text-3xl text-neutral-700"
          >
            {menuOpen ? "×" : "☰"}
          </button>

          {/* LOGO */}
          <Link to="/" onClick={closeMenu}>
            <img
              src={logo}
              alt="Love Hestia"
              className="h-12 w-auto"
            />
          </Link>

          {/* CART */}
          <Link
            to="/cart"
            onClick={closeMenu}
            aria-label="Shopping cart"
            className="relative text-2xl"
          >
            🛒

            {cartCount > 0 && (
              <span
                className="
                  absolute
                  -right-3
                  -top-2
                  flex
                  h-[18px]
                  min-w-[18px]
                  items-center
                  justify-center
                  rounded-full
                  bg-[#3d3421]
                  px-1
                  text-[10px]
                  text-white
                "
              >
                {cartCount}
              </span>
            )}
          </Link>

        </div>

        {/* MOBILE MENU ITEMS */}
        {menuOpen && (
          <div
            id="mobile-navigation-menu"
            className="mt-6 flex flex-col gap-5 border-t border-neutral-200 py-6"
          >

            {/* HOME */}
            <Link
              to="/"
              className={navItemClass}
              onClick={closeMenu}
            >
              Home
            </Link>

            {/* SHOP */}
            <Link
              to="/shop"
              className={navItemClass}
              onClick={closeMenu}
            >
              Shop
            </Link>

            {/* SHOP BY OCCASION */}
            <div className="ml-3 flex flex-col gap-4 border-l border-[#e8dfd5] pl-4">

              <Link
                to="/shop/5?occasion=birthday"
                className={mobileSubItemClass}
                onClick={closeMenu}
              >
                Birthdays
              </Link>

              <Link
                to="/shop/5?occasion=anniversary"
                className={mobileSubItemClass}
                onClick={closeMenu}
              >
                Anniversaries
              </Link>

              <Link
                to="/shop/5?occasion=just-because-thank-you"
                className={mobileSubItemClass}
                onClick={closeMenu}
              >
                Just Because
              </Link>

              <Link
                to="/bridal-bouquet"
                className={mobileSubItemClass}
                onClick={closeMenu}
              >
                Wedding Bouquets
              </Link>

            </div>

            {/* FAQ */}
            <Link
              to="/faq"
              className={navItemClass}
              onClick={closeMenu}
            >
              FAQ's
            </Link>

          </div>
        )}

      </div>

    </nav>
  );
}

export default NavItemsComponent;
