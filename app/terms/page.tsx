import { LegalDocument } from "../legal-document";
import { termsSections } from "../legal-content";

export default function Terms() {
  return <LegalDocument title="Terms of Use" lead="Rules for using the Mera Sindhi Saathi matrimonial service." sections={termsSections} />;
}
