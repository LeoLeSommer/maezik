import HomeGrid from "@/features/home/components/HomeGrid";
import Providers from "@/shared/components/Providers";
import PageDocumentProvider from "@/shared/page/PageDocumentProvider";
import SaveIndicator from "@/shared/page/SaveIndicator";
import type { PageDocument } from "@/shared/page/types";

interface Props {
  slug: string;
  content: PageDocument;
  revision: number;
  edited: boolean;
  ownerId: number | null;
  locale: string;
}

export default function Show({
  slug,
  content,
  revision,
  ownerId,
  locale,
}: Props) {
  const supportedLocale = locale === "fr" ? "fr" : "en";

  return (
    <PageDocumentProvider
      initialContent={content}
      initialRevision={revision}
      key={slug}
      slug={slug}
    >
      <Providers locale={supportedLocale}>
        <HomeGrid ownerId={ownerId} />
        <SaveIndicator />
      </Providers>
    </PageDocumentProvider>
  );
}
