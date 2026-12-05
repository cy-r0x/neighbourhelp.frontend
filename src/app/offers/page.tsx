import { MemberGate } from "@/components/auth/member-gate";
import { OffersPage } from "@/components/offers/offers-page";

export default function Offers() {
  return (
    <MemberGate>
      <OffersPage />
    </MemberGate>
  );
}
