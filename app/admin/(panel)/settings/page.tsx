import { db } from "@/backend/lib/db";
import { getSession } from "@/backend/lib/auth";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, ImageInput, Input, Textarea } from "@/frontend/components/admin/fields";
import { changePassword, saveSettings } from "@/backend/actions/settings";

export const metadata = { title: "Pengaturan" };

export default async function SettingsPage() {
  const [s, session] = await Promise.all([db.businessSettings.findUniqueOrThrow({ where: { id: 1 } }), getSession()]);
  const owner = session?.role === "OWNER";
  return (
    <>
      <PageHead title="Pengaturan bisnis" lead={owner ? "Teks bertanda [LENGKAPI] adalah isian sementara. Ganti dengan informasi bisnis yang sebenarnya." : "Hanya pemilik yang dapat mengubah pengaturan bisnis."} />
      {owner && (
        <ActionForm action={saveSettings} submitLabel="Simpan pengaturan">
          <div className="space-y-6">
            <Card title="Identitas & kontak">
              <div className="grid gap-5 md:grid-cols-2">
                <Input label="Nama bisnis" name="businessName" defaultValue={s.businessName} required />
                <Input label="Nomor WhatsApp (format 62…)" name="whatsappNumber" defaultValue={s.whatsappNumber} required />
                <Textarea label="Alamat" name="address" defaultValue={s.address} rows={2} required />
                <Textarea label="Area layanan" name="serviceCoverage" defaultValue={s.serviceCoverage} rows={2} required />
                <Input label="URL Instagram" name="instagramUrl" type="url" defaultValue={s.instagramUrl ?? ""} />
                <Input label="Tautan Google Maps" name="mapsUrl" type="url" defaultValue={s.mapsUrl ?? ""} />
                <Input label="Alamat untuk peta tersemat" name="mapsEmbedQuery" defaultValue={s.mapsEmbedQuery ?? ""} hint="Teks alamat yang dicari Google Maps untuk peta di halaman Contact." />
                <Textarea label="Deskripsi singkat di footer" name="footerDescription" defaultValue={s.footerDescription} rows={2} required />
                <ImageInput label="Logo" name="logo" current={s.logoUrl} />
              </div>
            </Card>
            <Card title="Aturan pre-order">
              <div className="grid gap-5 md:grid-cols-3">
                <Input label="Batas pesan paling lambat (H-…)" name="poMinLeadDays" type="number" min={0} defaultValue={s.poMinLeadDays} hint="Tanggal lebih dekat dari ini ditolak di form pesanan." />
                <Input label="Saran pesan (H-…)" name="poRecommendedDays" type="number" min={0} defaultValue={s.poRecommendedDays} />
                <Input label="Paling jauh dipesan (hari ke depan)" name="poMaxLeadDays" type="number" min={1} defaultValue={s.poMaxLeadDays} />
                <Input label="Harga coret: naikkan (%)" name="strikePercent" type="number" min={0} max={300} defaultValue={s.strikePercent}
                  hint="Harga coret = harga jual + persen ini. Contoh 25: Rp 400.000 tampil dengan coretan Rp 500.000. Isi 0 untuk mematikan." />
              </div>
            </Card>
            <Card title="DP, pembayaran & pengiriman">
              <div className="grid gap-5 md:grid-cols-3">
                <Textarea label="Kebijakan DP" name="dpPolicy" defaultValue={s.dpPolicy} rows={5} required />
                <Textarea label="Instruksi pembayaran" name="paymentInstructions" defaultValue={s.paymentInstructions} rows={5} required />
                <Textarea label="Informasi pengiriman" name="deliveryInfo" defaultValue={s.deliveryInfo} rows={5} required />
              </div>
            </Card>
            <Card title="Halaman legal">
              <div className="grid gap-5 md:grid-cols-2">
                <Textarea label="Kebijakan privasi" name="privacyPolicy" defaultValue={s.privacyPolicy} rows={10} required />
                <Textarea label="Syarat & ketentuan" name="termsContent" defaultValue={s.termsContent} rows={10} required />
              </div>
            </Card>
          </div>
        </ActionForm>
      )}
      <div className="mt-10 max-w-xl">
        <Card title="Ganti kata sandi">
          <ActionForm action={changePassword} submitLabel="Ganti kata sandi" resetOnSuccess>
            <div className="space-y-5">
              <Input label="Kata sandi lama" name="current" type="password" autoComplete="current-password" required />
              <Input label="Kata sandi baru (min. 10 karakter)" name="next" type="password" autoComplete="new-password" minLength={10} required />
            </div>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
