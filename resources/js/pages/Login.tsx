import LoginForm from "@/features/auth/components/LoginForm";
import I18nProvider from "@/shared/components/I18nProvider";

interface Props {
  locale: string;
}

export default function Login({ locale }: Props) {
  const supportedLocale = locale === "fr" ? "fr" : "en";

  return (
    <I18nProvider locale={supportedLocale}>
      <LoginForm />
    </I18nProvider>
  );
}
