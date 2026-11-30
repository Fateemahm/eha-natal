import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import Modal from "@/app/admin/components/modal";

export default async function LocationPage() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/sign-in");
  if (!session.user.isAdmin) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] lg:flex-row">
      <AdminSidebar />
      <main className="flex-1 p-6 sm:p-10">
        <h1 className="text-2xl font-bold text-[#684477]">Locations</h1>
        <p className="mt-2 text-gray-600">
          Manage states and the health facilities within them.
        </p>
        <Modal />
      </main>
    </div>
  );
}
