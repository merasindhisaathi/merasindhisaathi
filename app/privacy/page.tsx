import { LegalDocument } from "../legal-document";
import { privacySections } from "../legal-content";

export default function Privacy() {
  return <LegalDocument title="Privacy Policy" lead="How the service collects, uses, shares and protects personal data." sections={privacySections} />;
}
