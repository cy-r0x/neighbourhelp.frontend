import { MemberGate } from "@/components/auth/member-gate";
import { MyPostsPage } from "@/components/posts/my-posts-page";

export default function MyPosts() {
  return (
    <MemberGate>
      <MyPostsPage />
    </MemberGate>
  );
}
