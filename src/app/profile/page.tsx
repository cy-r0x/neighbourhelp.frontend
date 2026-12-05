import { MemberGate } from "@/components/auth/member-gate";
import { ProfilePage } from "@/components/profile/profile-page";

export default function Profile() {
  return (
    <MemberGate>
      <ProfilePage />
    </MemberGate>
  );
}