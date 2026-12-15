/**
 * config.js — Cau hinh link Affiliate ACCESSTRADE tap trung cho K14.
 *
 * HUONG DAN CAP NHAT (10 giay):
 * 1. Vao https://pub2.accesstrade.vn/ -> Chien dich -> bam "Tao link" cho MB Bank va VPBank.
 * 2. Dan dung 2 duong link Affiliate (https://...) vao 2 dong ben duoi.
 * 3. Luu file va deploy len Vercel (hoac day len GitHub da ket noi Vercel).
 */
window.AFFILIATE_CONFIG = {
  siteName: "TàiChínhNhanh",
  mbBank: {
    name: "MB Bank (Ngân hàng TMCP Quân Đội)",
    shortName: "MB Bank",
    url: "https://shorten.asia/j6KSaJmy",
    ctaLabel: "Mở tài khoản MB Bank qua liên kết chính thức",
    badge: "Phổ biến · Mở nhanh eKYC",
    highlights: [
      "Mở tài khoản trực tuyến 100% trên điện thoại qua eKYC chính chủ.",
      "Tiện lợi cho thanh toán QR, chuyển khoản hằng ngày và quản lý giao dịch trên App MBBank.",
      "Phù hợp người dùng cá nhân muốn thao tác nhanh và hệ sinh thái tiện ích rộng."
    ],
    bestFor: ["daily", "ekyc"]
  },
  vpBank: {
    name: "VPBank (Ngân hàng TMCP Việt Nam Thịnh Vượng)",
    shortName: "VPBank",
    url: "https://shorten.asia/pXRdPNyq",
    ctaLabel: "Mở tài khoản VPBank qua liên kết chính thức",
    badge: "Tài khoản cá nhân · Tiện ích số",
    highlights: [
      "Mở tài khoản cá nhân trực tuyến nhanh qua ứng dụng VPBank NEO.",
      "Hỗ trợ quản lý tài khoản thanh toán, tiết kiệm trực tuyến và theo dõi chi tiêu tập trung.",
      "Phù hợp người dùng muốn tách bạch tài khoản nhận lương, chi tiêu và tích lũy."
    ],
    bestFor: ["savings", "ekyc"]
  }
};
