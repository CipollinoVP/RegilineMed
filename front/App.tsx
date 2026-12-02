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
                    <div className="site-backdrop__image" />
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
