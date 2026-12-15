import LandingContent from "@/features/auth/components/LandingContent";
import I18nProvider from "@/shared/components/I18nProvider";

interface Props {
  locale: string;
}

export default function Landing({ locale }: Props) {
  const supportedLocale = locale === "fr" ? "fr" : "en";

  return (
    <I18nProvider locale={supportedLocale}>
      <LandingContent />
    </I18nProvider>
  );
}
