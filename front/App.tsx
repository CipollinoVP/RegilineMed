import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Header from "./reusable_sections/Header"
import Footer from "./reusable_sections/Footer"
import HomePage from "./pages/Home/Home"
import CompanyPage from "./pages/Company/Company"
import OurProductsPage from "./pages/OurProducts/OurProducts"
import ContactPage from "./pages/Contact/Contact"
import ProductPage from "./pages/Product/Product"
import SearchTemplatePage from "./templates/SearchTemplate/SearchTemplate"
import NotFoundTemplatePage from "./templates/NotFoundTemplate/NotFoundTemplate"
import PrivacyPolicyPage from "./pages/Legal/PrivacyPolicy"
import TermsOfUsePage from "./pages/Legal/TermsOfUse"

/** Общий фон сайта (обе темы): золотые контурные линии «хребта», как в светлом макете. */
const RIDGE_SLOPE =
    "M-220 615C-62 610 85 545 195 469L395 317Q433 287 470 322L543 394Q569 420 598 401L669 352Q691 337 716 356L778 404Q808 427 840 394L959 261Q995 222 1035 256L1238 425Q1410 566 1660 574";
const RIDGE_LINES = Array.from({ length: 18 }, (_, i) => ({
    dx: -11 * i,
    dy: -103 + 17 * i,
    opacity: +(0.27 + (0.46 * i) / 17).toFixed(2),
}));

function RidgeLines() {
    return (
        <svg className="site-backdrop__lines" viewBox="0 0 1440 750" preserveAspectRatio="xMidYMid slice" focusable="false">
            <defs>
                <linearGradient id="ridge-lumen" x1="0" x2="1" y1="0" y2=".6">
                    <stop stopColor="#D1AC75" stopOpacity=".48" />
                    <stop offset=".52" stopColor="#C99E60" />
                    <stop offset="1" stopColor="#E6C894" stopOpacity=".68" />
                </linearGradient>
                <path id="ridge-slope" d={RIDGE_SLOPE} />
            </defs>
            <g fill="none" stroke="url(#ridge-lumen)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {RIDGE_LINES.map(({ dx, dy, opacity }) => (
                    <use key={dy} href="#ridge-slope" transform={`translate(${dx} ${dy})`} opacity={opacity} />
                ))}
            </g>
        </svg>
    );
}

function ScrollToTop() {
    const { pathname, search } = useLocation();
    useEffect(() => {
        if (!window.location.hash) window.scrollTo(0, 0);
    }, [pathname, search]);
    return null;
}

function AppRoutes() {
    const location = useLocation();

    return (
            <Routes key={location.pathname} >
            <Route path="/" element={<HomePage />} />
            <Route path="/HomePage" element={<HomePage />} />
            <Route path="/главная" element={<HomePage />} />
            <Route path="/CompanyPage" element={<CompanyPage />} />
            <Route path="/компания" element={<CompanyPage />} />
            <Route path="/OurProductsPage" element={<OurProductsPage />} />
            <Route path="/наша-продукция" element={<OurProductsPage />} />
            <Route path="/ContactPage" element={<ContactPage />} />
            <Route path="/контакты" element={<ContactPage />} />
            <Route path="/ProductPage" element={<ProductPage />} />
            <Route path="/страница-товара" element={<ProductPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/политика-конфиденциальности" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfUsePage />} />
            <Route path="/пользовательское-соглашение" element={<TermsOfUsePage />} />
            <Route path="/search" element={<SearchTemplatePage />} />
            <Route path="/search/:query" element={<SearchTemplatePage />} />
            <Route path="/404" element={<NotFoundTemplatePage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
    );
}

function App() {
    return (
        <Router>
            <ScrollToTop />
            <div className="app relative isolate flex min-h-screen flex-col">
                {/* Общий фон сайта: закреплён за окном, разделы едут над ним со своей тонировкой */}
                <div className="site-backdrop" aria-hidden="true">
                    <RidgeLines />
                </div>
                <Header />
                <main className="flex-1">
                    <AppRoutes />
                </main>
                <Footer />
            </div>
        </Router>
    );
}

export default App;
