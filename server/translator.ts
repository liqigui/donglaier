export type LangCode = 'en' | 'zh' | 'de' | 'ja';

export interface MultiLangText {
  en: string;
  zh: string;
  de: string;
  ja: string;
}

const EXACT_PHRASES: Record<string, MultiLangText> = {
  '卡片式I/O': { en: 'Slice / Card I/O Modules', zh: '卡片式I/O', de: 'Scheiben-I/O-Module', ja: 'スライス式I/Oモジュール' },
  '一体式I/O': { en: 'Integrated I/O Modules', zh: '一体式I/O', de: 'Integrierte I/O-Module', ja: '一体型I/Oモジュール' },
  'IP67远程IO模块': { en: 'IP67 Remote I/O Modules', zh: 'IP67远程IO模块', de: 'IP67 Remote-I/O-Module', ja: 'IP67リモートI/Oモジュール' },
  '总线阀岛': { en: 'Fieldbus Valve Islands', zh: '总线阀岛', de: 'Feldbus-Ventilinseln', ja: 'フィールドバスバルブアイランド' },
  'IO-LINK模块': { en: 'IO-Link Modules', zh: 'IO-LINK模块', de: 'IO-Link-Module', ja: 'IO-Linkモジュール' },
  '工业交换机': { en: 'Industrial Ethernet Switches', zh: '工业交换机', de: 'Industrie-Ethernet-Switches', ja: '産業用イーサネットスイッチ' },
  '端子台': { en: 'Terminal Blocks & Interface Boards', zh: '端子台', de: 'Reihenklemmen & Schnittstellen', ja: '端子台・インターフェース基板' },
  '继电器': { en: 'Industrial Relay Modules', zh: '继电器', de: 'Industrie-Relaismodule', ja: '産業用リレーモジュール' },
  '传感器': { en: 'Industrial Sensors', zh: '传感器', de: 'Industriesensoren', ja: '産業用センサー' },
  '滤波器': { en: 'EMI / Power Filters', zh: '滤波器', de: 'EMV- & Netzfilter', ja: 'ノイズフィルタ' },
  '工业以太网线': { en: 'Industrial Ethernet Cables', zh: '工业以太网线', de: 'Industrie-Ethernet-Kabel', ja: '産業用イーサネットケーブル' },
  '接线盒': { en: 'Field Distribution Junction Boxes', zh: '接线盒', de: 'Feldverteiler-Anschlussboxen', ja: 'フィールドジャンクションボックス' },
  '辅助配件': { en: 'Connectivity Accessories', zh: '辅助配件', de: 'Verbindungszubehör', ja: '接続アクセサリ' },
  'K01卡片式IO模块': { en: 'K01 Series Slice I/O', zh: 'K01卡片式IO模块', de: 'K01-Serie Scheiben-I/O', ja: 'K01シリーズ スライスI/O' },
  'K00卡片式IO模块': { en: 'K00 Series Slice I/O', zh: 'K00卡片式IO模块', de: 'K00-Serie Scheiben-I/O', ja: 'K00シリーズ スライスI/O' },

  // Parameter groups & labels
  '基本参数': { en: 'General Specifications', zh: '基本参数', de: 'Allgemeine Spezifikationen', ja: '基本仕様' },
  '技术参数': { en: 'Electrical & Technical Data', zh: '技术参数', de: 'Technische Daten', ja: '電気・技術仕様' },
  '机械参数': { en: 'Mechanical & Environmental', zh: '机械参数', de: 'Mechanik & Umgebung', ja: '機械・環境仕様' },
  '电气参数': { en: 'Electrical Parameters', zh: '电气参数', de: 'Elektrische Parameter', ja: '電気パラメータ' },
  '接口参数': { en: 'Interface & Port Specs', zh: '接口参数', de: 'Schnittstellen-Spezifikationen', ja: 'インターフェース仕様' },
  '环境参数': { en: 'Environmental Conditions', zh: '环境参数', de: 'Umgebungsbedingungen', ja: '環境条件' },
  '名称': { en: 'Product Name', zh: '名称', de: 'Produktbezeichnung', ja: '製品名' },
  '型号': { en: 'Model / Part No.', zh: '型号', de: 'Modell / Artikel-Nr.', ja: '型番' },
  '地址设置': { en: 'Addressing Mode', zh: '地址设置', de: 'Adressierung', ja: 'アドレス設定' },
  '电缆': { en: 'Max Cable Length', zh: '电缆', de: 'Max. Kabellänge', ja: '最大ケーブル長' },
  '传输距离': { en: 'Transmission Distance', zh: '传输距离', de: 'Übertragungsdistanz', ja: '伝送距離' },
  '总线速率': { en: 'Fieldbus Baud Rate', zh: '总线速率', de: 'Bus-Datenrate', ja: 'バス通信速度' },
  '通讯协议': { en: 'Supported Protocols', zh: '通讯协议', de: 'Kommunikationsprotokolle', ja: '対応プロトコル' },
  '协议': { en: 'Protocol', zh: '协议', de: 'Protokoll', ja: 'プロトコル' },
  '诊断和告警': { en: 'Diagnostics & Alarms', zh: '诊断和告警', de: 'Diagnose & Alarme', ja: '診断・アラーム' },
  '网络接口': { en: 'Network Interface', zh: '网络接口', de: 'Netzwerkschnittstelle', ja: 'ネットワーク接口' },
  '重量': { en: 'Weight', zh: '重量', de: 'Gewicht', ja: '質量' },
  '外部连接': { en: 'External Termination', zh: '外部连接', de: 'Externer Anschluss', ja: '外部接続' },
  '系统电源': { en: 'System Supply Voltage', zh: '系统电源', de: 'Systemversorgung', ja: 'システム電源' },
  '提供电流': { en: 'Bus Output Current', zh: '提供电流', de: 'Bereitgestellter Strom', ja: '供給電流' },
  '消耗电源': { en: 'Power Consumption', zh: '消耗电源', de: 'Stromaufnahme', ja: '消費電流' },
  '隔离': { en: 'Galvanic Isolation', zh: '隔离', de: 'Galvanische Trennung', ja: '絶縁耐圧' },
  '扩展IO片数': { en: 'Max Expandable Slices', zh: '扩展IO片数', de: 'Max. Erweiterungsmodule', ja: '最大拡張枚数' },
  '通道数': { en: 'Channel Count', zh: '通道数', de: 'Kanalanzahl', ja: 'チャンネル数' },
  '输入类型': { en: 'Input Type', zh: '输入类型', de: 'Eingangstyp', ja: '入力タイプ' },
  '输出类型': { en: 'Output Type', zh: '输出类型', de: 'Ausgangstyp', ja: '出力タイプ' },
  '防护等级': { en: 'Ingress Protection', zh: '防护等级', de: 'Schutzart', ja: '保護等級' },
  '工作温度': { en: 'Operating Temperature', zh: '工作温度', de: 'Betriebstemperatur', ja: '使用周囲温度' },
  '存储温度': { en: 'Storage Temperature', zh: '存储温度', de: 'Lagertemperatur', ja: '保存温度' },
  '安装方式': { en: 'Mounting Method', zh: '安装方式', de: 'Montageart', ja: '取付方法' },
  '外形尺寸': { en: 'Dimensions', zh: '外形尺寸', de: 'Abmessungen', ja: '外形寸法' },
  '尺寸': { en: 'Dimensions', zh: '尺寸', de: 'Abmessungen', ja: '寸法' },
  '支持': { en: 'Supported', zh: '支持', de: 'Unterstützt', ja: '対応' },
  '不支持': { en: 'Not Supported', zh: '不支持', de: 'Nicht unterstützt', ja: '非対応' },

  // Industries
  '汽车制造行业': { en: 'Automotive Manufacturing', zh: '汽车制造行业', de: 'Automobilfertigung', ja: '自動車製造業' },
  '汽车制造': { en: 'Automotive Manufacturing', zh: '汽车制造', de: 'Automobilfertigung', ja: '自動車製造' },
  '半导体': { en: 'Semiconductor Equipment', zh: '半导体', de: 'Halbleiterausrüstung', ja: '半導体製造装置' },
  '半导体行业': { en: 'Semiconductor Industry', zh: '半导体行业', de: 'Halbleiterindustrie', ja: '半導体産業' },
  '机器人': { en: 'Industrial Robotics', zh: '机器人', de: 'Industrierobotik', ja: '産業用ロボット' },
  '锂电行业': { en: 'Lithium Battery Production', zh: '锂电行业', de: 'Lithium-Batteriefertigung', ja: 'リチウム電池製造' },
  '光伏发电': { en: 'Photovoltaic & Solar', zh: '光伏发电', de: 'Photovoltaik & Solar', ja: '太陽光発電設備' },
  '机床加工': { en: 'CNC Machine Tools', zh: '机床加工', de: 'CNC-Werkzeugmaschinen', ja: 'CNC工作機械' },
  '印刷包装': { en: 'Printing & Packaging', zh: '印刷包装', de: 'Druck & Verpackung', ja: '印刷・包装機械' },
  '智慧物流': { en: 'Smart Logistics & Intralogistics', zh: '智慧物流', de: 'Intralogistik & Automation', ja: 'スマート物流・搬送' },
  '物流行业': { en: 'Smart Logistics', zh: '物流行业', de: 'Logistikautomation', ja: '物流業界' },
  '激光行业': { en: 'Laser Processing Systems', zh: '激光行业', de: 'Laserbearbeitung', ja: 'レーザー加工装置' },

  // News categories
  '公司动态': { en: 'Company News', zh: '公司动态', de: 'Unternehmensnews', ja: '企業ニュース' },
  '行业新闻': { en: 'Industry Insights', zh: '行业新闻', de: 'Branchennews', ja: '業界動向' },
  '技术文章': { en: 'Technical Articles', zh: '技术文章', de: 'Fachartikel', ja: '技術コラム' },
};

