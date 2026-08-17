import "./MainLayout.css";

export default function MainLayout({ children, sidebar }) {
  return (
    <div className="main-layout">
      <main className="main-content">{children}</main>
      <aside className="main-sidebar">{sidebar}</aside>
    </div>
  );
}
