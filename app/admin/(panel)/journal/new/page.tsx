import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { ArticleFields } from "@/frontend/components/admin/ArticleFields";
import { createArticle } from "@/backend/actions/journal";

export const metadata = { title: "Tulis artikel" };

export default function NewArticle() {
  return (<><PageHead title="Tulis artikel" /><ActionForm action={createArticle} submitLabel="Simpan artikel"><ArticleFields /></ActionForm></>);
}
