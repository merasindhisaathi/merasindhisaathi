import AccountHelpPage from "../../account-help-page";
export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <AccountHelpPage mode="reset" token={token} />;
}
