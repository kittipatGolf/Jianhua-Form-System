/**
 * ① ข้อความที่เปลี่ยนตามปีการศึกษา: แก้ที่ไฟล์นี้ที่เดียว ไม่ต้องแก้ใน component
 * ค่ามาจาก Figma Variables (ชื่อ variable อยู่ในคอมเมนต์ของแต่ละค่า)
 */
const YEAR = 2570;

export const content = {
  school: {
    nameTh: "โรงเรียนเจี้ยนหัว",
    nameEn: "Jianhua School",
  },
  admission: {
    /** ปีการศึกษาที่รับสมัคร (พ.ศ.) */
    academicYearBE: YEAR,
    /** admission/fee */
    fee: "100 บาท",
  },
  payment: {
    /** TODO: รอโรงเรียนยืนยัน (ยังไม่มีใน Figma) */
    bankName: "TODO: รอโรงเรียนยืนยัน",
    /** payment/account-no: เก็บเฉพาะตัวเลข แสดงผลด้วย formatAccountNo() */
    accountNo: "2001815280",
    /** payment/account-name */
    accountName: "โรงเรียนเจี้ยนหัว",
  },
  /** ข้อความทั่วไปของเว็บฝั่งผู้ปกครอง */
  site: {
    /** บรรทัดใต้หัวเรื่องทุกหน้า */
    tagline: "โรงเรียนเจี้ยนหัว · ระบบออนไลน์",
    /** ข้อความขวาของแถบบน (PageHeader) */
    headerTagline: `รับสมัครนักเรียนใหม่ ปีการศึกษา ${YEAR}`,
    /** ชื่อในส่วนท้าย (SiteFooter) */
    footerBrand: "โรงเรียนเจี้ยนหัว · Jianhua School",
    logoSrc: "/images/logo.png",
    contactLabel: "สอบถามการรับสมัคร",
    contactPhone: "034-900129",
    website: "www.jianhua.ac.th",
    websiteUrl: "https://www.jianhua.ac.th",
  },
  /** S01 หน้าแรก */
  home: {
    heroAlt: `เปิดรับสมัครนักเรียนใหม่ ปีการศึกษา ${YEAR} โรงเรียนเจี้ยนหัว โรงเรียนต้นแบบแห่งการศึกษาเพื่ออนาคต`,
    heroDesktop: { src: `/images/hero-${YEAR}.jpg`, width: 1440, height: 226 },
    heroMobile: { src: `/images/hero-${YEAR}-mobile.jpg`, width: 390, height: 182 },
    /** ชื่อใต้ตรา (เว้น 2 ช่องตาม Figma) */
    schoolName: "โรงเรียนเจี้ยนหัว  Jianhua School",
    detailsButton: "รายละเอียดในการรับสมัครเรียน",
    roundClosed: "ขณะนี้ยังไม่เปิดรับสมัคร",
    /** S01b popup PDF */
    detailsTitle: `รายละเอียดในการรับสมัครเรียน ปีการศึกษา ${YEAR}`,
    /** TODO: ลบป้ายเมื่อได้ไฟล์ PDF จริงจากโรงเรียน */
    detailsSampleBadge: "ไฟล์ตัวอย่าง · รอไฟล์จริงจากโรงเรียน",
    close: "ปิด",
  },
  /** หน้าฟอร์มสมัคร S02–S13 */
  apply: {
    /** Stepper บนมือถือก่อนเริ่มกรอก (S02) */
    stepperIdle: "ก่อนเริ่ม · เตรียมเอกสาร",
    /** Stepper มือถือ ตอนกรอกครบทุกขั้น (S10) */
    stepperComplete: "ครบ 4 ขั้น · ตรวจสอบข้อมูล",
    /** คำอธิบายใต้หัวเรื่องของทุกขั้น */
    stepDescription: "ขอความร่วมมือผู้ปกครองหรือนักเรียนที่สมัครเรียน กรอกข้อมูลในใบสมัครให้ครบถ้วน ถูกต้อง",
    prepare: {
      title: "เตรียมไฟล์ก่อนกรอกใบสมัคร",
      description: "เพื่อความสะดวกในการกรอกใบสมัครลงทะเบียนรักษาสิทธิ์ รบกวนให้ผู้ปกครองเตรียมไฟล์",
      /** รายการไฟล์ที่ต้องเตรียม (ข้อความตาม Figma S02) */
      documents: [
        { title: "ไฟล์รูปชุดนักเรียนขนาด 1 นิ้ว 1 รูป", tag: "required" },
        { title: "ไฟล์สำเนาสูติบัตรนักเรียนจำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "required" },
        { title: "ไฟล์สำเนาทะเบียนบ้านนักเรียน จำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "required" },
        { title: "ไฟล์สำเนาทะเบียนบ้านบิดา จำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "required" },
        { title: "ไฟล์สำเนาทะเบียนบ้านมารดา จำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "required" },
        { title: "ไฟล์สำเนาบัตรประจำตัวประชาชนของบิดาจำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "required" },
        { title: "ไฟล์สำเนาบัตรประจำตัวประชาชนของมารดาจำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "required" },
        { title: "ไฟล์สำเนาบัตรประจำตัวประชาชนของนักเรียนจำนวน 1 ฉบับ (พร้อมลงลายมือชื่อรับรองสำเนาถูกต้อง)", tag: "optional" },
        { title: "ไฟล์สำเนาหลักฐานการเปลี่ยนชื่อ - นามสกุล", tag: "optional" },
      ],
    },
    general: {
      applicationDateHelper: "ระบบใส่วันที่ให้อัตโนมัติ",
    },
    /** Alert warning ก่อนกดบันทึก (S09, S10, S12) */
    reviewAlert: {
      title: "ตรวจสอบข้อมูลก่อนกดบันทึก",
      text: "กรุณาตรวจสอบข้อมูลให้เรียบร้อยก่อนกดบันทึกข้อมูล เพื่อความสะดวกในการดำเนินการและการติดต่อประสานงานของโรงเรียน",
    },
    /** S10 สรุปก่อนบันทึก + S10b popup ยืนยัน */
    review: {
      title: "ตรวจสอบข้อมูลก่อนบันทึก",
      description: "ตรวจสอบข้อมูลทุกขั้น ถ้าต้องแก้ ให้กดแก้ไขที่ขั้นนั้น",
      confirmTitle: "ยืนยันการบันทึกข้อมูล",
      confirmText:
        "กรุณาตรวจสอบข้อมูลให้เรียบร้อยก่อนกดบันทึกข้อมูล เพื่อความสะดวกในการดำเนินการและการติดต่อประสานงานของโรงเรียน",
      confirmCancel: "กลับไปตรวจสอบ",
      /** ข้อมูลขั้นไหนยังไม่ครบ (พาไปขั้นนั้น) */
      incomplete: (stepLabel: string) => `ข้อมูล "${stepLabel}" ยังไม่ครบ กรุณากรอกให้ครบก่อนบันทึก`,
    },
    /** S11 ชำระค่าสมัคร */
    payment: {
      refundNote: "เมื่อชำระแล้วไม่จ่ายคืนทุกกรณี",
      slipLabel: "แนบสลิปการโอน",
    },
    /** S12 มอบตัว */
    agreement: {
      guardianLabel: "ข้าพเจ้า (ชื่อผู้ปกครอง)",
      /** ข้อความรับรองในกล่องเทา (Figma S12) */
      statement:
        "ข้าพเจ้าขอรับรองว่าจะให้การสนับสนุนการศึกษาและดูแลตักเตือนนักเรียนที่อยู่ในความปกครองของข้าพเจ้า ในเรื่องของการเล่าเรียนและความประพฤติให้ถูกต้องตามกฎระเบียบของโรงเรียนและเหมาะสมกับสภาพของการเป็นนักเรียนอย่างเต็มที่",
      signatureLabel: "ลงชื่อ (ผู้ปกครอง)",
      dateLabel: "ระบุวันที่/เดือน/ปี",
    },
    /** S13 เสร็จเรียบร้อย + หน้าพิมพ์ */
    done: {
      title: "เสร็จเรียบร้อย",
      applicationNoLabel: "เลขที่ใบสมัคร",
      copied: "คัดลอกเลขที่ใบสมัครแล้ว",
      downloadPdf: "ดาวน์โหลดไฟล์ PDF",
      backHome: "กลับหน้าหลัก",
      printTitle: `ใบสมัครเข้าเรียน ปีการศึกษา ${YEAR}`,
      print: "พิมพ์ / บันทึกเป็น PDF",
      backToDone: "กลับ",
    },
  },
  /** หัวเรื่องของแต่ละหน้า */
  titles: {
    /** S02–S10 และ S13 */
    apply: `แบบฟอร์มสมัครเข้าเรียน ปีการศึกษา ${YEAR}`,
    /** S11 */
    payment: `การชำระค่าสมัครเข้าเรียนโรงเรียนเจี้ยนหัว ปีการศึกษา ${YEAR} (ระบบออนไลน์)`,
    /** S12 */
    agreement: `แบบฟอร์มมอบตัวนักเรียนโรงเรียนเจี้ยนหัว ปีการศึกษา ${YEAR} (ระบบออนไลน์)`,
  },
  breadcrumb: {
    home: "หน้าหลัก",
    apply: "แบบฟอร์มสมัครเข้าเรียน",
  },
  /** ข้อความปุ่มตาม Figma */
  actions: {
    /** ปุ่มหน้าแรก (S01) */
    apply: "แบบฟอร์มสมัครเข้าเรียน",
    /** ปุ่มบันทึกของทุกหน้าในฟอร์ม */
    save: "บันทึกข้อมูล",
  },
  /** หลังบ้าน (CMS) */
  cms: {
    /** บรรทัดใต้ตราใน Sidebar และชื่อแท็บ */
    caption: "ระบบรับสมัคร · หลังบ้าน",
    login: {
      title: "เข้าสู่ระบบหลังบ้าน",
      description: "สำหรับเจ้าหน้าที่ระบบรับสมัครนักเรียน",
      email: "อีเมล",
      password: "รหัสผ่าน",
      submit: "เข้าสู่ระบบ",
      forgot: "ลืมรหัสผ่าน ติดต่อผู้ดูแลระบบของโรงเรียน",
      /** บัญชีทดสอบ (แสดงเฉพาะโหมด mock) */
      demoTitle: "บัญชีทดสอบ (โหมด mock)",
      demoHint: "กดปุ่มเพื่อเข้าสู่ระบบด้วยบัญชีนั้นได้ทันที",
      demoPassword: "รหัสผ่าน",
    },
    logout: "ออกจากระบบ",
    navGroups: { routine: "งานประจำ", settings: "ตั้งค่าระบบ" },
    /** ป้ายในตัวเลือกปีการศึกษาของ TopBar */
    yearOption: (year: number) => `ปีการศึกษา ${year}`,
    yearSelectLabel: "เลือกปีการศึกษา",
    /** หัวเรื่องและคำอธิบายของแต่ละหน้า (title ใช้เป็นชื่อเมนูและ breadcrumb ด้วย) */
    pages: {
      home: { title: "ภาพรวม", description: `รอบปีการศึกษา ${YEAR}` },
      applications: { title: "ใบสมัคร", description: `ใบสมัครทั้งหมดของรอบปีการศึกษา ${YEAR}` },
      slips: { title: "ตรวจสลิป", description: "ตรวจสลิปการโอนค่าสมัคร", countLabel: "รอตรวจ" },
      handover: { title: "รับมอบตัว", description: "ใบสมัครที่สลิปผ่านแล้ว รอเจ้าหน้าที่ลงชื่อรับมอบตัว", countLabel: "รอรับมอบตัว" },
      rounds: { title: "รอบรับสมัคร", description: "ตั้งค่าปีการศึกษา ช่วงวันรับสมัคร และไฟล์ประกาศ" },
      form: { title: "ฟอร์มสมัคร", description: "ตั้งค่าช่องและตัวเลือกในฟอร์มสมัคร" },
      content: { title: "เนื้อหาหน้าแรก", description: "แก้ไขข้อความและรูปภาพบนหน้าแรก" },
      users: { title: "ผู้ใช้หลังบ้าน", description: "จัดการบัญชีและสิทธิ์ของเจ้าหน้าที่" },
    },
    /** A05 ตรวจสลิป */
    slipQueue: {
      description: (n: number) => `รอตรวจ ${n} ใบ · เรียงจากส่งก่อน`,
      search: "ค้นหาชื่อ หรือเลขที่ใบสมัคร",
      allDates: "ทุกวันที่ส่งสลิป",
      pendingFilter: "สถานะ: รอตรวจสลิป",
      sentAt: "ส่งสลิปเมื่อ",
      check: "ตรวจสอบ",
      empty: "ไม่มีสลิปรอตรวจ",
      amount: "ยอดที่ต้องชำระ",
      account: "บัญชีปลายทาง",
      attachedAt: "แนบสลิปเมื่อ",
      guardian: "ผู้ปกครอง",
      note: "หมายเหตุ",
      notePlaceholder: "ถ้าไม่ผ่าน ระบุเหตุผล เช่น ยอดเงินไม่ตรง",
      notification: "ระบบไม่แจ้งผู้ปกครองอัตโนมัติ ถ้าสลิปไม่ผ่าน เจ้าหน้าที่โทรแจ้งตามเบอร์ด้านบน",
      preview: "ภาพสลิป · คลิกเพื่อขยาย",
      missingPreview: "ไม่สามารถแสดงไฟล์สลิปได้",
      viewFile: "เปิดไฟล์สลิป",
      approve: "สลิปผ่าน",
      reject: "สลิปไม่ผ่าน",
      approved: (no: string) => `สลิปผ่านแล้ว · ${no}`,
      rejected: (no: string) => `บันทึกสลิปไม่ผ่านแล้ว · ${no}`,
    },
    /** A06 รับมอบตัว */
    handoverQueue: {
      description: (n: number) => `สลิปผ่านแล้ว รอเจ้าหน้าที่ลงชื่อรับมอบตัว ${n} ใบ`,
      pendingFilter: "สถานะ: รอรับมอบตัว",
      allDates: "ทุกวันที่ลงชื่อ",
      signedAt: "ผู้ปกครองลงชื่อเมื่อ",
      empty: "ไม่มีใบสมัครรอรับมอบตัว",
      guardianSection: "ส่วนของผู้ปกครอง",
      staffSection: "ส่วนของเจ้าหน้าที่",
      guardian: "ข้าพเจ้า",
      relation: "เกี่ยวข้องเป็น",
      agreementDate: "วันที่ลงชื่อ",
      guardianSignature: "ลายมือชื่อผู้ปกครอง",
      receiver: "ผู้รับมอบตัว",
      receivedDate: "วันที่รับมอบตัว",
      staffSignature: "ลงชื่อผู้รับมอบตัว",
      save: "บันทึกการรับมอบตัว",
      saved: (no: string) => `บันทึกการรับมอบตัวแล้ว · ${no}`,
    },
    /** A07/A08 รอบรับสมัคร */
    rounds: {
      description: "แต่ละรอบมีการตั้งค่าและฟอร์มของตัวเอง",
      copyHint: "สร้างรอบใหม่ระบบจะคัดลอกการตั้งค่าและฟอร์มจากรอบล่าสุดมาให้ แก้ได้จนกว่าจะเปิดรับสมัคร",
      create: "สร้างรอบใหม่",
      empty: "ยังไม่มีรอบรับสมัคร",
      year: "ปีการศึกษา",
      window: "ช่วงเปิดรับสมัคร",
      applications: "ใบสมัคร",
      form: "ฟอร์ม",
      status: "สถานะรอบ",
      view: (year: number) => `ดูรอบปีการศึกษา ${year}`,
      back: "กลับไปรอบรับสมัคร",
      draftDescription: "ฉบับร่าง · ผู้ปกครองยังมองไม่เห็นจนกว่าจะเปิดรับสมัคร",
      locked: "การตั้งค่าของรอบนี้ถูกล็อกหลังเปิดรับสมัคร",
      info: "ข้อมูลรอบ",
      general: "ตั้งค่าทั่วไป",
      formTab: "ฟอร์มสมัคร",
      conditions: "เงื่อนไข",
      openDate: "วันเปิดรับสมัคร",
      closeDate: "วันปิดรับสมัคร",
      open: "เปิดรับสมัคร",
      openHint: "เปิดแล้วผู้ปกครองจะเห็นฟอร์มที่หน้าแรกทันที และฟอร์มจะถูกล็อกเมื่อมีผู้สมัครคนแรก",
      payment: "ค่าสมัครและบัญชีรับเงิน",
      fee: "ค่าสมัคร (บาท)",
      bank: "ธนาคาร",
      selectBank: "เลือกธนาคาร",
      otherBank: "ระบุชื่อธนาคาร",
      accountNo: "เลขที่บัญชี",
      accountName: "ชื่อบัญชี",
      refund: "ข้อความเรื่องการคืนเงิน",
      refundHint: "แสดงใต้ข้อมูลบัญชีในหน้าชำระเงิน (S11)",
      grades: "ระดับชั้นที่เปิดรับ",
      options: "ตัวเลือกที่ใช้ในฟอร์ม",
      optionGroups: {
        annualIncomes: { label: "ช่วงรายได้ต่อปี", description: (n: number) => `${n} ตัวเลือก · ใช้ในข้อมูลบิดา มารดา` },
        documents: { label: "รายการเอกสารที่ต้องเตรียม", description: (n: number) => `${n} รายการ · แสดงในหน้า S02` },
        religions: { label: "ศาสนา", description: (n: number) => `${n} ตัวเลือก · มี “อื่นๆ ระบุ”` },
      },
      preview: "ดูตัวอย่างฟอร์ม",
      previewHint: "ตัวอย่างการตั้งค่าของรอบนี้",
      edit: "แก้ไข",
      editOptions: "แก้ไขตัวเลือก",
      addOption: "เพิ่มตัวเลือก",
      option: (i: number) => `ตัวเลือกที่ ${i}`,
      moveOption: (i: number) => `จัดลำดับตัวเลือกที่ ${i}`,
      removeOption: (i: number) => `ลบตัวเลือกที่ ${i}`,
      cancel: "ยกเลิก",
      close: "ปิด",
      save: "บันทึก",
      saved: "บันทึกแล้ว",
    },
    formEditor: {
      structure: "โครงสร้างฟอร์ม",
      settings: "ตั้งค่าช่อง",
      pickField: "เลือกช่องจากโครงสร้างฟอร์มเพื่อตั้งค่า",
      step: (index: number, label?: string) => `ขั้นที่ ${index + 1}${label ? ` · ${label}` : ""}`,
      fields: (n: number) => `${n} ช่อง`,
      lockedFlow: "ชำระเงิน และมอบตัว เป็นขั้นคงที่ ตั้งค่าในแท็บตั้งค่าทั่วไป",
      addStep: "เพิ่มขั้นตอน",
      editStep: "แก้ไขขั้นตอน",
      deleteStep: "ลบขั้นตอน",
      stepName: "ชื่อขั้นตอน",
      stepHint: "ผู้ปกครองเห็นชื่อนี้ที่แถบขั้นตอนด้านบนฟอร์ม",
      stepPlaceholder: "เช่น ข้อมูลพี่น้อง",
      stepLocked: "ขั้นนี้มีช่องหลัก จึงลบขั้นตอนไม่ได้ ขั้นที่เพิ่มเองลบได้เมื่อย้ายหรือลบช่องข้างในออกหมดแล้ว",
      addAfter: "แทรกต่อจาก",
      addField: "เพิ่มช่อง",
      deleteField: "ลบช่อง",
      deleteDescription: "ช่องนี้และเงื่อนไขที่ผูกกับช่องนี้จะถูกลบออกจากฟอร์ม ลบแล้วกู้คืนไม่ได้",
      fieldType: "ชนิดช่อง",
      fieldStep: "อยู่ในขั้นที่",
      fieldLabel: "ชื่อช่อง",
      fieldHint: "ผู้ปกครองเห็นข้อความนี้เป็นหัวช่อง",
      fieldPlaceholder: "เช่น ความสามารถพิเศษ",
      helpText: "ข้อความช่วย",
      helpHint: "แสดงใต้ช่อง ใช้บอกตัวอย่างหรือรูปแบบที่ต้องกรอก",
      required: "บังคับกรอก",
      requiredHint: "ถ้าเปิด ผู้ปกครองต้องกรอกช่องนี้ก่อนข้ามไปขั้นถัดไป",
      core: "ช่องหลัก",
      coreHint: "ช่องหลักใช้ใน PDF ใบสมัคร การค้นหา และไฟล์ Excel จึงลบหรือเปลี่ยนชนิดไม่ได้",
      types: {
        text: "ข้อความ", number: "ตัวเลข", dropdown: "dropdown", radio: "เลือกได้ 1 ข้อ",
        checkbox: "เลือกได้หลายข้อ", date: "วันที่", phone: "เบอร์โทร", file: "อัปโหลดไฟล์", address: "กลุ่มที่อยู่",
      },
      options: "ตัวเลือกคำตอบ (คั่นด้วยจุลภาค)",
      rules: "เงื่อนไขของช่องนี้",
      noRules: "ยังไม่มีเงื่อนไข ช่องนี้แสดงตลอด",
      addRule: "เพิ่มเงื่อนไข",
      ruleSource: "ถ้าช่อง",
      ruleOperator: "เงื่อนไข",
      ruleValue: "ค่า",
      ruleAction: "ให้ช่องนี้",
      equals: "เท่ากับ",
      notEquals: "ไม่เท่ากับ",
      show: "แสดง",
      hide: "ซ่อน",
      ruleHint: (target: string, action: string, source: string, operator: string, value: string) =>
        `ช่อง “${target}” จะ${action}เมื่อ “${source}” ${operator} “${value}”`,
      exportHint: "ช่องที่เพิ่มเองจะอยู่ในไฟล์ Excel และหน้ารายละเอียดใบสมัคร แต่ไม่อยู่ใน PDF ใบสมัคร เพราะ PDF ใช้แบบฟอร์มคงที่ของโรงเรียน",
      editHint: "ฉบับร่าง",
      autoSaved: (time: string) => `บันทึกอัตโนมัติล่าสุด ${time}`,
      published: (number: number) => `เผยแพร่แล้ว · เวอร์ชัน ${number}`,
      publish: "เผยแพร่ฟอร์ม",
      publishTitle: (year: number) => `เผยแพร่ฟอร์มปีการศึกษา ${year}`,
      publishDescription: "ฟอร์มจะใช้ได้เมื่อเปิดรับสมัคร และจะถูกล็อกทันทีที่มีผู้สมัครคนแรก ถ้าต้องแก้หลังจากนั้นต้องสร้างเวอร์ชันใหม่",
      publishConfirm: "เผยแพร่",
      publishBack: "กลับไปแก้",
      publishSaved: (year: number) => `เผยแพร่ฟอร์มปีการศึกษา ${year} แล้ว`,
      locked: "ฟอร์มนี้ล็อกแล้ว",
      lockedHint: (year: number, n: number) =>
        `รอบปีการศึกษา ${year} มีผู้สมัครแล้ว ${n} คน หากต้องแก้ให้สร้างเวอร์ชันใหม่ ใบสมัครเดิมยังผูกกับฟอร์มเดิม`,
      newVersion: "สร้างเวอร์ชันใหม่",
      previewHint: "ตัวอย่างโครงสร้างฟอร์มของเวอร์ชันนี้",
    },
    users: {
      add: "เพิ่มผู้ใช้",
      name: "ชื่อ–นามสกุล",
      email: "อีเมล",
      role: "บทบาท",
      status: "สถานะ",
      lastSeen: "เข้าใช้ล่าสุด",
      admin: "ผู้ดูแลระบบ",
      staff: "เจ้าหน้าที่",
      permissions: "สิทธิ์ของแต่ละบทบาท",
      adminHint: "ใช้ได้ทุกเมนู รวมถึงตั้งค่ารอบ ฟอร์ม เนื้อหาหน้าแรก และผู้ใช้",
      staffHint: "ดูใบสมัคร ตรวจสลิป และรับมอบตัว ไม่เห็นเมนูตั้งค่า",
      localInviteHint: "บันทึกรายชื่อในเบราว์เซอร์นี้ การส่งลิงก์ตั้งรหัสผ่านต้องเชื่อมระบบหลังบ้าน",
      pending: "รอเชิญ",
      active: "ใช้งานอยู่",
      localSaved: "บันทึกรายชื่อผู้ใช้แล้ว",
      total: (n: number, active: number) => `${n} คน · ใช้งานอยู่ ${active} คน`,
    },
    /** A02 ภาพรวม */
    dashboard: {
      description: (year: number, open?: string, close?: string) =>
        open && close ? `รอบปีการศึกษา ${year} · เปิดรับสมัคร ${open} – ${close}` : `รอบปีการศึกษา ${year}`,
      total: { label: "ใบสมัครทั้งหมด", meta: (n: number) => `+${n} ใบใน 7 วันล่าสุด` },
      slipPending: {
        label: "รอตรวจสลิป",
        meta: (days: number) => (days < 1 ? "เก่าสุดรอไม่ถึง 1 วัน" : `เก่าสุดรอ ${days} วัน`),
        none: "ไม่มีสลิปค้างตรวจ",
      },
      slipRejected: { label: "สลิปไม่ผ่าน", meta: "รอผู้ปกครองแนบสลิปใหม่" },
      handoverDone: { label: "มอบตัวครบ", meta: (pct: number) => `${pct}% ของใบสมัครทั้งหมด` },
      tasks: {
        title: "งานที่ต้องทำ",
        slip: {
          title: (n: number) => `สลิปรอตรวจ ${n} ใบ`,
          /** วันที่ของสลิปที่รอนานที่สุด */
          caption: (date: string) => `เก่าสุดส่งมาเมื่อ ${date}`,
          none: "ไม่มีสลิปค้างตรวจ",
          action: "ไปตรวจสลิป",
        },
        handover: {
          title: (n: number) => `รอรับมอบตัว ${n} ใบ`,
          caption: "สลิปผ่านแล้ว รอเจ้าหน้าที่ลงชื่อรับมอบตัว",
          action: "ไปรับมอบตัว",
        },
        rejected: {
          title: (n: number) => `สลิปไม่ผ่าน ${n} ใบ`,
          caption: "รอผู้ปกครองแนบสลิปใหม่ · ติดต่อทางโทรศัพท์",
          action: "ดูรายการ",
        },
      },
      byGrade: { title: "ใบสมัครตามระดับชั้น", empty: "ยังไม่มีใบสมัคร", unit: "ใบ" },
      recent: { title: "ใบสมัครล่าสุด", viewAll: "ดูทั้งหมด", empty: "ยังไม่มีใบสมัคร" },
    },
    /** A03 รายการใบสมัคร · A04 รายละเอียดใบสมัคร */
    applications: {
      description: (year: number, total?: number) =>
        total === undefined ? `ใบสมัครทั้งหมดของรอบปีการศึกษา ${year}` : `ใบสมัครทั้งหมดของรอบปีการศึกษา ${year} · ${total} ใบ`,
      export: "Export Excel",
      exportFileName: (year: number) => `ใบสมัคร-${year}.csv`,
      searchLabel: "ค้นหาใบสมัคร",
      searchPlaceholder: "ค้นหาชื่อ เลขที่ใบสมัคร หรือเลข 13 หลัก",
      allLevels: "ทุกระดับชั้น",
      allStatuses: "ทุกสถานะ",
      allDates: "ทุกช่วงวันที่",
      levelLabel: "ระดับชั้น",
      statusLabel: "สถานะ",
      dateLabel: "วันที่สมัคร",
      dateOptions: { today: "วันนี้", "7d": "7 วันล่าสุด", "30d": "30 วันล่าสุด" },
      columns: {
        no: "เลขที่ใบสมัคร",
        name: "ชื่อนักเรียน",
        grade: "ระดับชั้น",
        date: "วันที่สมัคร",
        status: "สถานะ",
        idCard: "เลขประจำตัวประชาชน",
      },
      view: (no: string) => `ดูใบสมัคร ${no}`,
      empty: { title: "ไม่พบใบสมัคร", text: "ลองเปลี่ยนคำค้นหาหรือตัวกรอง", action: "ล้างตัวกรอง" },
      emptyYear: { title: "ยังไม่มีใบสมัคร", text: "เมื่อผู้ปกครองส่งใบสมัคร รายการจะแสดงที่นี่" },
      detail: {
        appliedAt: (at: string) => `สมัครเมื่อ ${at}`,
        downloadPdf: "ดาวน์โหลด PDF",
        reviewSlip: "ตรวจสลิป",
        tabsLabel: "ส่วนของใบสมัคร",
        tabs: { info: "ข้อมูลใบสมัคร", payment: "การชำระเงิน", handover: "มอบตัว", files: (n: number) => `ไฟล์แนบ (${n})` },
        status: "สถานะ",
        files: "ไฟล์แนบ",
        timeline: {
          submitted: "ส่งใบสมัครแล้ว",
          byGuardian: "ผู้ปกครอง",
          waitingSlip: "รอแนบสลิป",
          waitingSlipNote: "รอผู้ปกครองโอนค่าสมัครและแนบสลิป",
          slipAttached: "แนบสลิปแล้ว",
          slipPending: "รอตรวจสลิป",
          slipPendingNote: "รอเจ้าหน้าที่ตรวจ",
          slipApproved: "สลิปผ่าน",
          slipRejected: "สลิปไม่ผ่าน",
          handoverPending: "รอรับมอบตัว",
          handoverPendingNote: "รอเจ้าหน้าที่ลงชื่อรับมอบตัว",
          handoverDone: "มอบตัวครบ",
        },
        payment: {
          title: "การชำระเงิน",
          amount: "ยอดที่ต้องชำระ",
          account: "บัญชีปลายทาง",
          slipAt: "แนบสลิปเมื่อ",
          result: "ผลตรวจสลิป",
          resultPending: "รอเจ้าหน้าที่ตรวจ",
          resultApproved: "ผ่าน",
          resultRejected: "ไม่ผ่าน",
          slipCard: "สลิปโอนเงิน",
          slipHint: "ภาพสลิป · คลิกเพื่อขยาย",
          noSlip: "ผู้ปกครองยังไม่แนบสลิป",
        },
        handover: {
          title: "มอบตัว",
          callout: "รับมอบตัวได้หลังสลิปผ่าน",
          guardian: "ผู้ปกครองที่มอบตัว",
          signedAt: "ลงชื่อเมื่อ",
          receiver: "ผู้รับมอบตัว",
          notReceived: "ยังไม่รับมอบตัว",
          signature: "ลายมือชื่อผู้ปกครอง",
          signatureAlt: (name: string) => `ลายมือชื่อของ ${name}`,
          noSignature: "ผู้ปกครองยังไม่ได้ลงชื่อ",
        },
        filesTab: { title: (n: number) => `ไฟล์แนบ (${n})`, empty: "ไม่มีไฟล์แนบ", view: "ดูไฟล์", download: "ดาวน์โหลด" },
        notFound: {
          title: "ไม่พบใบสมัคร",
          text: "ใบสมัครนี้อาจถูกลบ หรือลิงก์ไม่ถูกต้อง",
          action: "กลับไปหน้าใบสมัคร",
        },
      },
    },
    /** หน้าที่ไม่มีใน CMS */
    notFound: { title: "ไม่พบหน้านี้", text: "ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายไปแล้ว", action: "กลับหน้าภาพรวม" },
  },
} as const;

export type Content = typeof content;

/** จัดรูปเลขบัญชี 10 หลักเป็น xxx-x-xxxxx-x เช่น 2001815280 → 200-1-81528-0 */
export function formatAccountNo(digits: string): string {
  const d = digits.replace(/\D/g, "");
  if (d.length !== 10) return d;
  return `${d.slice(0, 3)}-${d.slice(3, 4)}-${d.slice(4, 9)}-${d.slice(9)}`;
}
