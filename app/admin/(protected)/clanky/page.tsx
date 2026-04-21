import type { Metadata } from "next";
import { ArticlesManager } from "@/components/admin/articles-manager";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Sprava clanku | PromptAI admin",
  robots: {
    index: false,
    follow: false
  }
};

export default function AdminArticlesPage() {
  return (
    <Container className="py-8">
      <ArticlesManager />
    </Container>
  );
}
