import LegalDocument from "./LegalDocument";
import { TERMS_OF_USE } from "@/lib/legalDocuments";

export default function TermsOfUsePage() {
  return <LegalDocument doc={TERMS_OF_USE} />;
}
