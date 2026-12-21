export function generateStaticParams() {
  return [{ brand: "lpl" }, { brand: "lph" }];
}

export const dynamicParams = false;

export default function BrandLayout({ children }: { children: React.ReactNode }) {
  return children;
}