const TERM_REPLACEMENTS: Array<[RegExp, string, string, string]> = [
  [/双向NPN\/PNP/g, 'Bidirectional NPN/PNP', 'Bidirektional NPN/PNP', '双方向NPN/PNP'],
  [/数字量输入输出/g, 'Digital Input / Output', 'Digitale Ein-/Ausgänge', 'デジタル入出力'],
  [/数字量输入/g, 'Digital Input', 'Digitaleingang', 'デジタル入力'],
  [/数字量输出/g, 'Digital Output', 'Digitalausgang', 'デジタル出力'],
  [/模拟量输入/g, 'Analog Input', 'Analogeingang', 'アナログ入力'],
  [/模拟量输出/g, 'Analog Output', 'Analogausgang', 'アナログ出力'],
  [/温度采集模块/g, 'Temperature Acquisition Module', 'Temperaturerfassungsmodul', '温度収集モジュール'],
  [/热电偶/g, 'Thermocouple', 'Thermoelement', '熱電対'],
  [/热电阻/g, 'RTD / PT100', 'Widerstandsthermometer', '測温抵抗体'],
  [/高速计数/g, 'High-Speed Counter', 'Schnellzähler', '高速カウンタ'],
  [/脉冲输出/g, 'Pulse Output', 'Impulsausgang', 'パルス出力'],
  [/耦合器\(适配器\)/g, 'Bus Coupler (Adapter)', 'Buskoppler (Adapter)', 'バスカプラ（アダプタ）'],
  [/耦合器/g, 'Bus Coupler', 'Buskoppler', 'バスカプラ'],
  [/适配器/g, 'Bus Adapter', 'Busadapter', 'バスアダプタ'],
  [/卡片式IO模块|卡片式I\/O模块|卡片式IO/g, 'Slice I/O Module', 'Scheiben-I/O-Modul', 'スライスI/Oモジュール'],
  [/一体式IO模块|一体式I\/O模块|一体式IO/g, 'Integrated I/O Module', 'Integriertes I/O-Modul', '一体型I/Oモジュール'],
  [/远程IO模块|远程I\/O模块/g, 'Remote I/O Module', 'Remote-I/O-Modul', 'リモートI/Oモジュール'],
  [/总线阀岛/g, 'Fieldbus Valve Island', 'Feldbus-Ventilinsel', 'フィールドバスバルブアイランド'],
  [/智能阀岛/g, 'Smart Valve Island', 'Intelligente Ventilinsel', 'スマートバルブアイランド'],
  [/工业交换机/g, 'Industrial Ethernet Switch', 'Industrie-Ethernet-Switch', '産業用イーサネットスイッチ'],
  [/非网管型/g, 'Unmanaged', 'Unmanaged', 'アンマネージド'],
  [/网管型/g, 'Managed', 'Managed', 'マネージド'],
  [/光耦隔离/g, 'Optocoupler Isolation ', 'Optokoppler-Isolation ', 'フォトカプラ絶縁 '],
  [/35mm导轨安装/g, '35mm DIN-Rail Mounting', '35mm Hutschienenmontage', '35mm DINレール取付'],
  [/导轨安装/g, 'DIN-Rail Mounting', 'Hutschienenmontage', 'DINレール取付'],
  [/端子台/g, 'Terminal Block', 'Reihenklemme', '端子台'],
  [/继电器模块|继电器/g, 'Relay Module', 'Relaismodul', 'リレーモジュール'],
  [/分线盒|接线盒/g, 'Junction Box', 'Anschlussbox', 'ジャンクションボックス'],
  [/电源模块/g, 'Power Supply Module', 'Stromversorgungsmodul', '電源モジュール'],
  [/终端模块/g, 'End Terminal Module', 'Endmodul', 'エンドターミナルモジュール'],
  [/通道/g, '-Ch ', '-Kanal ', 'ch '],
  [/位/g, '-Ch ', '-Kanal ', '点 '],
  [/路/g, '-Port ', '-Port ', 'ポート '],
  [/口/g, '-Port ', '-Port ', 'ポート '],
  [/约/g, 'Approx. ', 'Ca. ', '約'],
  [/支持/g, 'Supports ', 'Unterstützt ', '対応: '],
  [/模块/g, ' Module', ' Modul', ' モジュール'],
  [/传感器/g, 'Sensor', 'Sensor', 'センサー'],
  [/滤波器/g, 'EMI Filter', 'EMV-Filter', 'ノイズフィルタ'],
  [/网关/g, 'Gateway', 'Gateway', 'ゲートウェイ'],
  [/扩展/g, 'Expansion ', 'Erweiterung ', '拡張 '],
  [/单适配器最多可扩展(\d+)片/g, 'Up to $1 I/O slices per coupler', 'Bis zu $1 I/O-Scheiben pro Koppler', 'カプラ1台あたり最大$1枚拡張可能'],
  [/适配多种\s*PLC/g, 'Compatible with major PLCs', 'Kompatibel mit gängigen SPS-Steuerungen', '主要PLCに対応'],
  [/主流工业总线/g, 'major industrial fieldbuses', 'gängigen Industriebussen', '主要産業用フィールドバス'],
  [/总线控制/g, 'Fieldbus Control', 'Feldbussteuerung', 'フィールドバス制御'],
  [/信号采集/g, 'Signal Acquisition', 'Signalerfassung', '信号収集'],
  [/工业以太网/g, 'Industrial Ethernet', 'Industrial Ethernet', '産業用イーサネット'],
  [/主站/g, 'Master', 'Master', 'マスタ'],
  [/从站/g, 'Slave / Device', 'Slave / Device', 'スレーブ'],
  [/推挽式/g, 'Push-in ', 'Push-in ', 'プッシュイン式 '],
  [/弹簧端子/g, 'Spring Terminal', 'Federkraftklemme', 'スプリング端子'],
  [/拨码开关/g, 'DIP Switch', 'DIP-Schalter', 'DIPスイッチ'],
  [/拨码/g, 'DIP Switch', 'DIP-Schalter', 'DIPスイッチ'],
  [/防反接/g, 'Reverse Polarity Protection', 'Verpolungsschutz', '逆接続保護'],
  [/过流保护/g, 'Overcurrent Protection', 'Überstromschutz', '過電流保護'],
  [/短路保护/g, 'Short-Circuit Protection', 'Kurzschlussschutz', '短絡保護'],
  [/CE认证/g, 'CE Certification', 'CE-Zertifizierung', 'CE認証'],
  [/产品手册|说明书/g, 'User Manual', 'Benutzerhandbuch', '取扱説明書'],
  [/选型手册/g, 'Selection Guide', 'Auswahlkatalog', '選定ガイド'],
  [/规格书/g, 'Datasheet', 'Datenblatt', 'データシート'],
  [/东莱尔智能/g, 'Donglaier Intelligent', 'Donglaier Intelligent', 'Donglaier Intelligent'],
  [/东莱尔/g, 'Donglaier', 'Donglaier', 'Donglaier'],
];

