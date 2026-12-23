export type PolicySlug =
  | 'dieu-khoan-su-dung'
  | 'thanh-toan'
  | 'hoan-huy-gia-han'
  | 'bao-mat-du-lieu'
  | 'ho-tro-sla';

export interface PolicyDoc {
  slug: PolicySlug;
  title: string;
  summary: string;
  sections: { heading: string; points: string[] }[];
}

export const POLICY_DOCS: Record<PolicySlug, PolicyDoc> = {
  'dieu-khoan-su-dung': {
    slug: 'dieu-khoan-su-dung',
    title: 'Điều kiện giao dịch chung & Điều khoản sử dụng',
    summary: 'Phạm vi cung cấp phần mềm quản lý phòng khám thú y VetCare Pro theo gói thuê bao.',
    sections: [
      {
        heading: '1. Phạm vi dịch vụ',
        points: [
          'Cung cấp quyền truy cập nền tảng quản lý phòng khám, bệnh án, kho, đặt lịch và cổng tra cứu chủ nuôi.',
          'Khách hàng chịu trách nhiệm tính hợp pháp của dữ liệu lâm sàng, hóa đơn và thông tin nhân sự nhập lên hệ thống.',
        ],
      },
      {
        heading: '2. Trách nhiệm hai bên',
        points: [
          'Bên cung cấp duy trì hạ tầng, bản vá bảo mật và hướng dẫn sử dụng.',
          'Bên sử dụng bảo mật tài khoản quản trị, không chia sẻ trái phép hoặc khai thác vượt phạm vi gói.',
        ],
      },
    ],
  },
  'thanh-toan': {
    slug: 'thanh-toan',
    title: 'Chính sách thanh toán & Đối soát',
    summary: 'Quy định thanh toán gói dùng thử, gói 1/6/24 tháng và xuất chứng từ.',
    sections: [
      {
        heading: '1. Phương thức thanh toán',
        points: [
          'Hỗ trợ chuyển khoản ngân hàng / mã QR tự động đối soát theo mã giao dịch của gói đăng ký.',
          'Gói dùng thử 30 ngày áp dụng 0đ theo điều kiện từng tài khoản.',
        ],
      },
      {
        heading: '2. Xác nhận & hóa đơn',
        points: [
          'Gói dịch vụ được kích hoạt sau khi hệ thống ghi nhận thanh toán hợp lệ.',
          'Thông tin xuất hóa đơn/chứng từ được đối chiếu theo hồ sơ đăng ký của khách hàng.',
        ],
      },
    ],
  },
  'hoan-huy-gia-han': {
    slug: 'hoan-huy-gia-han',
    title: 'Chính sách gia hạn, nâng cấp, hủy & hoàn tiền',
    summary: 'Minh bạch chu kỳ sử dụng, xử lý sự cố và kênh tiếp nhận khiếu nại.',
    sections: [
      {
        heading: '1. Gia hạn & nâng cấp',
        points: [
          'Khách hàng chủ động gia hạn trước ngày hết hạn để tránh gián đoạn truy cập.',
          'Khi nâng cấp gói hoặc thêm chi nhánh, phần chênh lệch được tính theo chính sách công bố tại thời điểm nâng cấp.',
        ],
      },
      {
        heading: '2. Hủy dịch vụ & hoàn tiền',
        points: [
          'Yêu cầu hoàn/hủy do lỗi kỹ thuật kéo dài hoặc ghi nhận nhầm giao dịch được tiếp nhận qua hotline và email hỗ trợ.',
          'Các gói đã kích hoạt và sử dụng đúng cam kết không hoàn lại phần thời gian đã tiêu thụ trừ khi có thỏa thuận khác.',
        ],
      },
    ],
  },
  'bao-mat-du-lieu': {
    slug: 'bao-mat-du-lieu',
    title: 'Chính sách bảo vệ dữ liệu cá nhân & Bảo mật',
    summary: 'Nguyên tắc thu thập, cô lập dữ liệu đa phòng khám và quyền của người dùng.',
    sections: [
      {
        heading: '1. Cô lập & lưu trữ dữ liệu',
        points: [
          'Dữ liệu được phân tách theo phòng khám và chi nhánh; chỉ tài khoản được phân quyền mới truy cập.',
          'Truyền tải qua HTTPS; thông tin liên hệ của chủ nuôi chỉ phục vụ tra cứu, nhắc lịch và chăm sóc thú cưng.',
        ],
      },
      {
        heading: '2. Quyền yêu cầu hỗ trợ dữ liệu',
        points: [
          'Chủ phòng khám có thể yêu cầu xuất dữ liệu hoặc xử lý tài khoản theo quy định pháp luật hiện hành.',
        ],
      },
    ],
  },
  'ho-tro-sla': {
    slug: 'ho-tro-sla',
    title: 'Chính sách hỗ trợ kỹ thuật & Cam kết vận hành',
    summary: 'Kênh tiếp nhận phản ánh, sao lưu và xử lý sự cố.',
    sections: [
      {
        heading: '1. Tiếp nhận & phản hồi',
        points: [
          'Tiếp nhận qua hotline, email và kênh hỗ trợ ghi tại chân trang trong giờ làm việc.',
        ],
      },
      {
        heading: '2. Sao lưu & bảo trì',
        points: [
          'Bảo trì định kỳ được thông báo trước trên hệ thống khi có thể; sự cố gián đoạn được ưu tiên khắc phục.',
        ],
      },
    ],
  },
};

export const POLICY_LIST = Object.values(POLICY_DOCS);
