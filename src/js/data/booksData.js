export const COVER_VERSION = 4;

function svgDataUri({ title, author, accent1, accent2 }) {
  const safeTitle = String(title).slice(0, 28);
  const safeAuthor = String(author).slice(0, 26);
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${accent1}"/>
      <stop offset="1" stop-color="${accent2}"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="18" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
  </defs>
  <rect x="0" y="0" width="600" height="900" fill="url(#g)"/>
  <rect x="40" y="60" width="520" height="780" rx="42" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.18" filter="url(#shadow)"/>
  <text x="70" y="160" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" font-size="34" font-weight="900" fill="#ffffff" fill-opacity="0.98">${safeTitle}</text>
  <text x="70" y="210" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" font-size="22" font-weight="800" fill="#ffffff" fill-opacity="0.92">${safeAuthor}</text>
  <g opacity="0.95">
    <circle cx="470" cy="170" r="34" fill="#ffffff" fill-opacity="0.16"/>
    <path d="M435 260 C470 240 520 260 530 315 C540 370 505 420 470 450 C435 420 400 370 410 315 C420 260 435 260 435 260 Z" fill="#ffffff" fill-opacity="0.14"/>
  </g>
  <rect x="70" y="690" width="460" height="90" rx="28" fill="#000000" fill-opacity="0.18" stroke="#ffffff" stroke-opacity="0.16"/>
  <text x="98" y="748" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" font-size="24" font-weight="900" fill="#ffffff" fill-opacity="0.98">Nhóm 16</text>
</svg>`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const BOOKS = [
  {
    id: "b-van-hoc-001",
    title: "Những Người Khốn Khổ",
    author: "Victor Hugo",
    category: "Văn học",
    price: 89000,
    rating: 4.7,
    createdAt: "2026-02-10T09:00:00.000Z",
    cover: "https://picsum.photos/seed/b-van-hoc-001/600/900",
    description:
      "Tác phẩm kinh điển về lòng nhân ái và khát vọng tự do. Câu chuyện xoay quanh Jean Valjean và những số phận bị vùi dập, nhưng vẫn hướng về ánh sáng.",
    specs: {
      publisher: "Nhà Xuất Bản Trẻ",
      pages: 720,
      coverType: "Bìa mềm"
    }
  },
  {
    id: "b-van-hoc-002",
    title: "Tắt Đèn",
    author: "Ngô Tất Tố",
    category: "Văn học",
    price: 62000,
    rating: 4.6,
    createdAt: "2026-03-01T09:00:00.000Z",
    cover: "https://picsum.photos/seed/b-van-hoc-002/600/900",
    description:
      "Bức tranh chân thực về cuộc sống nông thôn Việt Nam trong xã hội cũ, nổi bật là số phận người phụ nữ nông dân và sức mạnh của lòng kiên cường.",
    specs: {
      publisher: "NXB Văn học",
      pages: 260,
      coverType: "Bìa mềm"
    }
  },
  {
    id: "b-ky-thuat-001",
    title: "Lập Trình JavaScript Hiện Đại",
    author: "Elon Park",
    category: "Kỹ thuật",
    price: 159000,
    rating: 4.8,
    createdAt: "2026-02-25T09:00:00.000Z",
    cover: "https://picsum.photos/seed/b-ky-thuat-001/600/900",
    description:
      "Tập trung vào cách viết JavaScript rõ ràng, hiệu quả, nắm vững async/await, module, performance và best practices cho dự án thực tế.",
    specs: {
      publisher: "NXB Công nghệ",
      pages: 520,
      coverType: "Bìa cứng"
    }
  },
  {
    id: "b-ky-thuat-002",
    title: "Thiết Kế Hệ Thống Thực Chiến",
    author: "Sam Nguyen",
    category: "Kỹ thuật",
    price: 199000,
    rating: 4.5,
    createdAt: "2026-03-10T09:00:00.000Z",
    cover: "https://picsum.photos/seed/b-ky-thuat-002/600/900",
    description:
      "Hướng dẫn tư duy kiến trúc cho các hệ thống quy mô vừa đến lớn: caching, queues, rate limit, observability và trade-off quan trọng.",
    specs: {
      publisher: "NXB Khoa học & Kỹ thuật",
      pages: 640,
      coverType: "Bìa cứng"
    }
  },
  {
    id: "b-kinh-te-001",
    title: "Kinh Tế Vĩ Mô Căn Bản",
    author: "Phương Linh",
    category: "Kinh tế",
    price: 99000,
    rating: 4.4,
    createdAt: "2026-01-20T09:00:00.000Z",
    cover: "https://picsum.photos/seed/b-kinh-te-001/600/900",
    description:
      "Tổng quan các khái niệm GDP, lạm phát, thất nghiệp, chính sách tiền tệ và tài khóa. Sử dụng ví dụ dễ hiểu và bài tập cuối chương.",
    specs: {
      publisher: "NXB Tài chính",
      pages: 430,
      coverType: "Bìa mềm"
    }
  },
  {
    id: "b-kinh-te-002",
    title: "Quản Trị Tài Chính Doanh Nghiệp",
    author: "Trần Minh",
    category: "Kinh tế",
    price: 139000,
    rating: 4.6,
    createdAt: "2026-03-05T09:00:00.000Z",
    cover: "https://picsum.photos/seed/b-kinh-te-002/600/900",
    description:
      "Giới thiệu mô hình dòng tiền, dự toán ngân sách, phân tích rủi ro và ra quyết định đầu tư theo dữ liệu.",
    specs: {
      publisher: "NXB Kinh tế",
      pages: 560,
      coverType: "Bìa cứng"
    }
  }
];