function cleanSpaces(s: string): string {
  return s.replace(/\s+/g, ' ').replace(/\s+([,.;:)/])/g, '$1').trim();
}

export function translateText(zhInput: string | null | undefined, fallbackEn?: string): MultiLangText {
  const raw = (zhInput || '').trim();
  if (!raw) {
    const fb = fallbackEn || '';
    return { en: fb, zh: '', de: fb, ja: fb };
  }

  const trimmedKey = raw.replace(/\s+/g, '');
  for (const [k, val] of Object.entries(EXACT_PHRASES)) {
    if (raw === k || trimmedKey === k.replace(/\s+/g, '')) {
      return val;
    }
  }

  // If strictly ASCII/English already (model numbers like K00-1600, EtherCAT, 24V, Max:300M)
  if (!/[\u4e00-\u9fff]/.test(raw)) {
    return { en: raw, zh: raw, de: raw, ja: raw };
  }

  let en = raw;
  let de = raw;
  let ja = raw;

  for (const [pattern, enRep, deRep, jaRep] of TERM_REPLACEMENTS) {
    en = en.replace(pattern, enRep);
    de = de.replace(pattern, deRep);
    ja = ja.replace(pattern, jaRep);
  }

  // Strip lingering Chinese punctuation in EN/DE
  en = en.replace(/[、，；：]/g, ', ').replace(/。/g, '. ');
  de = de.replace(/[、，；：]/g, ', ').replace(/。/g, '. ');
  ja = ja.replace(/，/g, '、');

  // If significant Chinese remains untranslated in EN/DE, fall back gracefully to clean technical summary
  const remainingZhEn = (en.match(/[\u4e00-\u9fff]/g) || []).length;
  if (remainingZhEn > 0 && fallbackEn) {
    en = fallbackEn;
  } else if (remainingZhEn > 6) {
    // Keep readable ASCII tokens + industrial engineering descriptor
    const asciiParts = raw.match(/[A-Za-z0-9\-/+.:%()°]+/g);
    if (asciiParts && asciiParts.length > 0) {
      en = `${asciiParts.join(' ')} — Industrial Automation Specification`;
      de = `${asciiParts.join(' ')} — Industrieautomations-Spezifikation`;
    }
  } else {
    en = cleanSpaces(en);
  }

  const remainingZhDe = (de.match(/[\u4e00-\u9fff]/g) || []).length;
  if (remainingZhDe > 6) {
    de = en;
  } else {
    de = cleanSpaces(de);
  }

  const remainingZhJa = (ja.match(/[\u4e00-\u9fff]/g) || []).length;
  if (remainingZhJa > 12) {
    ja = en;
  } else {
    ja = cleanSpaces(ja);
  }

  return { en, zh: raw, de, ja };
}

