/* ==========================================================
   TOÀN BỘ NỘI DUNG WEBSITE — chỉ cần sửa file này.
   Chuỗi song ngữ dạng { vi: "...", en: "..." }.
   Các mục đánh dấu [MẪU] là dữ liệu mẫu, cần thay bằng thông tin thật.
   ========================================================== */
window.SITE_DATA = {
  profile: {
    name: "Trần Anh Tú",
    handle: "AnhTus",
    title: { vi: "Kỹ Sư Điện - Điện Tử", en: "Electrical & Electronics Engineer" },
    school: {
      vi: "Đại Học Công Nghệ Kỹ Thuật TP.HCM",
      en: "Ho Chi Minh City University of Technology and Engineering"
    },
    schoolShort: "HCMUTE",
    major: {
      vi: "Công Nghệ Kỹ Thuật Điện - Điện Tử",
      en: "Electrical and Electronics Engineering Technology"
    },
    avatar: "assets/images/avatar.jpg",
    // [MẪU]
    quote: {
      vi: "Mỗi mạch điện đều bắt đầu từ một dòng điện nhỏ — mỗi hành trình đều bắt đầu từ một bước chân.",
      en: "Every circuit starts with a tiny current — every journey starts with a single step."
    },
    // [MẪU]
    about: {
      vi: "Xin chào! Mình là Anh Tú, sinh viên ngành Công Nghệ Kỹ Thuật Điện - Điện Tử tại HCMUTE. Hiện mình đang làm Kỹ sư MEP tại Ricons, tham gia triển khai hệ thống điện và cơ điện cho các công trình xây dựng. Mình yêu thích việc biến bản vẽ thành công trình thực tế, an toàn và hiệu quả.",
      en: "Hi! I'm Anh Tu, an Electrical and Electronics Engineering Technology student at HCMUTE. I'm currently working as an MEP Engineer at Ricons, building electrical and M&E systems for construction projects. I love turning drawings into real, safe and efficient buildings."
    }
  },

  // Ngày lễ dạng YYYY-MM-DD
  ceremonyDate: "2027-01-10",

  invitation: {
    date: { vi: "Chủ Nhật, 10/01/2027", en: "Sunday, January 10, 2027" },
    time: { vi: "3:30 chiều", en: "3:30 PM" },
    // [MẪU] địa điểm
    venue: {
      vi: "Hội trường HCMUTE — 1 Võ Văn Ngân, Thủ Đức, TP.HCM",
      en: "HCMUTE Hall — 1 Vo Van Ngan, Thu Duc, Ho Chi Minh City"
    },
    signature: "— Trần Anh Tú"
  },

  // Liên hệ
  contact: [
    { icon: "✉", label: "Email", value: "anhtut00000@gmail.com", href: "mailto:anhtut00000@gmail.com" },
    { icon: "☎", label: { vi: "Điện thoại", en: "Phone" }, value: "0914 548 835", href: "tel:+84914548835" }
  ],

  // status: "clear" (đã qua) | "current" (đang làm) | "next" (sắp tới / BOSS)
  timeline: [
    {
      date: { vi: "09/2022", en: "Sep 2022" },
      title: { vi: "Nhập học HCMUTE", en: "Enrolled at HCMUTE" },
      desc: {
        vi: "Bắt đầu hành trình ngành Công Nghệ Kỹ Thuật Điện - Điện Tử.",
        en: "Started the Electrical & Electronics Engineering Technology journey."
      },
      icon: "🎒",
      status: "clear"
    },
    {
      date: { vi: "08/2026 – nay", en: "Aug 2026 – now" },
      title: { vi: "Gia nhập Ricons", en: "Joined Ricons" },
      desc: {
        vi: "Kỹ sư MEP tại Ricons — công ty xây dựng.",
        en: "MEP Engineer at Ricons — a construction company."
      },
      icon: "🏗️",
      status: "current"
    },
    {
      date: { vi: "10/01/2027", en: "Jan 10, 2027" },
      title: { vi: "Tốt nghiệp HCMUTE", en: "Graduation at HCMUTE" },
      desc: {
        vi: "Lễ tốt nghiệp — chính thức trở thành Kỹ sư Điện - Điện Tử.",
        en: "Graduation ceremony — officially an Electrical & Electronics Engineer."
      },
      icon: "🎓",
      status: "next"
    }
  ],

  achievements: [
    {
      icon: "🏅",
      date: { vi: "HK1 2024", en: "Semester 1, 2024" },
      title: { vi: "Học bổng Khuyến Khích Học Tập", en: "Academic Encouragement Scholarship" },
      desc: {
        vi: "Đạt học bổng khuyến khích học tập học kỳ 1 năm 2024.",
        en: "Awarded the academic encouragement scholarship for semester 1, 2024."
      }
    },
    {
      icon: "🎓",
      date: { vi: "01/2027", en: "Jan 2027" },
      title: { vi: "Tốt nghiệp loại Giỏi", en: "Graduated with Very Good Classification" },
      desc: {
        vi: "Tốt nghiệp loại Giỏi ngành Công Nghệ Kỹ Thuật Điện - Điện Tử tại HCMUTE.",
        en: "Graduated with Very Good classification in Electrical & Electronics Engineering Technology at HCMUTE."
      }
    }
  ],

  work: {
    company: "Ricons",
    companyDesc: { vi: "Công ty Xây Dựng", en: "Construction Company" },
    position: { vi: "Kỹ Sư MEP", en: "MEP Engineer" },
    start: { vi: "08/2026", en: "Aug 2026" },
    // [MẪU]
    location: { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City" },
    // [MẪU]
    description: {
      vi: "Phụ trách triển khai hệ thống cơ điện (MEP) cho các dự án xây dựng: điện động lực, chiếu sáng, điện nhẹ, phòng cháy chữa cháy và điều hòa thông gió.",
      en: "Responsible for delivering MEP systems for construction projects: power, lighting, ELV, fire protection and HVAC."
    },
    // [MẪU]
    tasks: [
      {
        vi: "Triển khai bản vẽ shop drawing và bóc tách khối lượng hệ thống điện / MEP.",
        en: "Prepare shop drawings and quantity take-offs for electrical / MEP systems."
      },
      {
        vi: "Giám sát thi công lắp đặt, đảm bảo đúng thiết kế, tiến độ và an toàn.",
        en: "Supervise installation to ensure design compliance, schedule and safety."
      },
      {
        vi: "Phối hợp nhà thầu phụ, chủ đầu tư và tham gia nghiệm thu, chạy thử hệ thống.",
        en: "Coordinate with subcontractors and clients; take part in testing & commissioning."
      }
    ],
    // [MẪU]
    skills: [
      "AutoCAD", "Revit MEP", "Shop Drawing",
      { vi: "Điện tòa nhà", en: "Building Electrical" },
      { vi: "PCCC", en: "Fire Protection" },
      "HVAC", "BOQ", "MS Project",
      { vi: "An toàn điện", en: "Electrical Safety" }
    ],
    // [MẪU] lộ trình sự nghiệp
    career: [
      {
        date: { vi: "08/2026", en: "Aug 2026" },
        title: { vi: "Kỹ sư MEP — Ricons", en: "MEP Engineer — Ricons" },
        desc: { vi: "Bắt đầu sự nghiệp tại công trường.", en: "Starting my career on site." },
        status: "current"
      },
      {
        date: { vi: "Mục tiêu 2–3 năm", en: "2–3 year goal" },
        title: { vi: "Kỹ sư MEP chính", en: "Senior MEP Engineer" },
        desc: { vi: "Chủ trì hạng mục cơ điện của dự án.", en: "Lead the MEP package of a project." },
        status: "next"
      },
      {
        date: { vi: "Mục tiêu 5 năm", en: "5 year goal" },
        title: { vi: "Quản lý dự án MEP", en: "MEP Project Manager" },
        desc: { vi: "Quản lý toàn bộ hệ thống MEP của dự án lớn.", en: "Manage all MEP systems of large projects." },
        status: "next"
      }
    ]
  },

  ui: {
    vi: {
      navHome: "Trang chủ",
      navAchievements: "Thành tựu",
      navWork: "Công việc",
      themeToLight: "Chuyển sang chế độ sáng",
      themeToDark: "Chuyển sang chế độ tối",
      menu: "Menu",
      openInvite: "Mở thiệp mời",
      school: "Trường",
      major: "Chuyên ngành",
      ceremony: "Lễ tốt nghiệp",
      aboutTitle: "gioi_thieu.sh",
      journeyTitle: "Hành trình",
      contactTitle: "Liên hệ",
      gameTitle: "Mini game",
      gameHint: "Nhấn Space / ↑ hoặc chạm để nhảy qua bug!",
      statusClear: "Đã qua",
      statusCurrent: "Đang làm",
      statusNext: "Sắp tới",
      achievementsTitle: "Thành tựu",
      achievementsSub: "Những cột mốc mình tự hào.",
      questTitle: "Journey Quest",
      questSub: "Hành trình được kể lại bằng một màn chơi 8-bit.",
      pause: "⏸ Tạm dừng",
      resume: "▶ Tiếp tục",
      questKeys: "Bấm ô hoặc ← → để tới mốc. Click canvas / Space để dừng.",
      workTitle: "Công việc hiện tại",
      since: "Từ",
      location: "Địa điểm",
      tasksTitle: "Nhiệm vụ chính",
      skillsTitle: "Kỹ năng",
      careerTitle: "Lộ trình sự nghiệp",
      footer: "Được dựng bằng ☕ và ⚡",
      close: "Đóng",
      playAgain: "Chơi lại",
      gameOverSub: "...nhưng bạn đã được mời!",
      score: "Điểm",
      inviteLine: "Trân trọng kính mời bạn đến dự Lễ Tốt Nghiệp của",
      inviteDear: "Trân trọng kính mời",
      inviteTo: "đến dự Lễ Tốt Nghiệp của",
      time: "Thời gian",
      venue: "Địa điểm",
      welcomeTitle: "👋 Chào mừng bạn!",
      welcomeText: "Cho mình biết tên của bạn để gửi thiệp mời nhé:",
      namePlaceholder: "nhập tên của bạn...",
      nameError: "Bạn chưa nhập tên!",
      submit: "Xác nhận",
      skip: "Bỏ qua",
      inviteHeader: "✦ THIỆP MỜI ✦",
      thanks: "Sự hiện diện của bạn là niềm vinh hạnh lớn với mình. Cảm ơn bạn đã đồng hành!",
      changeName: "Đổi tên"
    },
    en: {
      navHome: "Home",
      navAchievements: "Achievements",
      navWork: "Work",
      themeToLight: "Switch to light mode",
      themeToDark: "Switch to dark mode",
      menu: "Menu",
      openInvite: "Open invitation",
      school: "University",
      major: "Major",
      ceremony: "Graduation",
      aboutTitle: "about_me.sh",
      journeyTitle: "Journey",
      contactTitle: "Contact",
      gameTitle: "Mini game",
      gameHint: "Press Space / ↑ or tap to jump over bugs!",
      statusClear: "Done",
      statusCurrent: "Now",
      statusNext: "Upcoming",
      achievementsTitle: "Achievements",
      achievementsSub: "Milestones I'm proud of.",
      questTitle: "Journey Quest",
      questSub: "My journey, retold as an 8-bit level.",
      pause: "⏸ Pause",
      resume: "▶ Resume",
      questKeys: "Click a tile or use ← → to jump. Click canvas / Space to pause.",
      workTitle: "Current work",
      since: "Since",
      location: "Location",
      tasksTitle: "Key responsibilities",
      skillsTitle: "Skills",
      careerTitle: "Career path",
      footer: "Built with ☕ and ⚡",
      close: "Close",
      playAgain: "Play again",
      gameOverSub: "...but you're invited!",
      score: "Score",
      inviteLine: "You are cordially invited to the Graduation Ceremony of",
      inviteDear: "We cordially invite",
      inviteTo: "to the Graduation Ceremony of",
      time: "Time",
      venue: "Venue",
      welcomeTitle: "👋 Welcome!",
      welcomeText: "Tell me your name so I can send you an invitation:",
      namePlaceholder: "type your name...",
      nameError: "Please enter your name!",
      submit: "Confirm",
      skip: "Skip",
      inviteHeader: "✦ INVITATION ✦",
      thanks: "Your presence would mean a lot to me. Thank you for being part of my journey!",
      changeName: "Change name"
    }
  }
};
