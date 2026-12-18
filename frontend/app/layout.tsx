import "@fontsource-variable/inter";
import "./style.css";
export const metadata = {
  title: "OnboardAI | Audit workspace",
  description: "Intelligent Client Onboarding & Audit Orchestration",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
