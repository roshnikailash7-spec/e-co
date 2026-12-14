export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p className="font-medium text-slate-700">ShopSphere — Curated Goods &amp; Seamless Order Tracking</p>
        <p>&copy; {new Date().getFullYear()} ShopSphere. Built with React, Express &amp; MongoDB.</p>
      </div>
    </footer>
  );
}
