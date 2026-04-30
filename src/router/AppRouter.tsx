import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navigation from "../navigation/Navigation";
import Footer from "../pages/Footer";
import ErrorBoundary from "../errorboundary/ErrorBoundary";

// Lazy load page components
const Support = React.lazy(() => import("../pages/Support"));

// Loading component
const LoadingSpinner: React.FC = () => (
  <div className="loading-container">
    <div className="loading-spinner">Loading...</div>
  </div>
);

const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <div className="app-container">
          <Navigation />
          <main className="main-content">
            <ErrorBoundary
              fallback={
                <div className="page-error">
                  <h3>Unable to load this page</h3>
                  <p>Please try refreshing or navigate to another page.</p>
                </div>
              }
            >
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  <Route path="/" element={<Navigate to="/support" replace />} />
                  <Route path="/support" element={<Support />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Footer />
        </div>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default AppRouter;
