
import { Theme, CardStatus, Flashcard } from './types';

// Helper to generate IDs if needed (though we use IDs from JSON)
const generateId = () => Math.random().toString(36).substring(2, 9);

// Mappings for Topic Metadata
const TOPIC_METADATA: Record<string, { color: string; icon: string; description: string }> = {
  'Alltag': { color: 'slate', icon: '☕️', description: '日常生活必备词汇。' },
  'Reisen': { color: 'sky', icon: '✈️', description: '下一次冒险的词汇。' },
  'Arbeit': { color: 'gray', icon: '💼', description: '职场专业词汇。' },
  'Gesundheit': { color: 'teal', icon: '🏥', description: '医疗与健康术语。' },
  'Essen': { color: 'orange', icon: '🍔', description: '美味的食物词汇。' },
  // New Topics
  '教育': { color: 'indigo', icon: '🎓', description: '学校、大学与终身学习。' },
  '科技': { color: 'blue', icon: '🚀', description: '数字化、AI与未来科技。' },
  '社会': { color: 'emerald', icon: '🌍', description: '社会结构、责任与挑战。' },
  '哲学': { color: 'violet', icon: '💡', description: '思考存在、道德与真理。' }
};

// Raw Data from flashcards.json (Injected)
const RAW_FLASHCARDS_DATA = [
  {
    "id": "1",
    "front": "sich Wissen aneignen",
    "front_desc": "Viele Jugendliche eignen sich Wissen online an.",
    "back": "获得知识",
    "back_desc": "许多年轻人通过网络学习知识。",
    "topics": "教育"
  },
  {
    "id": "2",
    "front": "Fähigkeiten erwerben",
    "front_desc": "In der Schule erwerben Kinder wichtige soziale Fähigkeiten.",
    "back": "获得能力",
    "back_desc": "孩子在学校获得重要的社交能力。",
    "topics": "教育"
  },
  {
    "id": "3",
    "front": "Wissen vermitteln",
    "front_desc": "Gute Lehrer vermitteln komplexe Inhalte verständlich.",
    "back": "传授知识",
    "back_desc": "好老师能清晰传授复杂内容。",
    "topics": "教育"
  },
  {
    "id": "4",
    "front": "Kompetenzen entwickeln",
    "front_desc": "Schüler sollen kreative Kompetenzen entwickeln.",
    "back": "发展能力",
    "back_desc": "学生应发展创造性能力。",
    "topics": "教育"
  },
  {
    "id": "5",
    "front": "zum Lernen motivieren",
    "front_desc": "Lehrer sollten Schüler zum Lernen motivieren.",
    "back": "激励学习",
    "back_desc": "老师应激励学生学习。",
    "topics": "教育"
  },
  {
    "id": "6",
    "front": "Lernbereitschaft fördern",
    "front_desc": "Ein gutes Klima fördert die Lernbereitschaft.",
    "back": "促进学习意愿",
    "back_desc": "良好氛围促进学习意愿。",
    "topics": "教育"
  },
  {
    "id": "7",
    "front": "selbstständig lernen",
    "front_desc": "Studierende müssen vieles selbstständig lernen.",
    "back": "独立学习",
    "back_desc": "大学生必须独立学习很多内容。",
    "topics": "教育"
  },
  {
    "id": "8",
    "front": "den Unterricht gestalten",
    "front_desc": "Lehrer gestalten den Unterricht interaktiv.",
    "back": "设计课堂",
    "back_desc": "老师把课堂设计得更互动。",
    "topics": "教育"
  },
  {
    "id": "9",
    "front": "Stoff vermitteln",
    "front_desc": "Der Stoff wird in Modulen vermittelt.",
    "back": "教授内容",
    "back_desc": "内容通过模块教授。",
    "topics": "教育"
  },
  {
    "id": "10",
    "front": "Lernfortschritt beurteilen",
    "front_desc": "Lehrkräfte beurteilen den Lernfortschritt regelmäßig.",
    "back": "评估进展",
    "back_desc": "老师定期评估学习进展。",
    "topics": "教育"
  },
  {
    "id": "11",
    "front": "Zugang zu Bildung haben",
    "front_desc": "Nicht alle Kinder haben gleichen Zugang zu Bildung.",
    "back": "拥有受教育机会",
    "back_desc": "并非所有孩子都有平等教育机会。",
    "topics": "教育"
  },
  {
    "id": "12",
    "front": "Bildungschancen verbessern",
    "front_desc": "Förderprogramme verbessern Bildungschancen.",
    "back": "改善教育机会",
    "back_desc": "支持项目提高教育机会。",
    "topics": "教育"
  },
  {
    "id": "13",
    "front": "in Bildung investieren",
    "front_desc": "Staaten investieren zu wenig in Bildung.",
    "back": "投资教育",
    "back_desc": "国家在教育上的投资不足。",
    "topics": "教育"
  },
  {
    "id": "14",
    "front": "unter Leistungsdruck stehen",
    "front_desc": "Schüler stehen unter großem Leistungsdruck.",
    "back": "面临压力",
    "back_desc": "学生承担巨大压力。",
    "topics": "教育"
  },
  {
    "id": "15",
    "front": "Lernschwächen haben",
    "front_desc": "Kinder mit Lernschwächen brauchen Unterstützung.",
    "back": "有学习弱项",
    "back_desc": "有学习弱项的孩子需要帮助。",
    "topics": "教育"
  },
  {
    "id": "16",
    "front": "den Anschluss verlieren",
    "front_desc": "Bei langen Fehlzeiten verliert man schnell den Anschluss.",
    "back": "跟不上进度",
    "back_desc": "长时间缺席容易跟不上。",
    "topics": "教育"
  },
  {
    "id": "17",
    "front": "eine Prüfung ablegen",
    "front_desc": "Studierende müssen am Semesterende Prüfungen ablegen.",
    "back": "参加考试",
    "back_desc": "大学生必须期末参加考试。",
    "topics": "教育"
  },
  {
    "id": "18",
    "front": "eine Prüfung bestehen",
    "front_desc": "Viele hoffen, die Prüfung zu bestehen.",
    "back": "通过考试",
    "back_desc": "许多人希望通过考试。",
    "topics": "教育"
  },
  {
    "id": "19",
    "front": "eine Prüfung nicht bestehen",
    "front_desc": "Einige haben die Prüfung leider nicht bestanden.",
    "back": "没通过考试",
    "back_desc": "有些人考试没通过。",
    "topics": "教育"
  },
  {
    "id": "20",
    "front": "das Lernen erleichtern",
    "front_desc": "Digitale Tools erleichtern das Lernen.",
    "back": "让学习更容易",
    "back_desc": "数字工具让学习更简单。",
    "topics": "教育"
  },
  {
    "id": "21",
    "front": "Lernstrategien anwenden",
    "front_desc": "Erfolgreiche Schüler wenden gute Strategien an.",
    "back": "使用学习方法",
    "back_desc": "成功学生使用有效策略。",
    "topics": "教育"
  },
  {
    "id": "22",
    "front": "Kenntnisse vertiefen",
    "front_desc": "Im Studium vertieft man seine Fachkenntnisse.",
    "back": "加深知识",
    "back_desc": "在大学加深专业知识。",
    "topics": "教育"
  },
  {
    "id": "23",
    "front": "Kenntnisse erweitern",
    "front_desc": "Online-Kurse erweitern berufliche Kenntnisse.",
    "back": "扩展知识",
    "back_desc": "在线课程扩展职业知识。",
    "topics": "教育"
  },
  {
    "id": "24",
    "front": "eine Fähigkeit verbessern",
    "front_desc": "Regelmäßiges Training verbessert Fähigkeiten.",
    "back": "提升技能",
    "back_desc": "定期训练能提升技能。",
    "topics": "教育"
  },
  {
    "id": "25",
    "front": "eine Fähigkeit beherrschen",
    "front_desc": "Wer eine Sprache beherrscht, hat Vorteile.",
    "back": "掌握技能",
    "back_desc": "掌握一门语言是优势。",
    "topics": "教育"
  },
  {
    "id": "26",
    "front": "eine Schule besuchen",
    "front_desc": "Viele Kinder besuchen Ganztagsschulen.",
    "back": "就读学校",
    "back_desc": "很多孩子上全日制学校。",
    "topics": "教育"
  },
  {
    "id": "27",
    "front": "schulische Leistungen",
    "front_desc": "Die schulischen Leistungen hängen oft von der Motivation ab.",
    "back": "学业表现",
    "back_desc": "学业表现常取决于动力。",
    "topics": "教育"
  },
  {
    "id": "28",
    "front": "ein Fach wählen",
    "front_desc": "In der Oberstufe wählt man unterschiedliche Fächer.",
    "back": "选择学科",
    "back_desc": "高中阶段可选择不同科目。",
    "topics": "教育"
  },
  {
    "id": "29",
    "front": "ein Fach belegen",
    "front_desc": "Viele belegen Informatik als Wahlfach.",
    "back": "选修课程",
    "back_desc": "很多人选修信息学。",
    "topics": "教育"
  },
  {
    "id": "30",
    "front": "ein Studium aufnehmen",
    "front_desc": "Immer mehr junge Menschen nehmen ein Studium auf.",
    "back": "开始大学学习",
    "back_desc": "越来越多年轻人开始大学学习。",
    "topics": "教育"
  },
  {
    "id": "31",
    "front": "ein Studium abbrechen",
    "front_desc": "Manche brechen ihr Studium aus Stress ab.",
    "back": "辍学",
    "back_desc": "有些人因压力辍学。",
    "topics": "教育"
  },
  {
    "id": "32",
    "front": "ein Studium abschließen",
    "front_desc": "Die meisten schließen ihr Studium erfolgreich ab.",
    "back": "毕业完成",
    "back_desc": "大多数人成功毕业。",
    "topics": "教育"
  },
  {
    "id": "33",
    "front": "theoretische Kenntnisse",
    "front_desc": "Viele klagen über zu viele theoretische Kenntnisse.",
    "back": "理论知识",
    "back_desc": "很多人抱怨理论过多。",
    "topics": "教育"
  },
  {
    "id": "34",
    "front": "praktische Erfahrungen",
    "front_desc": "Praktika vermitteln praktische Erfahrungen.",
    "back": "实践经验",
    "back_desc": "实习提供实践经验。",
    "topics": "教育"
  },
  {
    "id": "35",
    "front": "Unterrichtsausfall",
    "front_desc": "Unterrichtsausfall beeinträchtigt das Lernen.",
    "back": "课程缺课",
    "back_desc": "缺课影响学习。",
    "topics": "教育"
  },
  {
    "id": "36",
    "front": "Lernmaterial zur Verfügung stellen",
    "front_desc": "Schulen müssen modernes Lernmaterial bereitstellen.",
    "back": "提供学习资料",
    "back_desc": "学校必须提供现代学习资料。",
    "topics": "教育"
  },
  {
    "id": "37",
    "front": "auf individuelle Bedürfnisse eingehen",
    "front_desc": "Gute Lehrer gehen auf Schülerbedürfnisse ein.",
    "back": "满足个人需求",
    "back_desc": "好老师关注学生个性化需求。",
    "topics": "教育"
  },
  {
    "id": "38",
    "front": "Chancengleichheit fördern",
    "front_desc": "Bildungspolitik sollte Chancengleichheit fördern.",
    "back": "促进机会平等",
    "back_desc": "教育政策应促进机会平等。",
    "topics": "教育"
  },
  {
    "id": "39",
    "front": "Bildungsungleichheit abbauen",
    "front_desc": "Investitionen bauen Ungleichheit ab.",
    "back": "缩小教育不平等",
    "back_desc": "投资能减少教育不平等。",
    "topics": "教育"
  },
  {
    "id": "40",
    "front": "frühkindliche Bildung",
    "front_desc": "Frühkindliche Bildung ist entscheidend.",
    "back": "早期教育",
    "back_desc": "早期教育至关重要。",
    "topics": "教育"
  },
  {
    "id": "41",
    "front": "lebenslanges Lernen",
    "front_desc": "In der modernen Welt ist lebenslanges Lernen wichtig.",
    "back": "终身学习",
    "back_desc": "在现代世界终身学习很重要。",
    "topics": "教育"
  },
  {
    "id": "42",
    "front": "digitale Kompetenzen",
    "front_desc": "Schüler brauchen starke digitale Kompetenzen.",
    "back": "数字能力",
    "back_desc": "学生需要强数字能力。",
    "topics": "教育"
  },
  {
    "id": "43",
    "front": "digitale Bildung fördern",
    "front_desc": "Schulen sollten digitale Bildung stärken.",
    "back": "促进数字教育",
    "back_desc": "学校应加强数字教育。",
    "topics": "教育"
  },
  {
    "id": "44",
    "front": "neue Lernformen",
    "front_desc": "Online-Unterricht gilt als neue Lernform.",
    "back": "新型学习方式",
    "back_desc": "在线教学是一种新学习方式。",
    "topics": "教育"
  },
  {
    "id": "45",
    "front": "Lernmotivation steigern",
    "front_desc": "Lob kann die Lernmotivation steigern.",
    "back": "提高学习动力",
    "back_desc": "表扬能提高学习动力。",
    "topics": "教育"
  },
  {
    "id": "46",
    "front": "Lernziele setzen",
    "front_desc": "Schüler sollten klare Lernziele setzen.",
    "back": "设定学习目标",
    "back_desc": "学生应设定清晰目标。",
    "topics": "教育"
  },
  {
    "id": "47",
    "front": "Unterrichtsstörungen vermeiden",
    "front_desc": "Gute Regeln vermeiden Störungen.",
    "back": "避免课堂干扰",
    "back_desc": "好规则能避免课堂干扰。",
    "topics": "教育"
  },
  {
    "id": "48",
    "front": "Lernfortschritte dokumentieren",
    "front_desc": "Lehrer dokumentieren Lernfortschritte digital.",
    "back": "记录学习进展",
    "back_desc": "老师数字化记录进展。",
    "topics": "教育"
  },
  {
    "id": "49",
    "front": "schulische Anforderungen erfüllen",
    "front_desc": "Viele Schüler können die Anforderungen kaum erfüllen.",
    "back": "满足学校要求",
    "back_desc": "许多学生难以达标。",
    "topics": "教育"
  },
  {
    "id": "50",
    "front": "Bildungsgerechtigkeit erreichen",
    "front_desc": "Das Ziel ist es, Bildungsgerechtigkeit zu erreichen.",
    "back": "实现教育公平",
    "back_desc": "目标是实现教育公平。",
    "topics": "教育"
  },
  {
    "id": "51",
    "front": "ein ausgewogenes Verhältnis zwischen Theorie und Praxis",
    "front_desc": "Gute Ausbildung hat ein ausgewogenes Verhältnis.",
    "back": "平衡理论与实践",
    "back_desc": "好教育会兼顾理论与实践。",
    "topics": "教育"
  },
  {
    "id": "52",
    "front": "Lernumgebung verbessern",
    "front_desc": "Moderne Möbel verbessern die Lernumgebung.",
    "back": "改善学习环境",
    "back_desc": "现代家具改善学习环境。",
    "topics": "教育"
  },
  {
    "id": "53",
    "front": "Schüler auf das Berufsleben vorbereiten",
    "front_desc": "Schulen sollen gut vorbereiten.",
    "back": "为就业做准备",
    "back_desc": "学校应该为学生做好就业准备。",
    "topics": "教育"
  },
  {
    "id": "54",
    "front": "akademische Laufbahn verfolgen",
    "front_desc": "Einige wollen eine akademische Laufbahn einschlagen.",
    "back": "追求学术道路",
    "back_desc": "一些人想走学术路线。",
    "topics": "教育"
  },
  {
    "id": "55",
    "front": "Zugang zu Hochschulen erleichtern",
    "front_desc": "Reformen erleichtern den Hochschulzugang.",
    "back": "降低大学门槛",
    "back_desc": "改革降低了大学入学门槛。",
    "topics": "教育"
  },
  {
    "id": "56",
    "front": "technologische Entwicklungen",
    "front_desc": "Technologische Entwicklungen verändern unseren Alltag.",
    "back": "技术发展",
    "back_desc": "技术发展正在改变我们的日常生活。",
    "topics": "科技"
  },
  {
    "id": "57",
    "front": "digitale Transformation",
    "front_desc": "Viele Unternehmen stehen vor einer digitalen Transformation.",
    "back": "数字化转型",
    "back_desc": "许多企业面临数字化转型。",
    "topics": "科技"
  },
  {
    "id": "58",
    "front": "die Digitalisierung vorantreiben",
    "front_desc": "Staaten versuchen, die Digitalisierung voranzutreiben.",
    "back": "推动数字化",
    "back_desc": "国家正在努力推动数字化。",
    "topics": "科技"
  },
  {
    "id": "59",
    "front": "Zugang zu Technologie haben",
    "front_desc": "Nicht alle Menschen haben Zugang zu moderner Technologie.",
    "back": "获得技术机会",
    "back_desc": "不是所有人都能接触现代科技。",
    "topics": "科技"
  },
  {
    "id": "60",
    "front": "technische Fähigkeiten erwerben",
    "front_desc": "Jugendliche müssen technische Fähigkeiten erwerben.",
    "back": "掌握技术技能",
    "back_desc": "青少年必须掌握技术技能。",
    "topics": "科技"
  },
  {
    "id": "61",
    "front": "neue Technologien nutzen",
    "front_desc": "Firmen nutzen neue Technologien, um effizienter zu arbeiten.",
    "back": "使用新技术",
    "back_desc": "企业利用新技术提高效率。",
    "topics": "科技"
  },
  {
    "id": "62",
    "front": "den Alltag erleichtern",
    "front_desc": "Digitale Tools erleichtern unseren Alltag.",
    "back": "让生活更便利",
    "back_desc": "数字工具让生活更便利。",
    "topics": "科技"
  },
  {
    "id": "63",
    "front": "Innovationen fördern",
    "front_desc": "Regierungen fördern Innovationen durch Investitionen.",
    "back": "促进创新",
    "back_desc": "政府通过投资促进创新。",
    "topics": "科技"
  },
  {
    "id": "64",
    "front": "ein innovatives Umfeld schaffen",
    "front_desc": "Unternehmen schaffen ein innovatives Umfeld für Mitarbeiter.",
    "back": "创新环境",
    "back_desc": "企业为员工创造创新环境。",
    "topics": "科技"
  },
  {
    "id": "65",
    "front": "Daten analysieren",
    "front_desc": "Moderne Systeme analysieren riesige Datenmengen.",
    "back": "数据分析",
    "back_desc": "现代系统能分析海量数据。",
    "topics": "科技"
  },
  {
    "id": "66",
    "front": "Daten verarbeiten",
    "front_desc": "Computer können Daten schneller verarbeiten als Menschen.",
    "back": "处理数据",
    "back_desc": "电脑处理数据比人更快。",
    "topics": "科技"
  },
  {
    "id": "67",
    "front": "Zugang zu Informationen",
    "front_desc": "Das Internet bietet schnellen Zugang zu Informationen.",
    "back": "获取信息",
    "back_desc": "互联网让我们快速获取信息。",
    "topics": "科技"
  },
  {
    "id": "68",
    "front": "Informationen verbreiten",
    "front_desc": "Soziale Medien verbreiten Informationen in Sekunden.",
    "back": "传播信息",
    "back_desc": "社交媒体几秒钟内就能传播信息。",
    "topics": "科技"
  },
  {
    "id": "69",
    "front": "künstliche Intelligenz einsetzen",
    "front_desc": "Viele Apps setzen künstliche Intelligenz ein.",
    "back": "使用人工智能",
    "back_desc": "很多应用程序都使用人工智能。",
    "topics": "科技"
  },
  {
    "id": "70",
    "front": "von KI profitieren",
    "front_desc": "Unternehmen profitieren stark von KI-Systemen.",
    "back": "受益于AI",
    "back_desc": "企业深度受益于人工智能系统。",
    "topics": "科技"
  },
  {
    "id": "71",
    "front": "mit KI umgehen",
    "front_desc": "Schüler sollten lernen, richtig mit KI umzugehen.",
    "back": "正确使用AI",
    "back_desc": "学生应该学会正确使用AI。",
    "topics": "科技"
  },
  {
    "id": "72",
    "front": "KI-Systeme trainieren",
    "front_desc": "Forscher trainieren KI-Systeme mit großen Datensätzen.",
    "back": "训练AI系统",
    "back_desc": "研究人员使用大量数据训练AI。",
    "topics": "科技"
  },
  {
    "id": "73",
    "front": "digitale Kompetenzen",
    "front_desc": "Digitale Kompetenzen sind heute unverzichtbar.",
    "back": "数字技能",
    "back_desc": "数字技能如今不可或缺。",
    "topics": "科技"
  },
  {
    "id": "74",
    "front": "digitale Bildung fördern",
    "front_desc": "Schulen müssen digitale Bildung stärker fördern.",
    "back": "推动数字教育",
    "back_desc": "学校必须更强力发展数字教育。",
    "topics": "科技"
  },
  {
    "id": "75",
    "front": "technologische Abhängigkeit",
    "front_desc": "Unsere Gesellschaft wird technologisch immer abhängiger.",
    "back": "技术依赖",
    "back_desc": "我们社会对技术越来越依赖。",
    "topics": "科技"
  },
  {
    "id": "76",
    "front": "Risiken der Technologie",
    "front_desc": "Wir dürfen die Risiken neuer Technologien nicht ignorieren.",
    "back": "科技风险",
    "back_desc": "我们不能忽视新技术的风险。",
    "topics": "科技"
  },
  {
    "id": "77",
    "front": "Datenschutz gewährleisten",
    "front_desc": "Firmen müssen den Datenschutz gewährleisten.",
    "back": "保障数据保护",
    "back_desc": "企业必须确保数据安全。",
    "topics": "科技"
  },
  {
    "id": "78",
    "front": "persönliche Daten schützen",
    "front_desc": "Es ist wichtig, persönliche Daten zu schützen.",
    "back": "保护个人数据",
    "back_desc": "保护个人数据非常重要。",
    "topics": "科技"
  },
  {
    "id": "79",
    "front": "Privatsphäre verletzen",
    "front_desc": "Einige Apps verletzen die Privatsphäre der Nutzer.",
    "back": "侵犯隐私",
    "back_desc": "一些应用会侵犯用户隐私。",
    "topics": "科技"
  },
  {
    "id": "80",
    "front": "Online-Sicherheit verbessern",
    "front_desc": "Nutzer sollten ihre Online-Sicherheit verbessern.",
    "back": "提高网络安全",
    "back_desc": "用户应提高网络安全。",
    "topics": "科技"
  },
  {
    "id": "81",
    "front": "digitale Spuren hinterlassen",
    "front_desc": "Jeder hinterlässt digitale Spuren im Internet.",
    "back": "留下数字痕迹",
    "back_desc": "每个人在网上都会留下数字痕迹。",
    "topics": "科技"
  },
  {
    "id": "82",
    "front": "in Echtzeit kommunizieren",
    "front_desc": "Moderne Geräte ermöglichen Kommunikation in Echtzeit.",
    "back": "实时沟通",
    "back_desc": "现代设备让实时沟通成为可能。",
    "topics": "科技"
  },
  {
    "id": "83",
    "front": "neue Kommunikationsformen",
    "front_desc": "Junge Menschen bevorzugen neue Kommunikationsformen.",
    "back": "新型沟通方式",
    "back_desc": "年轻人更倾向使用新型沟通。",
    "topics": "科技"
  },
  {
    "id": "84",
    "front": "flexibles Arbeiten ermöglichen",
    "front_desc": "Technologie ermöglicht flexibles Arbeiten.",
    "back": "实现灵活办公",
    "back_desc": "科技让灵活办公成为可能。",
    "topics": "科技"
  },
  {
    "id": "85",
    "front": "von zu Hause arbeiten",
    "front_desc": "Viele Menschen arbeiten heute von zu Hause aus.",
    "back": "在家办公",
    "back_desc": "许多人现在在家办公。",
    "topics": "科技"
  },
  {
    "id": "86",
    "front": "digitale Plattformen nutzen",
    "front_desc": "Unternehmen nutzen digitale Plattformen für Marketing.",
    "back": "使用数字平台",
    "back_desc": "企业使用数字平台进行营销。",
    "topics": "科技"
  },
  {
    "id": "87",
    "front": "online einkaufen",
    "front_desc": "Immer mehr Menschen kaufen online ein.",
    "back": "网上购物",
    "back_desc": "越来越多人进行网上购物。",
    "topics": "科技"
  },
  {
    "id": "88",
    "front": "neue Geschäftsmodelle",
    "front_desc": "Technologie schafft neue Geschäftsmodelle.",
    "back": "新商业模式",
    "back_desc": "技术创造了新的商业模式。",
    "topics": "科技"
  },
  {
    "id": "89",
    "front": "Automatisierung einsetzen",
    "front_desc": "Fabriken setzen Automatisierung ein, um Kosten zu senken.",
    "back": "使用自动化",
    "back_desc": "工厂使用自动化来降低成本。",
    "topics": "科技"
  },
  {
    "id": "90",
    "front": "Arbeitsplätze gefährden",
    "front_desc": "Automatisierung kann Arbeitsplätze gefährden.",
    "back": "威胁就业",
    "back_desc": "自动化可能威胁就业。",
    "topics": "科技"
  },
  {
    "id": "91",
    "front": "den Arbeitsmarkt verändern",
    "front_desc": "Digitalisierung verändert den Arbeitsmarkt grundlegend.",
    "back": "改变劳动力市场",
    "back_desc": "数字化从根本上改变劳动力市场。",
    "topics": "科技"
  },
  {
    "id": "92",
    "front": "menschliche Arbeit ersetzen",
    "front_desc": "Roboter ersetzen in manchen Bereichen menschliche Arbeit.",
    "back": "替代人工",
    "back_desc": "机器人在某些领域替代了人力。",
    "topics": "科技"
  },
  {
    "id": "93",
    "front": "Effizienz steigern",
    "front_desc": "Technologie steigert die Effizienz vieler Prozesse.",
    "back": "提高效率",
    "back_desc": "科技提高许多流程的效率。",
    "topics": "科技"
  },
  {
    "id": "94",
    "front": "Fehler reduzieren",
    "front_desc": "Automatisierte Systeme reduzieren Fehler deutlich.",
    "back": "减少错误",
    "back_desc": "自动化系统明显减少错误。",
    "topics": "科技"
  },
  {
    "id": "95",
    "front": "Zeit sparen",
    "front_desc": "Digitale Tools sparen viel Zeit.",
    "back": "节省时间",
    "back_desc": "数字工具节省大量时间。",
    "topics": "科技"
  },
  {
    "id": "96",
    "front": "Kosten senken",
    "front_desc": "Unternehmen nutzen Technik, um Kosten zu senken.",
    "back": "降低成本",
    "back_desc": "企业用技术来降低成本。",
    "topics": "科技"
  },
  {
    "id": "97",
    "front": "Innovationen umsetzen",
    "front_desc": "Start-ups setzen mutige Innovationen um.",
    "back": "落地创新",
    "back_desc": "初创企业大胆落地创新。",
    "topics": "科技"
  },
  {
    "id": "98",
    "front": "Forschung betreiben",
    "front_desc": "Universitäten betreiben Forschung auf hohem Niveau.",
    "back": "开展科研",
    "back_desc": "大学进行高水平研究。",
    "topics": "科技"
  },
  {
    "id": "99",
    "front": "neue Lösungen entwickeln",
    "front_desc": "Ingenieure entwickeln ständig neue Lösungen.",
    "back": "开发新方案",
    "back_desc": "工程师不断开发新方案。",
    "topics": "科技"
  },
  {
    "id": "100",
    "front": "technische Probleme lösen",
    "front_desc": "Ein Team hilft, technische Probleme zu lösen.",
    "back": "解决技术问题",
    "back_desc": "团队帮助解决技术问题。",
    "topics": "科技"
  },
  {
    "id": "101",
    "front": "den technischen Fortschritt nutzen",
    "front_desc": "Menschen nutzen technischen Fortschritt im Alltag.",
    "back": "利用技术进步",
    "back_desc": "人们在日常生活中利用技术进步。",
    "topics": "科技"
  },
  {
    "id": "102",
    "front": "die Zukunft gestalten",
    "front_desc": "Technologie hilft uns, die Zukunft neu zu gestalten.",
    "back": "塑造未来",
    "back_desc": "科技帮助我们塑造未来。",
    "topics": "科技"
  },
  {
    "id": "103",
    "front": "smarte Geräte",
    "front_desc": "Smarte Geräte sind heute überall zu finden.",
    "back": "智能设备",
    "back_desc": "智能设备如今随处可见。",
    "topics": "科技"
  },
  {
    "id": "104",
    "front": "vernetzte Welt",
    "front_desc": "Wir leben in einer stark vernetzten Welt.",
    "back": "互联世界",
    "back_desc": "我们生活在高度互联的世界。",
    "topics": "科技"
  },
  {
    "id": "105",
    "front": "globale Zusammenarbeit stärken",
    "front_desc": "Technologie stärkt die globale Zusammenarbeit.",
    "back": "促进全球合作",
    "back_desc": "科技促进全球合作。",
    "topics": "科技"
  },
  {
    "id": "106",
    "front": "Zugang zu Wissen erleichtern",
    "front_desc": "Das Internet erleichtert Zugang zu weltweitem Wissen.",
    "back": "简化获取知识",
    "back_desc": "互联网大大简化了获取知识的方式。",
    "topics": "科技"
  },
  {
    "id": "107",
    "front": "digitale Ungleichheit",
    "front_desc": "Digitale Ungleichheit bleibt ein großes Problem.",
    "back": "数字鸿沟",
    "back_desc": "数字鸿沟仍是大问题。",
    "topics": "科技"
  },
  {
    "id": "108",
    "front": "technologische Barrieren abbauen",
    "front_desc": "Bildung hilft, technologische Barrieren abzubauen.",
    "back": "消除技术壁垒",
    "back_desc": "教育有助于消除科技壁垒。",
    "topics": "科技"
  },
  {
    "id": "109",
    "front": "ethische Fragen klären",
    "front_desc": "Neue Technologien werfen ethische Fragen auf.",
    "back": "澄清伦理问题",
    "back_desc": "新技术带来许多伦理问题。",
    "topics": "科技"
  },
  {
    "id": "110",
    "front": "Verantwortung übernehmen",
    "front_desc": "Firmen müssen für ihre Technologien Verantwortung übernehmen.",
    "back": "承担责任",
    "back_desc": "企业必须为其技术承担责任。",
    "topics": "社会"
  },
  {
    "id": "111",
    "front": "soziale Ungleichheit",
    "front_desc": "Soziale Ungleichheit bleibt ein großes Problem.",
    "back": "社会不平等",
    "back_desc": "社会不平等仍然是一个大问题。",
    "topics": "社会"
  },
  {
    "id": "112",
    "front": "soziale Gerechtigkeit fördern",
    "front_desc": "Der Staat sollte soziale Gerechtigkeit fördern.",
    "back": "促进社会公平",
    "back_desc": "国家应促进社会公平。",
    "topics": "社会"
  },
  {
    "id": "113",
    "front": "Armut bekämpfen",
    "front_desc": "Regierungen müssen Armut bekämpfen.",
    "back": "消除贫困",
    "back_desc": "政府必须消除贫困。",
    "topics": "社会"
  },
  {
    "id": "114",
    "front": "Chancengleichheit gewährleisten",
    "front_desc": "Bildung kann Chancengleichheit gewährleisten.",
    "back": "确保机会平等",
    "back_desc": "教育可以确保机会平等。",
    "topics": "社会"
  },
  {
    "id": "115",
    "front": "gesellschaftliche Verantwortung übernehmen",
    "front_desc": "Unternehmen sollten gesellschaftliche Verantwortung übernehmen.",
    "back": "承担社会责任",
    "back_desc": "企业应承担社会责任。",
    "topics": "社会"
  },
  {
    "id": "116",
    "front": "die Integration fördern",
    "front_desc": "Programme sollen die Integration von Migranten fördern.",
    "back": "促进社会融合",
    "back_desc": "项目应促进移民融入社会。",
    "topics": "社会"
  },
  {
    "id": "117",
    "front": "soziale Probleme lösen",
    "front_desc": "Politiker müssen soziale Probleme lösen.",
    "back": "解决社会问题",
    "back_desc": "政治家必须解决社会问题。",
    "topics": "社会"
  },
  {
    "id": "118",
    "front": "auf gesellschaftliche Veränderungen reagieren",
    "front_desc": "Schulen müssen auf gesellschaftliche Veränderungen reagieren.",
    "back": "对社会变化作出反应",
    "back_desc": "学校必须对社会变化作出反应。",
    "topics": "社会"
  },
  {
    "id": "119",
    "front": "soziale Kontakte pflegen",
    "front_desc": "Es ist wichtig, soziale Kontakte zu pflegen.",
    "back": "维护社交关系",
    "back_desc": "维护社交关系很重要。",
    "topics": "社会"
  },
  {
    "id": "120",
    "front": "gesellschaftlichen Wandel begleiten",
    "front_desc": "Bildung begleitet den gesellschaftlichen Wandel.",
    "back": "伴随社会变革",
    "back_desc": "教育伴随社会变革。",
    "topics": "社会"
  },
  {
    "id": "121",
    "front": "demografische Veränderungen",
    "front_desc": "Demografische Veränderungen beeinflussen die Gesellschaft.",
    "back": "人口变化",
    "back_desc": "人口变化影响社会。",
    "topics": "社会"
  },
  {
    "id": "122",
    "front": "soziale Sicherheit gewährleisten",
    "front_desc": "Der Staat sollte soziale Sicherheit gewährleisten.",
    "back": "确保社会保障",
    "back_desc": "国家应确保社会保障。",
    "topics": "社会"
  },
  {
    "id": "123",
    "front": "benachteiligte Gruppen unterstützen",
    "front_desc": "NGOs unterstützen benachteiligte Gruppen.",
    "back": "支持弱势群体",
    "back_desc": "NGO 支持弱势群体。",
    "topics": "社会"
  },
  {
    "id": "124",
    "front": "soziale Verantwortung zeigen",
    "front_desc": "Bürger sollten soziale Verantwortung zeigen.",
    "back": "展现社会责任",
    "back_desc": "公民应展现社会责任。",
    "topics": "社会"
  },
  {
    "id": "125",
    "front": "gesellschaftliche Normen hinterfragen",
    "front_desc": "Junge Menschen hinterfragen gesellschaftliche Normen.",
    "back": "质疑社会规范",
    "back_desc": "年轻人质疑社会规范。",
    "topics": "社会"
  },
  {
    "id": "126",
    "front": "gesellschaftliche Teilhabe",
    "front_desc": "Migration beeinflusst die gesellschaftliche Teilhabe.",
    "back": "社会参与",
    "back_desc": "移民影响社会参与。",
    "topics": "社会"
  },
  {
    "id": "127",
    "front": "soziale Integration",
    "front_desc": "Soziale Integration ist ein wichtiger Aspekt der Bildung.",
    "back": "社会融合",
    "back_desc": "社会融合是教育的重要方面。",
    "topics": "社会"
  },
  {
    "id": "128",
    "front": "die Gemeinschaft stärken",
    "front_desc": "Projekte sollen die Gemeinschaft stärken.",
    "back": "加强社区",
    "back_desc": "项目应加强社区联系。",
    "topics": "社会"
  },
  {
    "id": "129",
    "front": "soziale Netzwerke nutzen",
    "front_desc": "Junge Menschen nutzen soziale Netzwerke aktiv.",
    "back": "使用社交网络",
    "back_desc": "年轻人积极使用社交网络。",
    "topics": "社会"
  },
  {
    "id": "130",
    "front": "gesellschaftliche Verantwortung tragen",
    "front_desc": "Firmen tragen gesellschaftliche Verantwortung.",
    "back": "承担社会责任",
    "back_desc": "企业承担社会责任。",
    "topics": "社会"
  },
  {
    "id": "131",
    "front": "den gesellschaftlichen Zusammenhalt fördern",
    "front_desc": "Ehrenamtliches Engagement fördert den gesellschaftlichen Zusammenhalt.",
    "back": "促进社会凝聚力",
    "back_desc": "志愿服务促进社会凝聚力。",
    "topics": "社会"
  },
  {
    "id": "132",
    "front": "Migration bewältigen",
    "front_desc": "Staaten müssen Migration bewältigen.",
    "back": "应对移民问题",
    "back_desc": "国家必须应对移民问题。",
    "topics": "社会"
  },
  {
    "id": "133",
    "front": "Gleichberechtigung erreichen",
    "front_desc": "Frauen kämpfen, um Gleichberechtigung zu erreichen.",
    "back": "实现平等",
    "back_desc": "女性为实现平等而努力。",
    "topics": "社会"
  },
  {
    "id": "134",
    "front": "soziale Missstände aufdecken",
    "front_desc": "Medien decken soziale Missstände auf.",
    "back": "揭露社会问题",
    "back_desc": "媒体揭露社会问题。",
    "topics": "社会"
  },
  {
    "id": "135",
    "front": "soziale Unterstützung bieten",
    "front_desc": "Sozialdienste bieten soziale Unterstützung.",
    "back": "提供社会援助",
    "back_desc": "社会服务提供社会援助。",
    "topics": "社会"
  },
  {
    "id": "136",
    "front": "den sozialen Zusammenhalt stärken",
    "front_desc": "Gemeinschaftsprojekte stärken den sozialen Zusammenhalt.",
    "back": "增强社会凝聚力",
    "back_desc": "社区项目增强社会凝聚力。",
    "topics": "社会"
  },
  {
    "id": "137",
    "front": "soziale Gerechtigkeit schaffen",
    "front_desc": "Bildung kann soziale Gerechtigkeit schaffen.",
    "back": "创造社会公平",
    "back_desc": "教育可以创造社会公平。",
    "topics": "社会"
  },
  {
    "id": "138",
    "front": "Armut reduzieren",
    "front_desc": "Programme sollen Armut reduzieren.",
    "back": "减少贫困",
    "back_desc": "项目应减少贫困。",
    "topics": "社会"
  },
  {
    "id": "139",
    "front": "soziale Probleme thematisieren",
    "front_desc": "In den Medien werden soziale Probleme thematisiert.",
    "back": "讨论社会问题",
    "back_desc": "媒体讨论社会问题。",
    "topics": "社会"
  },
  {
    "id": "140",
    "front": "gesellschaftliche Verantwortung übernehmen",
    "front_desc": "Firmen übernehmen gesellschaftliche Verantwortung.",
    "back": "承担社会责任",
    "back_desc": "企业承担社会责任。",
    "topics": "社会"
  },
  {
    "id": "141",
    "front": "soziale Ungleichheiten abbauen",
    "front_desc": "Bildung hilft, soziale Ungleichheiten abzubauen.",
    "back": "缩小社会差距",
    "back_desc": "教育有助于缩小社会差距。",
    "topics": "社会"
  },
  {
    "id": "142",
    "front": "Gemeinschaftsprojekte initiieren",
    "front_desc": "Schulen initiieren Gemeinschaftsprojekte.",
    "back": "发起社区项目",
    "back_desc": "学校发起社区项目。",
    "topics": "社会"
  },
  {
    "id": "143",
    "front": "gesellschaftliche Herausforderungen meistern",
    "front_desc": "Politiker müssen gesellschaftliche Herausforderungen meistern.",
    "back": "克服社会挑战",
    "back_desc": "政治家必须克服社会挑战。",
    "topics": "社会"
  },
  {
    "id": "144",
    "front": "soziale Probleme erkennen",
    "front_desc": "Experten erkennen soziale Probleme frühzeitig.",
    "back": "发现社会问题",
    "back_desc": "专家及早发现社会问题。",
    "topics": "社会"
  },
  {
    "id": "145",
    "front": "gesellschaftliche Verantwortung übernehmen",
    "front_desc": "Firmen übernehmen gesellschaftliche Verantwortung.",
    "back": "承担社会责任",
    "back_desc": "企业承担社会责任。",
    "topics": "社会"
  },
  {
    "id": "146",
    "front": "soziale Disparitäten verringern",
    "front_desc": "Staatliche Maßnahmen verringern soziale Disparitäten.",
    "back": "缩小社会差距",
    "back_desc": "政策减少社会差距。",
    "topics": "社会"
  },
  {
    "id": "147",
    "front": "gesellschaftliche Teilhabe ermöglichen",
    "front_desc": "Inklusion ermöglicht gesellschaftliche Teilhabe.",
    "back": "实现社会参与",
    "back_desc": "包容让社会参与成为可能。",
    "topics": "社会"
  },
  {
    "id": "148",
    "front": "soziale Unterstützung leisten",
    "front_desc": "Freiwillige leisten soziale Unterstützung.",
    "back": "提供社会援助",
    "back_desc": "志愿者提供社会援助。",
    "topics": "社会"
  },
  {
    "id": "149",
    "front": "gesellschaftlichen Wandel beobachten",
    "front_desc": "Wissenschaft beobachtet den gesellschaftlichen Wandel.",
    "back": "观察社会变革",
    "back_desc": "科学家观察社会变革。",
    "topics": "社会"
  },
  {
    "id": "150",
    "front": "soziale Verantwortung fördern",
    "front_desc": "Schulen fördern soziale Verantwortung.",
    "back": "培养社会责任",
    "back_desc": "学校培养社会责任感。",
    "topics": "社会"
  },
  {
    "id": "151",
    "front": "Integration erleichtern",
    "front_desc": "Sprachkurse erleichtern die Integration.",
    "back": "促进融入",
    "back_desc": "语言课程促进融入社会。",
    "topics": "社会"
  },
  {
    "id": "152",
    "front": "gesellschaftliche Probleme diskutieren",
    "front_desc": "Experten diskutieren gesellschaftliche Probleme.",
    "back": "讨论社会问题",
    "back_desc": "专家讨论社会问题。",
    "topics": "社会"
  },
  {
    "id": "153",
    "front": "soziale Bedürfnisse berücksichtigen",
    "front_desc": "Politik muss soziale Bedürfnisse berücksichtigen.",
    "back": "考虑社会需求",
    "back_desc": "政策必须考虑社会需求。",
    "topics": "社会"
  },
  {
    "id": "154",
    "front": "gesellschaftliche Strukturen analysieren",
    "front_desc": "Soziologen analysieren gesellschaftliche Strukturen.",
    "back": "分析社会结构",
    "back_desc": "社会学家分析社会结构。",
    "topics": "社会"
  },
  {
    "id": "155",
    "front": "soziale Netzwerke stärken",
    "front_desc": "Vereine stärken soziale Netzwerke.",
    "back": "增强社交网络",
    "back_desc": "协会增强社交网络。",
    "topics": "社会"
  },
  {
    "id": "156",
    "front": "soziale Verantwortung übernehmen",
    "front_desc": "Unternehmen übernehmen soziale Verantwortung.",
    "back": "承担社会责任",
    "back_desc": "企业承担社会责任。",
    "topics": "社会"
  },
  {
    "id": "157",
    "front": "gesellschaftliche Konflikte lösen",
    "front_desc": "Mediatoren helfen, gesellschaftliche Konflikte zu lösen.",
    "back": "解决社会冲突",
    "back_desc": "调解员帮助解决社会冲突。",
    "topics": "社会"
  },
  {
    "id": "158",
    "front": "soziale Werte vermitteln",
    "front_desc": "Schulen vermitteln soziale Werte.",
    "back": "传递社会价值",
    "back_desc": "学校传递社会价值观。",
    "topics": "社会"
  },
  {
    "id": "159",
    "front": "gesellschaftliche Entwicklungen beobachten",
    "front_desc": "Forschung beobachtet gesellschaftliche Entwicklungen.",
    "back": "观察社会发展",
    "back_desc": "研究观察社会发展。",
    "topics": "社会"
  },
  {
    "id": "160",
    "front": "soziale Integration fördern",
    "front_desc": "Programme fördern soziale Integration.",
    "back": "促进社会融合",
    "back_desc": "项目促进社会融合。",
    "topics": "社会"
  },
  {
    "id": "161",
    "front": "gesellschaftlichen Zusammenhalt stärken",
    "front_desc": "Ehrenamtliches Engagement stärkt den Zusammenhalt.",
    "back": "增强社会凝聚力",
    "back_desc": "志愿服务增强社会凝聚力。",
    "topics": "社会"
  },
  {
    "id": "162",
    "front": "über etwas nachdenken",
    "front_desc": "Viele Menschen denken über den Sinn des Lebens nach.",
    "back": "思考某事",
    "back_desc": "许多人思考人生的意义。",
    "topics": "哲学"
  },
  {
    "id": "163",
    "front": "kritisch hinterfragen",
    "front_desc": "Philosophen hinterfragen kritisch bestehende Normen.",
    "back": "批判性质疑",
    "back_desc": "哲学家批判性地质疑既有规范。",
    "topics": "哲学"
  },
  {
    "id": "164",
    "front": "ethische Fragen stellen",
    "front_desc": "Moderne Technik wirft viele ethische Fragen auf.",
    "back": "提出伦理问题",
    "back_desc": "现代技术引发许多伦理问题。",
    "topics": "哲学"
  },
  {
    "id": "165",
    "front": "moralische Verantwortung tragen",
    "front_desc": "Jeder Mensch trägt moralische Verantwortung für sein Handeln.",
    "back": "承担道德责任",
    "back_desc": "每个人都要对自己的行为承担道德责任。",
    "topics": "哲学"
  },
  {
    "id": "166",
    "front": "über Werte diskutieren",
    "front_desc": "In der Schule diskutieren Schüler über Werte.",
    "back": "讨论价值观",
    "back_desc": "学生在学校讨论价值观。",
    "topics": "哲学"
  },
  {
    "id": "167",
    "front": "den Sinn des Lebens suchen",
    "front_desc": "Viele Philosophen suchen den Sinn des Lebens.",
    "back": "寻求人生意义",
    "back_desc": "许多哲学家探求人生意义。",
    "topics": "哲学"
  },
  {
    "id": "168",
    "front": "unterschiedliche Perspektiven einnehmen",
    "front_desc": "In der Debatte nahm jeder unterschiedliche Perspektiven ein.",
    "back": "采取不同视角",
    "back_desc": "在辩论中，每个人采取了不同视角。",
    "topics": "哲学"
  },
  {
    "id": "169",
    "front": "philosophische Konzepte erklären",
    "front_desc": "Lehrer erklären philosophische Konzepte verständlich.",
    "back": "解释哲学概念",
    "back_desc": "老师清楚解释哲学概念。",
    "topics": "哲学"
  },
  {
    "id": "170",
    "front": "die Realität hinterfragen",
    "front_desc": "Jugendliche hinterfragen zunehmend die Realität ihrer Welt.",
    "back": "质疑现实",
    "back_desc": "青少年越来越质疑世界的现实。",
    "topics": "哲学"
  },
  {
    "id": "171",
    "front": "über Ethik nachdenken",
    "front_desc": "Menschen sollten über Ethik nachdenken.",
    "back": "思考伦理",
    "back_desc": "人们应思考伦理问题。",
    "topics": "哲学"
  },
  {
    "id": "172",
    "front": "abstrakte Begriffe verstehen",
    "front_desc": "Studenten lernen, abstrakte Begriffe zu verstehen.",
    "back": "理解抽象概念",
    "back_desc": "学生学习理解抽象概念。",
    "topics": "哲学"
  },
  {
    "id": "173",
    "front": "philosophische Theorien anwenden",
    "front_desc": "Im Unterricht wenden wir philosophische Theorien an.",
    "back": "应用哲学理论",
    "back_desc": "我们在课堂上应用哲学理论。",
    "topics": "哲学"
  },
  {
    "id": "174",
    "front": "tiefgründige Fragen stellen",
    "front_desc": "Kinder stellen oft tiefgründige Fragen über das Leben.",
    "back": "提出深刻问题",
    "back_desc": "孩子常问关于生活的深刻问题。",
    "topics": "哲学"
  },
  {
    "id": "175",
    "front": "den menschlichen Geist erforschen",
    "front_desc": "Philosophen erforschen den menschlichen Geist.",
    "back": "探索人类心灵",
    "back_desc": "哲学家探索人类心灵。",
    "topics": "哲学"
  },
  {
    "id": "176",
    "front": "über Moral diskutieren",
    "front_desc": "In der Ethik diskutieren wir über Moral.",
    "back": "讨论道德",
    "back_desc": "在伦理课上，我们讨论道德问题。",
    "topics": "哲学"
  },
  {
    "id": "177",
    "front": "Lebensfragen klären",
    "front_desc": "Philosophie hilft, wichtige Lebensfragen zu klären.",
    "back": "澄清人生问题",
    "back_desc": "哲学帮助澄清重要的人生问题。",
    "topics": "哲学"
  },
  {
    "id": "178",
    "front": "kritisches Denken fördern",
    "front_desc": "Schulen sollten kritisches Denken fördern.",
    "back": "培养批判性思维",
    "back_desc": "学校应培养批判性思维。",
    "topics": "哲学"
  },
  {
    "id": "179",
    "front": "existenzielle Probleme",
    "front_desc": "Viele diskutieren existenzielle Probleme des Lebens.",
    "back": "生存问题",
    "back_desc": "许多人讨论生活中的生存问题。",
    "topics": "哲学"
  },
  {
    "id": "180",
    "front": "Weltanschauung entwickeln",
    "front_desc": "Jeder entwickelt im Laufe des Lebens eine eigene Weltanschauung.",
    "back": "形成世界观",
    "back_desc": "每个人在生活中形成自己的世界观。",
    "topics": "哲学"
  },
  {
    "id": "181",
    "front": "über Wahrheit reflektieren",
    "front_desc": "Philosophen reflektieren über Wahrheit und Wissen.",
    "back": "反思真理",
    "back_desc": "哲学家反思真理与知识。",
    "topics": "哲学"
  },
  {
    "id": "182",
    "front": "den Menschen verstehen",
    "front_desc": "Psychologie und Philosophie versuchen, den Menschen zu verstehen.",
    "back": "理解人类",
    "back_desc": "心理学和哲学尝试理解人类。",
    "topics": "哲学"
  },
  {
    "id": "183",
    "front": "theoretische Konzepte prüfen",
    "front_desc": "Studierende prüfen theoretische Konzepte kritisch.",
    "back": "检验理论概念",
    "back_desc": "学生批判性地检验理论概念。",
    "topics": "哲学"
  },
  {
    "id": "184",
    "front": "das Bewusstsein analysieren",
    "front_desc": "Philosophen analysieren das menschliche Bewusstsein.",
    "back": "分析意识",
    "back_desc": "哲学家分析人类意识。",
    "topics": "哲学"
  },
  {
    "id": "185",
    "front": "Sinnfragen beantworten",
    "front_desc": "Religion und Philosophie versuchen, Sinnfragen zu beantworten.",
    "back": "回答意义问题",
    "back_desc": "宗教和哲学尝试回答意义问题。",
    "topics": "哲学"
  },
  {
    "id": "186",
    "front": "Verantwortung übernehmen",
    "front_desc": "Jeder muss Verantwortung für sein Leben übernehmen.",
    "back": "承担责任",
    "back_desc": "每个人必须为自己的生活承担责任。",
    "topics": "哲学"
  },
  {
    "id": "187",
    "front": "über Freiheit nachdenken",
    "front_desc": "Freiheit ist ein zentrales Thema der Philosophie.",
    "back": "思考自由",
    "back_desc": "自由是哲学的核心主题。",
    "topics": "哲学"
  },
  {
    "id": "188",
    "front": "ethische Entscheidungen treffen",
    "front_desc": "Ärzte müssen oft ethische Entscheidungen treffen.",
    "back": "做伦理决定",
    "back_desc": "医生经常必须做伦理决策。",
    "topics": "哲学"
  },
  {
    "id": "189",
    "front": "über Gerechtigkeit sprechen",
    "front_desc": "Philosophen sprechen über Gerechtigkeit und Moral.",
    "back": "讨论正义",
    "back_desc": "哲学家讨论正义和道德。",
    "topics": "哲学"
  },
  {
    "id": "190",
    "front": "Meinungen begründen",
    "front_desc": "In Debatten müssen Schüler ihre Meinungen begründen.",
    "back": "论证观点",
    "back_desc": "在辩论中，学生必须论证自己的观点。",
    "topics": "哲学"
  },
  {
    "id": "191",
    "front": "philosophische Probleme erkennen",
    "front_desc": "Wir lernen, philosophische Probleme zu erkennen.",
    "back": "发现哲学问题",
    "back_desc": "我们学习发现哲学问题。",
    "topics": "哲学"
  },
  {
    "id": "192",
    "front": "existenzielle Fragen stellen",
    "front_desc": "Jugendliche stellen oft existenzielle Fragen.",
    "back": "提出生存性问题",
    "back_desc": "青少年常提出生存性问题。",
    "topics": "哲学"
  },
  {
    "id": "193",
    "front": "Lebenssinn reflektieren",
    "front_desc": "Im Unterricht reflektieren wir über den Lebenssinn.",
    "back": "反思生命意义",
    "back_desc": "在课堂上，我们反思生命意义。",
    "topics": "哲学"
  },
  {
    "id": "194",
    "front": "Verantwortung für die Gesellschaft",
    "front_desc": "Jeder sollte Verantwortung für die Gesellschaft übernehmen.",
    "back": "对社会负责",
    "back_desc": "每个人应对社会负责。",
    "topics": "哲学"
  },
  {
    "id": "195",
    "front": "über Erkenntnisse diskutieren",
    "front_desc": "In der Philosophie diskutiert man über neue Erkenntnisse.",
    "back": "讨论认知/发现",
    "back_desc": "在哲学中，人们讨论新的发现。",
    "topics": "哲学"
  },
  {
    "id": "196",
    "front": "ethische Standards einhalten",
    "front_desc": "Unternehmen müssen ethische Standards einhalten.",
    "back": "遵守伦理规范",
    "back_desc": "企业必须遵守伦理规范。",
    "topics": "哲学"
  },
  {
    "id": "197",
    "front": "den Sinn hinterfragen",
    "front_desc": "Menschen hinterfragen oft den Sinn ihres Handelns.",
    "back": "质疑意义",
    "back_desc": "人们常质疑自己行为的意义。",
    "topics": "哲学"
  },
  {
    "id": "198",
    "front": "Gedanken austauschen",
    "front_desc": "In Seminaren tauschen Studierende ihre Gedanken aus.",
    "back": "交换思想",
    "back_desc": "在研讨班上，学生交换思想。",
    "topics": "哲学"
  },
  {
    "id": "199",
    "front": "philosophische Debatten führen",
    "front_desc": "Studenten führen philosophische Debatten im Kurs.",
    "back": "进行哲学讨论",
    "back_desc": "学生在课程中进行哲学讨论。",
    "topics": "哲学"
  },
  {
    "id": "200",
    "front": "ethische Dilemmata",
    "front_desc": "Ärzte stehen oft vor ethischen Dilemmata.",
    "back": "伦理困境",
    "back_desc": "医生常面临伦理困境。",
    "topics": "哲学"
  },
  {
    "id": "201",
    "front": "über Wahrheit und Lüge sprechen",
    "front_desc": "Philosophen sprechen über Wahrheit und Lüge.",
    "back": "谈论真理与谎言",
    "back_desc": "哲学家讨论真理和谎言。",
    "topics": "哲学"
  },
  {
    "id": "202",
    "front": "kritische Fragen stellen",
    "front_desc": "Lehrer stellen kritische Fragen, um Denken anzuregen.",
    "back": "提出批判性问题",
    "back_desc": "老师提出批判性问题以激发思考。",
    "topics": "哲学"
  },
  {
    "id": "203",
    "front": "über das Leben reflektieren",
    "front_desc": "Menschen reflektieren über ihr Leben.",
    "back": "反思人生",
    "back_desc": "人们反思自己的人生。",
    "topics": "哲学"
  },
  {
    "id": "204",
    "front": "komplexe Zusammenhänge verstehen",
    "front_desc": "Philosophie hilft, komplexe Zusammenhänge zu verstehen.",
    "back": "理解复杂关系",
    "back_desc": "哲学帮助理解复杂关系。",
    "topics": "哲学"
  },
  {
    "id": "205",
    "front": "ethische Verantwortung diskutieren",
    "front_desc": "In Seminaren diskutieren wir ethische Verantwortung.",
    "back": "讨论伦理责任",
    "back_desc": "在研讨班上，我们讨论伦理责任。",
    "topics": "哲学"
  },
  {
    "id": "206",
    "front": "über das Bewusstsein nachdenken",
    "front_desc": "Psychologen und Philosophen denken über das Bewusstsein nach.",
    "back": "思考意识",
    "back_desc": "心理学家和哲学家思考意识问题。",
    "topics": "哲学"
  },
  {
    "id": "207",
    "front": "die Moral hinterfragen",
    "front_desc": "Philosophie lehrt, die Moral zu hinterfragen.",
    "back": "质疑道德",
    "back_desc": "哲学教会我们质疑道德。",
    "topics": "哲学"
  },
  {
    "id": "208",
    "front": "eigene Überzeugungen prüfen",
    "front_desc": "Studenten sollen ihre Überzeugungen prüfen.",
    "back": "检验信念",
    "back_desc": "学生应检验自己的信念。",
    "topics": "哲学"
  },
  {
    "id": "209",
    "front": "Denkanstöße geben",
    "front_desc": "Philosophie gibt Denkanstöße für das Leben.",
    "back": "提供思考启发",
    "back_desc": "哲学为生活提供思考启发。",
    "topics": "哲学"
  },
  {
    "id": "210",
    "front": "gesellschaftliche Werte reflektieren",
    "front_desc": "Philosophie reflektiert gesellschaftliche Werte.",
    "back": "反思社会价值",
    "back_desc": "哲学反思社会价值观。",
    "topics": "哲学"
  },
  {
    "id": "211",
    "front": "die Wahrheit suchen",
    "front_desc": "Philosophen suchen die Wahrheit.",
    "back": "探索真理",
    "back_desc": "哲学家探索真理。",
    "topics": "哲学"
  }
];

