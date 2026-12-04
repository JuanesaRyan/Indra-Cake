import { redirect } from "next/navigation";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/auth";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, Input, Select } from "@/frontend/components/admin/fields";
import { createAdmin, deleteAdmin } from "@/backend/actions/users";

export const metadata = { title: "Akun admin" };

export default async function UsersPage() {
  const session = await requireAdmin();
  if (session.role !== "OWNER") redirect("/admin");
  const users = await db.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true } });
  return (
    <>
      <PageHead title="Akun admin" lead="Pemilik dapat mengubah semua hal. Staf dapat mengelola produk, pesanan, dan konten, tetapi tidak pengaturan bisnis." />
      <ul className="mb-8 divide-y divide-line border border-line bg-ivory">
        {users.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-4 p-4">
            <span><span className="font-semibold">{u.name}</span><span className="block text-xs text-umber">{u.email} · {u.role === "OWNER" ? "Pemilik" : "Staf"}</span></span>
            {u.id !== session.id && <ActionForm action={deleteAdmin} submitLabel="Hapus" inline confirmText={`Hapus akun ${u.email}?`} className="[&_button]:!bg-transparent [&_button]:!text-red-800"><input type="hidden" name="id" value={u.id} /></ActionForm>}
          </li>
        ))}
      </ul>
      <div className="max-w-xl">
        <Card title="Tambah akun">
          <ActionForm action={createAdmin} submitLabel="Buat akun" resetOnSuccess>
            <div className="space-y-5">
              <Input label="Nama" name="name" required />
              <Input label="Email" name="email" type="email" required />
              <Input label="Kata sandi awal (min. 10 karakter)" name="password" type="password" autoComplete="new-password" minLength={10} required />
              <Select label="Peran" name="role" options={[["STAFF", "Staf"], ["OWNER", "Pemilik"]]} />
            </div>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
