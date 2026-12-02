import LegalDocument from "./LegalDocument";
import { PRIVACY_POLICY } from "@/lib/legalDocuments";

export default function PrivacyPolicyPage() {
  return <LegalDocument doc={PRIVACY_POLICY} />;
}
