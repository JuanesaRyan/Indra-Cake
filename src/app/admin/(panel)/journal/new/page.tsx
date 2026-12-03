import { PageHead } from "@/components/admin/PageHead";
import { ActionForm } from "@/components/admin/ActionForm";
import { ArticleFields } from "@/components/admin/ArticleFields";
import { createArticle } from "../actions";

export const metadata = { title: "Tulis artikel" };

export default function NewArticle() {
  return (<><PageHead title="Tulis artikel" /><ActionForm action={createArticle} submitLabel="Simpan artikel"><ArticleFields /></ActionForm></>);
}