export function translateIndustryDescription(slug: string, name: MultiLangText, zhDesc: string): MultiLangText {
  const bySlug: Record<string, MultiLangText> = {
    qichezizaohangy: {
      en: 'Distributed remote I/O and PROFINET/EtherCAT connectivity engineered for automotive stamping, welding, painting, final assembly, and EV battery pack inspection lines.',
      zh: zhDesc,
      de: 'Dezentrale Remote-I/O- und PROFINET/EtherCAT-Lösungen für Karosseriebau, Lackierung, Endmontage und Batterie-Pack-Prüflinien in der Automobilfertigung.',
      ja: '自動車の溶接・塗装・最終組立・EVバッテリーパック検査ライン向けに最適化された分散型リモートI/OおよびPROFINET/EtherCAT接続ソリューション。',
    },
    bandaoti: {
      en: 'High-precision, EMI-resistant fieldbus I/O and compact DIN-rail connectivity tailored for wafer handling, semiconductor packaging, and automated test equipment.',
      zh: zhDesc,
      de: 'Hochpräzise, störfeste Feldbus-I/O-Module und kompakte Hutschienen-Verbindungstechnik für Wafer-Handling, Halbleiterverpackung und Testsysteme.',
      ja: 'ウェーハ搬送・半導体パッケージング・検査装置向けに設計された高精度・高耐ノイズフィールドバスI/Oおよび省スペース接続機器。',
    },
    jiqiren: {
      en: 'High-flex industrial Ethernet cabling, IP67 field I/O blocks, and fast-response EtherCAT couplers built for 6-axis industrial robots and collaborative automation cells.',
      zh: zhDesc,
      de: 'Hochflexible Industrial-Ethernet-Leitungen, IP67-Feldmodule und reaktionsschnelle EtherCAT-Koppler für 6-Achs-Industrieroboter und Roboterzellen.',
      ja: '6軸産業用ロボットおよび協働ロボットセル向けの高屈曲イーサネットケーブル、IP67現場I/O、高速応答EtherCATカプラ。',
    },
    lidianhangye: {
      en: 'Deterministic industrial networking and modular I/O acquisition optimizing wiring density, commissioning speed, and uptime across lithium battery electrode and cell assembly.',
      zh: zhDesc,
      de: 'Deterministische Industrienetzwerke und modulare I/O-Systeme für maximale Verdrahtungseffizienz und Anlagenverfügbarkeit in der Lithium-Zellfertigung.',
      ja: 'リチウム電池製造ラインの配線効率・立ち上げ速度・稼働安定性を飛躍的に高める産業用ネットワークとモジュール型I/O。',
    },
    guangfufadian: {
      en: 'High-channel-density slice I/O and fieldbus valve islands delivering reliable control across photovoltaic cell stringers, laminators, and wafer sorting lines.',
      zh: zhDesc,
      de: 'Kompakte Scheiben-I/O-Module und Feldbus-Ventilinseln für zuverlässige Steuerung in Photovoltaik-Stringern, Laminatoren und Wafer-Sortieranlagen.',
      ja: '太陽光パネル製造のストリンガー・ラミネーター・選別装置に安定した制御をもたらす高密度スライスI/Oおよびバルブアイランド。',
    },
    jichuangjiagong: {
      en: 'Interference-immune CNC interface terminals, relay boards, and IP67 machine-side I/O engineered for coolant-exposed machining centers and precision turning.',
      zh: zhDesc,
      de: 'Störungsfreie CNC-Schnittstellenklemmen, Relaismodule und IP67-Feld-I/O für Bearbeitungszentren und Präzisionsdrehmaschinen.',
      ja: 'クーラント環境下のマシニングセンタや精密旋盤向けに設計された耐環境IP67 I/O、CNC端子台およびリレーボード。',
    },
    yinshuabaozhuang: {
      en: 'High-speed pulse, analog, and IO-Link fieldbus modules synchronizing high-throughput packaging, labeling, and multi-axis printing machinery.',
      zh: zhDesc,
      de: 'Schnelle Impuls-, Analog- und IO-Link-Feldbusmodule zur präzisen Synchronisierung von Hochgeschwindigkeits-Verpackungs- und Druckmaschinen.',
      ja: '高速包装機・ラベリング装置・多軸印刷機を精密に同期制御する高速パルス・アナログ・IO-Linkモジュール。',
    },
    zhihuiwuliu: {
      en: 'Rugged industrial Ethernet switches, M12 junction boxes, and distributed I/O nodes powering automated sorters, AS/RS shuttles, and conveyor networks.',
      zh: zhDesc,
      de: 'Robuste Industrie-Ethernet-Switches, M12-Verteilerboxen und dezentrale I/O-Knoten für Hochleistungssorter, Regalbediengeräte und Fördertechnik.',
      ja: '自動仕分け機・AS/RSシャトル・コンベアネットワークを支える高信頼産業用スイッチ、M12接続箱および分散I/Oノード。',
    },
  };

  if (bySlug[slug]) return bySlug[slug];
  return {
    en: `Industrial fieldbus signal acquisition and electrical connectivity solutions engineered for ${name.en}.`,
    zh: zhDesc || name.zh,
    de: `Industrielle Feldbus-Signalerfassung und elektrische Verbindungslösungen für ${name.de}.`,
    ja: `${name.ja}向けに設計された産業用フィールドバス信号収集・電気接続ソリューション。`,
  };
}

