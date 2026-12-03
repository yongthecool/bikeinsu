import SupportTabs from "@/components/SupportTabs";

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="bg-gradient-to-r from-[#0F294A] to-[#1D4E89] rounded-2xl p-6 text-white shadow-sm">
        <div className="text-xs font-bold text-amber-300 mb-1">CUSTOMER CENTER</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">오토바이보험넷 고객센터</h1>
        <p className="text-xs sm:text-sm text-sky-100 mt-1">
          질문과답변, 공지사항, 미가입과태료계산기, 오토바이보험정보 및 보험판매인조회 서비스를 이용하실 수 있습니다.
        </p>
      </div>

      <SupportTabs />

      <div>{children}</div>
    </div>
  );
}

