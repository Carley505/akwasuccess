import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Secure USD Checkout",
  description: "Complete your Akwasuccess eBook or course purchase with instant digital delivery.",
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
