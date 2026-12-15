import LandingContent from "@/features/auth/components/LandingContent";
import I18nProvider from "@/shared/components/I18nProvider";

interface Props {
  locale: string;
  dashboardHref: string | null;
}

export default function Landing({ locale, dashboardHref }: Props) {
  const supportedLocale = locale === "fr" ? "fr" : "en";

  return (
    <I18nProvider locale={supportedLocale}>
      <LandingContent dashboardHref={dashboardHref} />
    </I18nProvider>
  );
}
