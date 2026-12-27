import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
    <Footer />
  </div>
);

export default AuthLayout;
