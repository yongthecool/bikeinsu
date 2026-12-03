import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existingQuotes = await prisma.bikeQuote.count();
  if (existingQuotes === 0) {
    await prisma.bikeQuote.createMany({
      data: [
        {
          customerName: "김민수",
          phone: "010-1234-5678",
          birthDate: "770512",
          displacement: "중형 / 101cc~260cc",
          usageType: "가정용",
          discountGrade: "11Z(신규)",
          career: "3년이상",
          violation: "기본",
          ageLimit: "만30세이상",
          driverLimit: "기명피보험자 1인",
          propertyDamage: "50만원",
          memo: "251cc 책임보험 비교견적 부탁드립니다.",
          status: "견적요청",
        },
        {
          customerName: "김철수",
          phone: "010-2345-6789",
          birthDate: "740821",
          displacement: "중형 / 101cc~260cc",
          usageType: "가정용",
          discountGrade: "12Z",
          career: "2년이상",
          violation: "기본",
          ageLimit: "만30세이상",
          driverLimit: "누구나",
          propertyDamage: "50만원",
          memo: "250cc 책임보험 갱신 문의",
          status: "견적요청",
        },
        {
          customerName: "곽도현",
          phone: "010-3456-7890",
          birthDate: "831103",
          displacement: "소형B / 50cc~100cc",
          usageType: "가정용",
          discountGrade: "11Z(신규)",
          career: "1년미만",
          violation: "기본",
          ageLimit: "만26세이상",
          driverLimit: "기명피보험자 1인",
          propertyDamage: "50만원",
          memo: "100cc 출퇴근용 책임보험",
          status: "견적요청",
        },
        {
          customerName: "김지훈",
          phone: "010-4567-8901",
          birthDate: "850219",
          displacement: "중형 / 101cc~260cc",
          usageType: "비유상운송용(업무용)",
          discountGrade: "11Z(신규)",
          career: "1년이상",
          violation: "기본",
          ageLimit: "만26세이상",
          driverLimit: "누구나",
          propertyDamage: "100만원",
          memo: "250cc 책임보험 견적 요청합니다.",
          status: "견적요청",
        },
        {
          customerName: "박서준",
          phone: "010-5678-9012",
          birthDate: "920715",
          displacement: "중형 / 101cc~260cc",
          usageType: "유상운송용(배달/퀵)",
          discountGrade: "11Z(신규)",
          career: "1년미만",
          violation: "기본",
          ageLimit: "만26세이상",
          driverLimit: "기명피보험자 1인",
          propertyDamage: "200만원",
          memo: "125cc 배달용 유상운송 비교견적",
          status: "상담중",
        },
        {
          customerName: "이영희",
          phone: "010-6789-0123",
          birthDate: "890430",
          displacement: "소형A / 50cc 미만",
          usageType: "가정용",
          discountGrade: "14Z",
          career: "3년이상",
          violation: "할인(무사고/무위반)",
          ageLimit: "만30세이상",
          driverLimit: "부부한정",
          propertyDamage: "50만원",
          memo: "스쿠터 책임보험 + 대인무한",
          status: "가입완료",
        },
      ],
    });
  }

  const existingPosts = await prisma.post.count();
  if (existingPosts === 0) {
    await prisma.post.createMany({
      data: [
        // 공지사항
        {
          boardType: "NOTICE",
          title: "2026년 12월 오토바이보험료 비교견적 및 카드 무이자 할부 안내",
          content:
            "안녕하세요, 오토바이보험넷입니다.\n\n2026년 12월 기준 주요 제휴 보험사(현대해상, DB손해보험, KB손해보험, 삼성화재, 메리츠화재) 오토바이보험 비교견적 및 카드사별 무이자 할부 혜택을 안내해 드립니다.\n\n- 실시간 비교견적 신청 시 5대 주요 손해보험사 보험료를 한 번에 비교해 드립니다.\n- 신규 차대번호 가입 후 번호판 발급 시 '번호확정요청' 메뉴 또는 대표번호(1599-0524)로 연락주시면 신속히 처리해 드립니다.\n- 카카오톡 상담을 통해서도 실시간 상담이 가능합니다.",
          authorName: "관리자",
          views: 248,
        },
        {
          boardType: "NOTICE",
          title: "2026년 11월 오토바이보험료 비교견적 안내",
          content:
            "오토바이보험넷을 이용해 주시는 고객님께 감사드립니다.\n\n동절기 안전운전 유의하시기 바라며, 만기 갱신 고객님께서는 만기일 30일 전부터 비교견적 조회가 가능합니다. 미가입 시 과태료가 부과되오니 만기일을 꼭 확인해 주세요.",
          authorName: "관리자",
          views: 312,
        },
        {
          boardType: "NOTICE",
          title: "이륜차 의무보험 미가입 과태료 및 갱신 유의사항 안내",
          content:
            "50cc 이상 이륜자동차는 자동차손해배상 보장법에 따라 의무보험(대인배상 I 및 대물배상)에 반드시 가입해야 합니다.\n\n미가입 시 경과일수에 따라 최대 30만원의 과태료가 부과되며, 미가입 상태로 운행 시 1년 이하의 징역 또는 500만원 이하의 벌금 처분을 받을 수 있습니다.\n\n고객센터의 '미가입과태료계산기'에서 예상 과태료를 바로 확인하실 수 있습니다.",
          authorName: "관리자",
          views: 489,
        },
        // 질문과답변
        {
          boardType: "QNA",
          title: "신규 중고 오토바이 구매 시 차대번호로 먼저 보험 가입이 가능한가요?",
          content:
            "중고로 125cc 오토바이를 구매해서 구청에 등록하러 가려고 합니다. 번호판이 아직 없는데 차대번호로 먼저 보험에 가입할 수 있는지, 가입 후 번호판 나오면 어떻게 해야 하는지 궁금합니다.",
          authorName: "김**",
          views: 156,
          answer:
            "안녕하세요, 오토바이보험넷입니다.\n\n네, 가능합니다! 신규/중고 등록 전에는 이륜자동차 제작증 또는 폐지증명서에 기재된 '차대번호'로 먼저 의무보험에 가입하신 뒤 가입증명서를 가지고 구청/주민센터에서 번호판을 발급받으시면 됩니다.\n\n번호판 발급 후에는 이륜자동차 사용신고필증을 팩스(0505-990-8800) 또는 카카오톡 상담으로 보내주시거나, 해당 보험사 콜센터로 전화하셔서 '번호확정'을 꼭 진행해 주세요.",
          answeredAt: new Date(),
        },
        {
          boardType: "QNA",
          title: "가정용과 유상운송용(배달) 보험료 차이가 많이 나나요?",
          content:
            "출퇴근용으로 타다가 주말에 배달 아르바이트도 해보려고 합니다. 가정용으로 가입했다가 배달 중 사고가 나면 보상이 안 된다고 들었는데 맞나요?",
          authorName: "박**",
          views: 214,
          answer:
            "안녕하세요, 오토바이보험넷입니다.\n\n네, 맞습니다. 가정용(비유상)으로 가입된 상태에서 유상운송(배달/퀵) 중 사고가 발생하면 면책 처리되어 보상을 받으실 수 없습니다.\n\n배달 업무를 병행하신다면 반드시 '유상운송용'으로 가입하시거나, 시간제 유상운송 보험을 활용하셔야 합니다. 비교견적 신청 남겨주시면 가장 합리적인 보험사로 비교 안내해 드리겠습니다.",
          answeredAt: new Date(),
        },
        {
          boardType: "QNA",
          title: "오토바이 보험 가입 후 증권은 어떻게 발급받나요?",
          content:
            "오늘 오후에 등록하러 가야 하는데 보험 가입 완료 후 가입증명서(증권)를 바로 받을 수 있을까요?",
          authorName: "이**",
          views: 98,
          answer: null,
          answeredAt: null,
        },
        // 오토바이보험정보
        {
          boardType: "INFO",
          title: "오토바이(이륜차) 신규 등록 및 폐지 절차 완벽 가이드",
          content:
            "1. 신규 등록 절차\n- 준비서류: 이륜자동차 제작증(또는 폐지증명서), 양도증명서(중고 시), 신분증, 의무보험 가입증명서\n- 절차: 차대번호로 오토바이 의무보험 가입 → 관할 구청/주민센터 방문 → 사용신고서 작성 및 취득세 납부 → 번호판 수령 및 부착 → 보험사에 번호확정 요청\n\n2. 폐지(말소) 절차\n- 준비서류: 이륜자동차 사용신고필증, 번호판, 신분증\n- 절차: 번호판 탈거 후 구청/주민센터 방문하여 폐지신고 → 폐지증명서 발급 → 보험사에 폐지증명서 제출 후 잔여 보험료 환급 신청",
          authorName: "관리자",
          views: 534,
        },
        {
          boardType: "INFO",
          title: "오토바이 사고 시 상황별 대처안내 및 보상절차",
          content:
            "1. 사고 발생 즉시 대처\n- 안전한 곳으로 대피 및 2차 사고 예방\n- 부상자가 있을 경우 즉시 119 신고 및 구호 조치\n- 보험사 사고접수 및 현장 사진/블랙박스 확보\n\n2. 보상 처리 절차\n- 사고 접수 → 현장 출동 및 조사 → 과실비율 산정 → 대인/대물 보상 처리 및 합의\n\n* 사고 현장에서 섣불리 과실을 인정하거나 구두 합의하지 마시고, 반드시 보험사 담당자와 상의하세요.",
          authorName: "관리자",
          views: 412,
        },
        {
          boardType: "INFO",
          title: "배기량별(소형A·소형B·중형·대형) 오토바이보험 가입 기준 정리",
          content:
            "이륜차 보험은 배기량에 따라 4단계로 구분되어 보험료가 산출됩니다.\n\n- 소형A: 50cc 미만\n- 소형B: 50cc 이상 ~ 100cc 이하\n- 중형: 100cc 초과 ~ 260cc 이하 (125cc 스쿠터, PCX, NMAX 등 대부분 포함)\n- 대형: 260cc 초과\n\n동일한 조건이라도 보험사별 손해율과 연령/경력 할인율에 따라 보험료 차이가 크게 발생하므로, 최소 5개 보험사 비교견적을 권장합니다.",
          authorName: "관리자",
          views: 376,
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