// Transform function
const getInitialThemes = (): Theme[] => {
  const themesMap = new Map<string, Theme>();

  RAW_FLASHCARDS_DATA.forEach((item) => {
    // Some items have 'topic', some 'topics' (legacy support if needed)
    const topic = (item as any).topics || (item as any).topic || 'Alltag';
    
    if (!themesMap.has(topic)) {
      const meta = TOPIC_METADATA[topic] || { color: 'slate', icon: '📝', description: '通用词汇' };
      themesMap.set(topic, {
        id: topic.toLowerCase(), // Simple ID based on topic name
        title: topic,
        description: meta.description,
        color: meta.color,
        icon: meta.icon,
        cards: []
      });
    }

    const theme = themesMap.get(topic)!;
    
    const card: Flashcard = {
      id: `card-${item.id}`,
      front: item.front,
      frontDesc: item.front_desc,
      back: item.back,
      backDesc: item.back_desc,
      status: CardStatus.New, // Default status
      isStarred: false,
      lastReviewDate: undefined
    };

    theme.cards.push(card);
  });

  return Array.from(themesMap.values());
};

export const INITIAL_THEMES: Theme[] = getInitialThemes();

export const COLORS = {
  primary: 'indigo',
  secondary: 'rose',
  accent: 'amber',
  background: 'slate',
};
