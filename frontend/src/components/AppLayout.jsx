import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function AppLayout({ children, title, subtitle }) {
  return <div className="min-h-screen bg-[#f7f8fc] lg:pl-[258px]"><Sidebar/><main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 lg:px-9 lg:py-9"><Navbar title={title} subtitle={subtitle}/>{children}</main></div>;
}
