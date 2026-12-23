/**
 * config.js - Cau hinh link Affiliate ACCESSTRADE tap trung cho K14 & K31.
 *
 * HUONG DAN CAP NHAT (10 giay):
 * 1. Vao https://pub2.accesstrade.vn/ -> Chien dich -> bam "Tao link".
 * 2. Dan link Affiliate (https://...) vao truong url va dat enabled: true.
 * 3. Luu file va push len GitHub (Vercel tu dong deploy LIVE).
 */
window.AFFILIATE_CONFIG = {
  siteName: "TàiChínhNhanh",
  mbBank: {
    enabled: true,
    name: "MB Bank (Ngân hàng TMCP Quân Đội)",
    shortName: "MB Bank",
    url: "https://shorten.asia/j6KSaJmy",
    ctaLabel: "Mở tài khoản MB Bank qua liên kết chính thức",
    badge: "Phổ biến · Mở nhanh eKYC",
    highlights: [
      "Mở tài khoản trực tuyến 100% trên điện thoại qua eKYC chính chủ.",
      "Tiện lợi cho thanh toán QR, chuyển khoản hằng ngày và quản lý giao dịch trên App MBBank.",
      "Phù hợp người dùng cá nhân muốn thao tác nhanh và quản lý chi tiêu gọn."
    ],
    bestFor: ["daily", "ekyc", "cards"]
  },
  vpBank: {
    enabled: true,
    name: "VPBank (Ngân hàng TMCP Việt Nam Thịnh Vượng)",
    shortName: "VPBank",
    url: "https://shorten.asia/pXRdPNyq",
    ctaLabel: "Mở tài khoản VPBank NEO qua liên kết chính thức",
    badge: "Tài khoản cá nhân · Tiện ích số & Thẻ",
    highlights: [
      "Mở tài khoản cá nhân trực tuyến nhanh qua ứng dụng VPBank NEO.",
      "Hỗ trợ quản lý tài khoản thanh toán, tiết kiệm trực tuyến và theo dõi chi tiêu tập trung.",
      "Phù hợp người dùng muốn tách bạch tài khoản nhận lương, chi tiêu và tích lũy."
    ],
    bestFor: ["savings", "ekyc", "cards"]
  },
  // San cho cam link chien dich The tin dung VIB / Cake by VPBank tu ACCESSTRADE (enabled: false de khong hien nut rong)
  vibCard: {
    enabled: false,
    name: "Thẻ tín dụng VIB (Đăng ký trực tuyến)",
    shortName: "VIB",
    url: "PASTE_ACCESSTRADE_VIB_LINK",
    ctaLabel: "Xem ưu đãi thẻ tín dụng VIB chính thức",
    badge: "Thẻ tín dụng hoàn tiền & trả góp",
    highlights: [
      "Hỗ trợ đăng ký mở thẻ tín dụng hoàn toàn trực tuyến theo điều kiện thẩm định của VIB.",
      "Nhiều dòng thẻ chuyên biệt cho mua sắm trực tuyến, ăn uống hoặc du lịch.",
      "Nên dùng bảng tính phía trên để đối chiếu trần hoàn tiền và phí thường niên trước khi mở."
    ],
    bestFor: ["cards", "daily"]
  },
  cakeBank: {
    enabled: false,
    name: "Cake by VPBank (Ngân hàng số)",
    shortName: "Cake by VPBank",
    url: "PASTE_ACCESSTRADE_CAKE_LINK",
    ctaLabel: "Mở tài khoản Cake by VPBank chính thức",
    badge: "Ngân hàng số 100% eKYC",
    highlights: [
      "Đăng ký và định danh eKYC hoàn toàn trên điện thoại chỉ trong vài phút.",
      "Phù hợp tách riêng quỹ chi tiêu nhỏ, tiết kiệm linh hoạt và quản lý giao dịch hằng ngày."
    ],
    bestFor: ["daily", "savings", "ekyc"]
  }
};
