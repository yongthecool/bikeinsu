import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import PenaltyCalculator from "@/components/PenaltyCalculator";

export const metadata: Metadata = buildPageMetadata({
  title: "미가입과태료계산기",
  description:
    "이륜차보험(오토바이 책임보험) 50cc 이상 미가입 경과일수에 따른 대인배상 I, 대물배상 예상 과태료를 자동으로 계산해 드립니다.",
  pathname: "/support/penalty/",
});

export default function SupportPenaltyPage() {
  return (
    <div className="space-y-6">
      <PenaltyCalculator showTable />
    </div>
  );
}

