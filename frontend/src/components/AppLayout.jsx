
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function AppLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-[#F0F5F4]">
      <Sidebar />

      <main className="min-h-screen min-w-0 px-4 py-6 sm:px-7 lg:ml-[258px] lg:px-9 lg:py-9">
        <div className="mx-auto max-w-[1500px]">
          <Navbar title={title} subtitle={subtitle} />

          <div className="mt-7">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