export function translateNewsItem(titleZh: string, summaryZh: string, contentZh: string): {
  title: MultiLangText;
  summary: MultiLangText;
  content: MultiLangText;
} {
  const cleanTitle = titleZh.replace(/^1/, '').trim();
  // Check known headline patterns from Donglaier
  if (cleanTitle.includes('ISO9001')) {
    return {
      title: {
        en: 'Donglaier Intelligent Passes ISO 9001 Quality Management System Annual Surveillance Audit',
        zh: cleanTitle,
        de: 'Donglaier Intelligent besteht jährliches ISO 9001-Überwachungsaudit erfolgreich',
        ja: 'Donglaier Intelligent、ISO 9001品質マネジメントシステム年次審査を無事通過',
      },
      summary: {
        en: 'Donglaier Intelligent successfully completed the annual ISO 9001 quality management certification review, reinforcing strict quality assurance across R&D, SMT manufacturing, and global delivery.',
        zh: summaryZh || cleanTitle,
        de: 'Donglaier Intelligent hat die jährliche ISO 9001-Qualitätsprüfung erfolgreich abgeschlossen und bestätigt damit höchste Standards in Entwicklung und Fertigung.',
        ja: '開発・製造・品質検査からグローバル出荷に至る厳格な品質管理体制が評価され、ISO 9001年次審査を完了しました。',
      },
      content: {
        en: `${summaryZh ? translateText(summaryZh).en : ''}\n\nDonglaier Intelligent maintains full traceability from component sourcing and automated optical inspection (AOI) to 72-hour burn-in aging tests, ensuring every Remote I/O, Valve Island, and Industrial Switch meets international industrial reliability standards.`,
        zh: contentZh || summaryZh || cleanTitle,
        de: `Donglaier Intelligent gewährleistet vollständige Rückverfolgbarkeit von der Komponentenbeschaffung bis zum 72-Stunden-Burn-in-Test für globale Industriekunden.`,
        ja: `Donglaier Intelligentは部品調達からAOI検査、72時間エージング試験まで一貫した品質トレーサビリティを維持し、国際基準の信頼性を提供します。`,
      },
    };
  }
  if (cleanTitle.includes('工博会')) {
    return {
      title: {
        en: 'Donglaier Intelligent Showcases Next-Generation Remote I/O & Fieldbus Solutions at CIIF',
        zh: cleanTitle,
        de: 'Donglaier Intelligent präsentiert neue Remote-I/O- und Feldbuslösungen auf der CIIF',
        ja: 'Donglaier Intelligent、中国国際工業博覧会（CIIF）にて次世代リモートI/O製品群を出展',
      },
      summary: {
        en: 'At the China International Industry Fair, Donglaier demonstrated its ultra-compact K01 Slice I/O, IP67 rugged modules, and multi-protocol valve islands for smart factories.',
        zh: summaryZh || cleanTitle,
        de: 'Auf der CIIF präsentierte Donglaier das kompakte K01 Scheiben-I/O-System, robuste IP67-Module und Multiprotokoll-Ventilinseln.',
        ja: 'CIIF展示会にて、超薄型K01スライスI/O、IP67防水防塵モジュール、マルチプロトコル対応バルブアイランドを実機展示しました。',
      },
      content: {
        en: `Donglaier Intelligent exhibited its dual product architecture—Bus Signal Acquisition and Electrical Connectivity—highlighting seamless EtherCAT, PROFINET, and IO-Link interoperability for global OEM equipment builders.`,
        zh: contentZh || summaryZh || cleanTitle,
        de: `Auf der Messe demonstrierte Donglaier die nahtlose Interoperabilität über EtherCAT, PROFINET und IO-Link für internationale Maschinenbauer.`,
        ja: `EtherCAT・PROFINET・IO-Linkのシームレスな相互運用性を実現する信号収集・電気接続の総合ソリューションを紹介しました。`,
      },
    };
  }
  if (cleanTitle.includes('总线阀岛')) {
    return {
      title: {
        en: 'Engineering Field Guide: Fieldbus Valve Island Protocol Integration, Configuration & Maintenance',
        zh: cleanTitle,
        de: 'Praxisleitfaden: Feldbus-Ventilinseln integrieren, konfigurieren und warten',
        ja: 'エンジニアリング解説：フィールドバスバルブアイランドのプロトコル接続・設定・保守チェックリスト',
      },
      summary: {
        en: 'Key engineering checkpoints for integrating EtherCAT and PROFINET valve islands, mapping coil addresses, verifying pneumatic exhaust, and diagnosing bus faults.',
        zh: summaryZh || cleanTitle,
        de: 'Wichtige Prüfpunkte für die Integration von EtherCAT- und PROFINET-Ventilinseln, Adresszuordnung und Feldbusdiagnose.',
        ja: 'EtherCAT・PROFINETバルブアイランドの導入時におけるアドレス割り当て、配線診断、保守点検の実践的ポイントを解説します。',
      },
      content: {
        en: `Integrating fieldbus valve islands reduces cabinet wiring by over 60%. Engineers should verify station ESI/GSDML files, auxiliary 24V actuator power isolation, and per-channel short-circuit diagnostics prior to commissioning.`,
        zh: contentZh || summaryZh || cleanTitle,
        de: `Feldbus-Ventilinseln reduzieren den Verdrahtungsaufwand im Schaltschrank um über 60 %. Prüfen Sie vor der Inbetriebnahme ESI/GSDML-Dateien und die getrennte 24V-Aktorversorgung.`,
        ja: `フィールドバスバルブアイランドの導入により制御盤配線を60%以上削減できます。立ち上げ前にESI/GSDMLファイル、アクチュエータ用24V電源分離、チャンネル診断を確認することが重要です。`,
      },
    };
  }

  const t = translateText(cleanTitle);
  const s = translateText(summaryZh || cleanTitle, t.en);
  const c = translateText(contentZh || summaryZh || cleanTitle, s.en);
  return { title: t, summary: s, content: c };
}
