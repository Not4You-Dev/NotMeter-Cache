(() => {
  "use strict";

  const LOCAL_CHARACTER_API_ROOT = "http://127.0.0.1:5080/character/v1";
  const CURRENT_HOME_CHARACTER_API_ROOTS = Object.freeze([
    "https://notmeter.59-27-108-81.sslip.io/character/v1",
    "https://notmeter.59-27-108-81.nip.io/character/v1",
  ]);
  const RETIRED_CHARACTER_API_HOSTS = new Set([
    "notmeter.112-168-140-142.sslip.io",
    "notmeter.112-168-140-142.nip.io",
  ]);
  const TRANSIENT_CHARACTER_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);
  const RECENT_KEY = "notmeter-character-recent-v1";
  const FAVORITE_KEY = "notmeter-character-favorites-v1";
  const ENGLISH_NAME_CATALOG_URL = "./assets/character-names.en.json?v=20261216-global-brawler";
  const OFFICIAL_TERMS_KO_TO_ZH_TW = Object.freeze({
    "천족": "天族", "마족": "魔族",
    "공격력": "攻擊力", "추가 공격력": "額外攻擊力", "최대 공격력": "最大攻擊力",
    "명중": "命中", "추가 명중": "額外命中", "치명타": "暴擊", "치명타 저항": "暴擊抵抗",
    "방어력": "防禦力", "추가 방어력": "額外防禦力", "회피": "迴避", "추가 회피": "額外迴避",
    "생명력": "生命力", "정신력": "精神力", "전투 속도": "戰鬥速度", "이동 속도": "移動速度",
    "피해 증폭": "傷害增幅", "무기 피해 증폭": "武器傷害增幅", "치명타 피해 증폭": "暴擊傷害增幅",
    "전방 피해 증폭": "前方傷害增幅", "후방 피해 증폭": "後方傷害增幅",
    "전후방 피해 증폭": "前後方傷害增幅", "전후방 피해 내성": "前後方傷害耐性",
    "PVE 공격력": "PVE攻擊力", "PVE 명중": "PVE命中", "PVE 피해 증폭": "PVE傷害增幅",
    "보스 공격력": "首領攻擊力", "보스 피해 증폭": "首領傷害增幅",
    "봉혼석 추가 피해": "封魂石額外傷害", "막기": "格擋", "관통": "貫穿",
    "다단 히트 적중": "多段打擊擊中", "재시전 시간": "冷卻時間",
  });
  const RECENT_LIMIT = 10;
  const FAVORITE_LIMIT = 30;
  const REQUEST_TIMEOUT_MS = 45_000;
  const SEARCH_REQUEST_TIMEOUT_MS = 8_000;
  const SEARCH_TOTAL_TIMEOUT_MS = 20_000;
  const SEARCH_POLL_TIMEOUT_MS = 60_000;
  const TRANSIENT_RETRY_DELAY_MS = 1_000;
  const MAX_RETRY_AFTER_MS = 3_000;
  const SEARCH_SESSION_TTL_MS = 5 * 60_000;
  const PROFILE_SESSION_TTL_MS = 10 * 60_000;
  const PROFILE_REVALIDATE_MS = 12 * 3600_000;
  const PROFILE_COOLDOWN_MS = 5 * 60_000;
  const PROFILE_RETRY_DELAYS_MS = [3000, 7000, 15000, 15000, 20000, 30000, 30000];
  const PROFILE_REQUEST_GAP_MS = 350;
  const SESSION_PROFILE_LIMIT = 4;
  const PROFILE_SESSION_INDEX_KEY = "notmeter-character-profile-session-index-v1";
  let discoveredCharacterApiRoots = [];
  let characterEndpointRefresh = null;
  const CORE_STAT_TYPES = new Set(["STR", "DEX", "INT", "CON", "AGI", "WIS"]);
  const DIVINE_STAT_TYPES = new Set([
    "Justice", "Freedom", "Illusion", "Life", "Time", "Destruction",
    "Death", "Wisdom", "Destiny", "Space",
  ]);
  const ACCESSORY_SLOT_TYPES = new Set([
    "Pendant", "Necklace", "Earring1", "Earring2", "Ring1", "Ring2", "Bracelet1",
    "Bracelet2", "Belt", "Brooch1", "Brooch2", "Amulet", "Rune1", "Rune2", "Seal1", "Seal2",
  ]);
  const ITEM_GRADE_PRIORITY = Object.freeze({ Mythic: 6, Epic: 5, Unique: 4, Legend: 3, Rare: 2, Common: 1 });
  const COPY = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: {
      searchKicker: "CHARACTER LOOKUP", searchTitle: "캐릭터 검색",
      searchDescription: "닉네임으로 장비·스킬·랭킹을 바로 확인하세요",
      searchRegion: "검색 지역", regionKr: "한국", regionTw: "대만", regionGlobal: "Global",
      comingSoon: "준비 중",
      globalSearchGuide: "글로벌은 45레벨 캐릭터만 검색됩니다.",
      globalRegionLabel: "글로벌 지역",
      globalServerLabel: "서버",
      globalAllServers: "전체 서버",
      globalServersLoading: "서버 목록을 불러오는 중",
      globalServersError: "서버 목록을 불러오지 못했습니다. 전체 서버 검색은 이용할 수 있습니다.",
      globalResults: "검색 결과 · 정확히 일치 · CP 높은 순 · 45레벨만 표시",
      globalDescription: "닉네임으로 현재 장비와 스킬을 확인하세요",
      placeholder: "캐릭터 이름을 입력하세요", search: "검색", saved: "즐겨찾기 · 최근 검색",
      favorites: "즐겨찾기", recent: "최근 검색", recentGuide: "즐겨찾기는 고정 · 최근 검색은 최대 10개",
      addFavorite: "즐겨찾기에 추가", removeFavorite: "즐겨찾기에서 제거", deleteRecent: "최근 검색에서 삭제",
      results: "검색 결과 · 정확히 일치 · CP 높은 순 · 50레벨만 표시",
      searchAll: "전체", searchElyos: "천족", searchAsmodian: "마족", searchRaceFilter: "종족 필터",
      searching: "공식 캐릭터를 검색하고 있습니다", sortingCp: "CP 확인 후 자동 정렬 중",
      cpPending: "확인 중", noRecent: "즐겨찾기 또는 최근 검색한 캐릭터가 없습니다.",
      noResults: "검색 결과가 없습니다.", searchError: "검색 응답을 받지 못했습니다. 잠시 후 다시 검색해 주세요.",
      searchSlow: "검색이 지연되고 있습니다. 다른 이름으로 다시 검색할 수 있습니다.",
      searchPending: "추가 정보를 아직 받지 못했습니다. 잠시 후 다시 검색해 주세요.",
      invalidName: "캐릭터 이름을 입력해 주세요.", pageTitle: "NotMeter 캐릭터 정보",
      pageSubtitle: "장비 · 영혼 각인 · 마석 · 스킬", heading: "캐릭터 정보",
      headingDescription: "장비 옵션과 영혼 각인, 마석을 한 화면에서 비교할 수 있습니다.",
      back: "랭킹으로 돌아가기", loading: "공식 캐릭터 정보를 불러오는 중입니다",
      loadingSub: "장비별 영혼 각인과 마석을 함께 확인하고 있습니다.",
      loadingDetails: "장비 상세 옵션을 빠르게 불러오는 중",
      loadError: "캐릭터 정보를 불러오지 못했습니다", retry: "다시 시도",
      overview: "한눈에 보기", stats: "스탯", equipment: "장비", arcana: "아르카나",
      skills: "스킬", activeSkills: "스킬", stigmaSkills: "스티그마", passiveSkills: "패시브",
      collection: "탈것 · 날개 · 타이틀",
      ranking: "랭킹", rankingEyebrow: "NOTMETER PUBLIC RANKING", rankingTitle: "구간별 TOP 20",
      rankingNote: "현재 PVE 장비 전투력이 속한 동일 직업·25K 구간의 TOP 20을 보스별로 표시합니다. 일반 던전은 전체 기간 DPS와 이번 주 DPS·nDPS, 악몽은 전투 시간 순위입니다.",
      rankingAllTime: "전체 기간", rankingWeekly: "이번 주",
      rankingLoading: "공개 랭킹을 확인하고 있습니다.",
      rankingEmpty: "현재 PVE 장비 전투력이 속한 동일 직업·25K 구간에 공개 TOP 20 기록이 없습니다.",
      rankingError: "랭킹 정보를 불러오지 못했습니다.", rank: "순위", dungeon: "던전", boss: "보스", dps: "DPS",
      combatPower: "전투력", itemLevel: "아이템 레벨", legion: "레기온", none: "없음",
      updatedAt: "최근 갱신", refreshProfile: "정보 갱신", refreshingProfile: "갱신 중",
      refreshComplete: "최신 정보로 갱신했습니다.", refreshCooldown: "최근 갱신 후 5분부터 다시 갱신할 수 있습니다.",
      refreshFailed: "공식 정보 갱신에 실패해 기존 정보를 유지합니다.",
      refreshPartial: "기본 정보는 갱신했지만 일부 장비 옵션을 불러오지 못했습니다.",
      server: "서버", job: "직업", race: "종족", level: "레벨", title: "타이틀",
      coreStats: "주요 스탯", divineStats: "주신 스탯", generalStats: "일반·전투 스탯",
      generalStatsNote: "장착 장비의 공식 옵션·영혼 각인·마석을 합산한 값입니다.",
      equipmentNote: "아이템별 기본 옵션, 영혼 각인, 장착 마석을 같은 행에서 비교할 수 있습니다.",
      soulSummary: "영혼 각인 한눈에 보기", stoneSummary: "마석 한눈에 보기",
      basicOptions: "기본·추가 옵션", soulEngraving: "영혼 각인", manastones: "마석 · 신석",
      stoneTotal: "장착 마석 총합", stoneTotalNote: "모든 착용 장비 기준 · 피해 증폭 계열은 100당 1%로 환산",
      soulSkillTotal: "영혼 각인 스킬 총합", soulSkillTotalNote: "동일 스킬의 증가 레벨을 장비 전체에서 합산",
      soulSkillLevel: "+{value}", equippedItems: "{value}개 장비",
      arcanaSkillTotal: "아르카나 스킬 증가 총합", arcanaSkillTotalNote: "장착 중인 모든 아르카나의 동일 스킬 증가 레벨을 합산",
      arcanaCards: "{value}개 아르카나",
      gearTab: "장비", accessoryTab: "장신구",
      emptyOption: "표시할 옵션 없음", acquired: "습득", notAcquired: "미습득",
      equipped: "장착", ownedTitles: "보유 타이틀", mount: "탈것", wing: "날개",
      wingSkin: "날개 외형", boards: "개 주신", unlocked: "개 노드 개방",
      itemCount: "{value}개", itemCountPair: "{visible} / {total}개",
      statsDescription: "게임에서 익숙한 배치로 주요 스탯과 주신 스탯을 한눈에 확인합니다.",
      arcanaDescription: "장착 중인 아르카나와 강화 수치를 슬롯 순서대로 표시합니다.",
      skillsDescription: "현재 스킬 레벨만 빠르게 비교할 수 있습니다.",
      exceedStage: "돌파 {value}단계", stoneOriginal: "{count}개 · 원본 +{value}",
      stoneCount: "{count}개 마석",
      loadoutTitle: "장비 세팅", loadoutNote: "마지막으로 확인된 PVE·PVP 장비를 비교합니다.",
      pveLoadout: "PVE", pvpLoadout: "PVP", currentLoadout: "현재", unavailableLoadout: "미수집",
      loadoutCapturedAt: "마지막 확인 {value}", unknownLoadout: "현재 장비의 PVE/PVP 구분을 확인할 수 없습니다.",
      equipmentSnapshot: "장비 스냅샷", equipmentSnapshotBusy: "이미지 만드는 중",
      equipmentSnapshotCopied: "이미지를 클립보드에 복사했습니다.",
      equipmentSnapshotDownloaded: "클립보드를 사용할 수 없어 PNG로 저장했습니다.",
      equipmentSnapshotFailed: "장비 스냅샷을 만들지 못했습니다.",
      equipmentSnapshotWaiting: "장비 상세 정보를 모두 불러온 뒤 사용할 수 있습니다.",
      skillSnapshot: "스킬 스냅샷", skillSnapshotFailed: "스킬 스냅샷을 만들지 못했습니다.",
      arcanaSnapshot: "아르카나 스냅샷", arcanaSnapshotFailed: "아르카나 스냅샷을 만들지 못했습니다.",
      characterSnapshotBusy: "이미지 만드는 중", characterSnapshotCopied: "이미지를 클립보드에 복사했습니다.",
      characterSnapshotDownloaded: "클립보드를 사용할 수 없어 PNG로 저장했습니다.",
      snapshotKicker: "NOTMETER · EQUIPMENT SNAPSHOT", snapshotSoulSkills: "영혼 각인 스킬",
      snapshotSoulSkillsNote: "장착 장비 전체의 동일 스킬 증가 레벨 합계",
      snapshotManastones: "장착 마석 총수치", snapshotManastonesNote: "현재 세팅에 장착된 마석 합계",
      snapshotItemSoul: "각인", snapshotItemStones: "마석",
      snapshotSkillKicker: "NOTMETER · SKILL SNAPSHOT", snapshotSkillTotal: "총 레벨 {value}",
      snapshotSkillCount: "{value}개 스킬", snapshotSkillGrandTotal: "전체 스킬 총레벨",
      snapshotArcanaKicker: "NOTMETER · ARCANA SNAPSHOT", snapshotArcanaGrandTotal: "아르카나 스킬 총레벨",
      snapshotArcanaSkills: "아르카나 스킬 총레벨", snapshotArcanaSkillsNote: "같은 스킬의 증가 레벨을 모든 장착 카드에서 합산",
      snapshotArcanaStats: "아르카나 스탯 총합", snapshotArcanaStatsNote: "모든 장착 카드의 기본 수치와 강화 수치를 합산",
      snapshotArcanaStatBreakdown: "기본 {base} + 강화 {extra}", snapshotArcanaStatCards: "{value}개 카드",
      snapshotFooter: "현재 선택한 {loadout} 세팅 · 아이온2 공식 공개 정보 기준",
      officialNote: "캐릭터 정보는 아이온2 공식 공개 정보 기준이며, 게임 내 정보 공개 상태와 갱신 시점에 따라 일부 항목이 비어 있을 수 있습니다.",
    },
    en: {
      searchKicker: "CHARACTER LOOKUP", searchTitle: "Character Search",
      searchDescription: "View gear, skills, and rankings by character name",
      searchRegion: "Search region", regionKr: "Korea", regionTw: "Taiwan", regionGlobal: "Global",
      comingSoon: "Coming soon",
      globalSearchGuide: "Global search shows level 45 characters only.",
      globalRegionLabel: "Global region",
      globalServerLabel: "Server",
      globalAllServers: "All servers",
      globalServersLoading: "Loading servers",
      globalServersError: "Could not load the server list. You can still search all servers.",
      globalResults: "Results · Exact name · Highest CP first · Level 45 only",
      globalDescription: "Look up current gear and skills by character name",
      placeholder: "Enter a character name", search: "Search", saved: "Favorites · Recent",
      favorites: "Favorites", recent: "Recent", recentGuide: "Favorites stay pinned · Up to 10 recent characters",
      addFavorite: "Add to favorites", removeFavorite: "Remove from favorites", deleteRecent: "Remove from recent",
      results: "Results · Exact name · Highest CP first · Level 50 only",
      searchAll: "All", searchElyos: "Elyos", searchAsmodian: "Asmodian", searchRaceFilter: "Race filter",
      searching: "Searching official character data", sortingCp: "Checking CP and sorting automatically",
      cpPending: "Checking", noRecent: "No recent characters.",
      noResults: "No characters found.", searchError: "No search response received. Please try again shortly.",
      searchSlow: "Search is taking longer. You can search for another name.",
      searchPending: "Additional information is delayed. Please search again shortly.",
      invalidName: "Enter a character name.", pageTitle: "NotMeter Character Profile",
      pageSubtitle: "Gear · Soul Bind · Manastones · Skills", heading: "Character profile",
      headingDescription: "Compare gear options, Soul Bind, and manastones in one view.",
      back: "Back to rankings", loading: "Loading official character data",
      loadingSub: "Checking Soul Bind effects and manastones.", loadError: "Could not load this character",
      loadingDetails: "Loading detailed gear options",
      retry: "Retry", overview: "Overview", stats: "Stats", equipment: "Equipment",
      arcana: "Arcana", skills: "Skills", activeSkills: "Skills", stigmaSkills: "Stigma", passiveSkills: "Passive",
      collection: "Mount · Wings · Titles",
      ranking: "Ranking", rankingEyebrow: "NOTMETER PUBLIC RANKING", rankingTitle: "Top 20 by CP bracket",
      rankingNote: "Shows Top 20 records by boss for the same class and 25K bracket as the current PVE loadout. Regular dungeons use all-time DPS and current-week DPS and nDPS; Nightmare uses combat time.",
      rankingAllTime: "All-time", rankingWeekly: "This week",
      rankingLoading: "Checking public rankings.", rankingEmpty: "No public Top 20 record was found for the same class and 25K bracket as the current PVE loadout.",
      rankingError: "Could not load ranking data.", rank: "Rank", dungeon: "Dungeon", boss: "Boss", dps: "DPS",
      combatPower: "Combat Power", itemLevel: "Item Level", legion: "Legion", none: "None",
      updatedAt: "Last updated", refreshProfile: "Refresh profile", refreshingProfile: "Refreshing",
      refreshComplete: "Profile refreshed.", refreshCooldown: "You can refresh again five minutes after the last update.",
      refreshFailed: "Refresh failed. The cached profile is still displayed.",
      refreshPartial: "Profile updated. Some gear details are unavailable.",
      server: "Server", job: "Class", race: "Race", level: "Level", title: "Title",
      coreStats: "Core stats", divineStats: "Divine stats", generalStats: "Combat stats",
      generalStatsNote: "Totals from official equipped item options, Soul Bind effects, and manastones.",
      equipmentNote: "Compare base options, Soul Bind, and socketed stones on one row.",
      soulSummary: "Soul Bind summary", stoneSummary: "Manastone summary",
      basicOptions: "Base & bonus options", soulEngraving: "Soul Bind", manastones: "Manastone · Theostone",
      stoneTotal: "Equipped manastone totals", stoneTotalNote: "All equipped gear · Damage Boost converts at 100 = 1%",
      soulSkillTotal: "Soul Bind skill totals", soulSkillTotalNote: "Combined skill levels across all equipped gear",
      soulSkillLevel: "+{value}", equippedItems: "{value} items",
      arcanaSkillTotal: "Arcana skill level totals", arcanaSkillTotalNote: "Combined skill level increases across all equipped Arcana",
      arcanaCards: "{value} Arcana",
      gearTab: "Gear", accessoryTab: "Accessories",
      emptyOption: "No visible option", acquired: "Acquired", notAcquired: "Not acquired",
      equipped: "Equipped", ownedTitles: "Owned titles", mount: "Mount", wing: "Wings",
      wingSkin: "Wing skin", boards: " boards", unlocked: " nodes open",
      itemCount: "{value}", itemCountPair: "{visible} / {total}",
      statsDescription: "See core and divine stats in the same familiar layout as the game.",
      arcanaDescription: "Equipped Arcana and enhancement levels in slot order.",
      skillsDescription: "Quickly compare current skill levels.",
      exceedStage: "Breakthrough stage {value}", stoneOriginal: "{count} · raw +{value}",
      stoneCount: "{count} manastones",
      loadoutTitle: "Gear loadouts", loadoutNote: "Compare the latest detected PVE and PVP equipment.",
      pveLoadout: "PVE", pvpLoadout: "PVP", currentLoadout: "Current", unavailableLoadout: "Not captured",
      loadoutCapturedAt: "Last detected {value}", unknownLoadout: "The current equipment could not be classified as PVE or PVP.",
      equipmentSnapshot: "Gear snapshot", equipmentSnapshotBusy: "Creating image",
      equipmentSnapshotCopied: "Image copied to the clipboard.",
      equipmentSnapshotDownloaded: "Clipboard unavailable. The PNG was downloaded instead.",
      equipmentSnapshotFailed: "Could not create the gear snapshot.",
      equipmentSnapshotWaiting: "Available after all equipment details finish loading.",
      skillSnapshot: "Skill snapshot", skillSnapshotFailed: "Could not create the skill snapshot.",
      arcanaSnapshot: "Arcana snapshot", arcanaSnapshotFailed: "Could not create the Arcana snapshot.",
      characterSnapshotBusy: "Creating image", characterSnapshotCopied: "Image copied to the clipboard.",
      characterSnapshotDownloaded: "Clipboard unavailable. The PNG was downloaded instead.",
      snapshotKicker: "NOTMETER · EQUIPMENT SNAPSHOT", snapshotSoulSkills: "Soul Bind skills",
      snapshotSoulSkillsNote: "Combined skill levels across all equipped items",
      snapshotManastones: "Equipped manastone totals", snapshotManastonesNote: "Totals for the selected loadout",
      snapshotItemSoul: "Soul Bind", snapshotItemStones: "Manastone",
      snapshotSkillKicker: "NOTMETER · SKILL SNAPSHOT", snapshotSkillTotal: "Total levels {value}",
      snapshotSkillCount: "{value} skills", snapshotSkillGrandTotal: "Total skill levels",
      snapshotArcanaKicker: "NOTMETER · ARCANA SNAPSHOT", snapshotArcanaGrandTotal: "Total Arcana skill levels",
      snapshotArcanaSkills: "Arcana skill level totals", snapshotArcanaSkillsNote: "Combined increases for matching skills across equipped cards",
      snapshotArcanaStats: "Arcana stat totals", snapshotArcanaStatsNote: "Combined base and enhancement values across equipped cards",
      snapshotArcanaStatBreakdown: "Base {base} + Enhance {extra}", snapshotArcanaStatCards: "{value} cards",
      snapshotFooter: "Selected {loadout} loadout · AION2 official public profile",
      officialNote: "Character data comes from AION2's official public profile. Some fields can be empty depending on visibility and refresh time.",
    },
    "zh-TW": {
      searchKicker: "CHARACTER LOOKUP", searchTitle: "角色搜尋",
      searchDescription: "輸入角色名稱，快速查看裝備、技能與排名",
      searchRegion: "搜尋地區", regionKr: "韓國", regionTw: "台灣", regionGlobal: "全球",
      comingSoon: "即將推出",
      globalSearchGuide: "全球服僅顯示 45 級角色。",
      globalRegionLabel: "全球服地區",
      globalServerLabel: "伺服器",
      globalAllServers: "全部伺服器",
      globalServersLoading: "正在載入伺服器",
      globalServersError: "無法載入伺服器清單，仍可搜尋所有伺服器。",
      globalResults: "搜尋結果 · 名稱完全相符 · 戰力由高至低 · 僅限 45 級",
      globalDescription: "輸入角色名稱，查看目前的裝備與技能",
      placeholder: "輸入角色名稱", search: "搜尋", saved: "我的最愛 · 最近搜尋",
      favorites: "我的最愛", recent: "最近搜尋", recentGuide: "我的最愛固定顯示 · 最近搜尋最多 10 個",
      addFavorite: "加入我的最愛", removeFavorite: "從我的最愛移除", deleteRecent: "從最近搜尋刪除",
      results: "搜尋結果 · 名稱完全相符 · 戰鬥力由高至低 · 僅顯示 50 級", searching: "正在搜尋官方角色資料",
      sortingCp: "正在確認戰鬥力並自動排序", cpPending: "確認中", noRecent: "沒有最近搜尋角色。",
      searchAll: "全部", searchElyos: "天族", searchAsmodian: "魔族", searchRaceFilter: "種族篩選",
      noResults: "找不到角色。", searchError: "尚未收到搜尋回應，請稍後重新搜尋。", invalidName: "請輸入角色名稱。",
      searchSlow: "搜尋時間較長，您可以搜尋其他角色名稱。",
      searchPending: "尚未收到其他資料，請稍後重新搜尋。",
      pageTitle: "NotMeter 角色資料", pageSubtitle: "裝備 · 靈魂刻印 · 魔石 · 技能", heading: "角色資料",
      headingDescription: "在同一畫面比較裝備選項、靈魂刻印與魔石。", back: "返回排名",
      loading: "正在載入官方角色資料", loadingSub: "正在確認各裝備的靈魂刻印與魔石。",
      loadingDetails: "正在快速載入裝備詳細選項",
      loadError: "無法載入角色資料", retry: "重試", overview: "總覽", stats: "屬性",
      equipment: "裝備", arcana: "阿爾卡納", skills: "技能", activeSkills: "技能", stigmaSkills: "烙印技能",
      passiveSkills: "被動技能",
      ranking: "排名", rankingEyebrow: "NOTMETER PUBLIC RANKING", rankingTitle: "區間 TOP 20",
      rankingNote: "依目前 PVE 裝備戰鬥力所屬的同職業 25K 區間，按首領顯示 TOP 20。一般副本採全期間 DPS 與本週 DPS、nDPS；惡夢採戰鬥時間。",
      rankingAllTime: "全部期間", rankingWeekly: "本週",
      rankingLoading: "正在確認公開排名。", rankingEmpty: "目前 PVE 裝備戰鬥力所屬的同職業 25K 區間，沒有公開暱稱的 TOP 20 紀錄。",
      rankingError: "無法載入排名資料。", rank: "名次", dungeon: "副本", boss: "首領", dps: "DPS",
      collection: "坐騎 · 翅膀 · 稱號", combatPower: "戰鬥力", itemLevel: "道具等級",
      updatedAt: "最近更新", refreshProfile: "更新資料", refreshingProfile: "更新中",
      refreshComplete: "已更新為最新資料。", refreshCooldown: "最近更新五分鐘後可再次更新。",
      refreshFailed: "官方資料更新失敗，將繼續顯示快取資料。",
      refreshPartial: "基本資料已更新，部分裝備屬性暫時無法載入。",
      legion: "軍團", none: "無", server: "伺服器", job: "職業", race: "種族", level: "等級",
      title: "稱號", coreStats: "主要屬性", divineStats: "主神屬性", generalStats: "一般·戰鬥屬性",
      generalStatsNote: "合計官方已裝備道具的選項、靈魂刻印與魔石。", equipmentNote: "同列比較基本選項、靈魂刻印與已鑲嵌魔石。",
      soulSummary: "靈魂刻印總覽", stoneSummary: "魔石總覽", basicOptions: "基本·追加選項",
      soulEngraving: "靈魂刻印", manastones: "魔石 · 神石", stoneTotal: "已裝備魔石合計",
      stoneTotalNote: "所有已裝備道具 · 傷害增幅以 100 = 1% 換算", emptyOption: "無可顯示選項",
      soulSkillTotal: "靈魂刻印技能合計", soulSkillTotalNote: "合計所有已裝備道具的相同技能等級",
      soulSkillLevel: "+{value}", equippedItems: "{value}件裝備",
      arcanaSkillTotal: "阿爾卡納技能提升合計", arcanaSkillTotalNote: "合計所有已裝備阿爾卡納的相同技能提升等級",
      arcanaCards: "{value}個阿爾卡納",
      gearTab: "裝備", accessoryTab: "飾品",
      acquired: "已學習", notAcquired: "未學習", equipped: "裝備中", ownedTitles: "持有稱號",
      mount: "坐騎", wing: "翅膀", wingSkin: "翅膀外觀", boards: " 個主神",
      unlocked: " 個節點開放", itemCount: "{value}個", itemCountPair: "{visible} / {total}個",
      statsDescription: "以遊戲中熟悉的配置，一覽主要屬性與主神屬性。",
      arcanaDescription: "依欄位順序顯示已裝備的阿爾卡納與強化數值。",
      skillsDescription: "快速比較目前技能等級。",
      exceedStage: "突破 {value}階段", stoneOriginal: "{count}個 · 原始 +{value}",
      stoneCount: "{count}個魔石",
      loadoutTitle: "裝備配置", loadoutNote: "比較最後確認的 PVE 與 PVP 裝備。",
      pveLoadout: "PVE", pvpLoadout: "PVP", currentLoadout: "目前", unavailableLoadout: "尚未收集",
      loadoutCapturedAt: "最後確認 {value}", unknownLoadout: "目前裝備無法判定為 PVE 或 PVP。",
      equipmentSnapshot: "裝備快照", equipmentSnapshotBusy: "正在建立圖片",
      equipmentSnapshotCopied: "圖片已複製到剪貼簿。",
      equipmentSnapshotDownloaded: "無法使用剪貼簿，已改為下載 PNG。",
      equipmentSnapshotFailed: "無法建立裝備快照。",
      equipmentSnapshotWaiting: "裝備詳細資料全部載入後即可使用。",
      skillSnapshot: "技能快照", skillSnapshotFailed: "無法建立技能快照。",
      arcanaSnapshot: "阿爾卡納快照", arcanaSnapshotFailed: "無法建立阿爾卡納快照。",
      characterSnapshotBusy: "正在建立圖片", characterSnapshotCopied: "圖片已複製到剪貼簿。",
      characterSnapshotDownloaded: "無法使用剪貼簿，已改為下載 PNG。",
      snapshotKicker: "NOTMETER · EQUIPMENT SNAPSHOT", snapshotSoulSkills: "靈魂刻印技能",
      snapshotSoulSkillsNote: "合計所有已裝備道具的相同技能等級",
      snapshotManastones: "已裝備魔石總數值", snapshotManastonesNote: "目前配置的已鑲嵌魔石合計",
      snapshotItemSoul: "刻印", snapshotItemStones: "魔石",
      snapshotSkillKicker: "NOTMETER · SKILL SNAPSHOT", snapshotSkillTotal: "總等級 {value}",
      snapshotSkillCount: "{value}個技能", snapshotSkillGrandTotal: "全部技能總等級",
      snapshotArcanaKicker: "NOTMETER · ARCANA SNAPSHOT", snapshotArcanaGrandTotal: "阿爾卡納技能總等級",
      snapshotArcanaSkills: "阿爾卡納技能總等級", snapshotArcanaSkillsNote: "合計所有已裝備卡片的相同技能提升等級",
      snapshotArcanaStats: "阿爾卡納屬性總合", snapshotArcanaStatsNote: "合計所有已裝備卡片的基本與強化數值",
      snapshotArcanaStatBreakdown: "基本 {base} + 強化 {extra}", snapshotArcanaStatCards: "{value}張卡片",
      snapshotFooter: "目前選擇的 {loadout} 配置 · AION2 官方公開資料",
      officialNote: "角色資料以 AION2 官方公開資料為準；依公開設定與更新時間，部分項目可能為空白。",
    },
  });

  globalThis.NotMeterI18n?.extend(COPY, "character");

  const refreshPartialCopy = {
    "ja-JP": "基本情報を更新しました。一部の装備オプションを取得できませんでした。",
    "de-DE": "Profil aktualisiert. Einige Ausrüstungsdetails fehlen.",
    "fr-FR": "Profil mis à jour. Certains détails d’équipement sont indisponibles.",
    "es-ES": "Perfil actualizado. Faltan algunos detalles del equipo.",
    "pt-BR": "Perfil atualizado. Faltam alguns detalhes do equipamento.",
    vi: "Đã cập nhật hồ sơ. Chưa tải được một số thuộc tính trang bị.",
    "ru-RU": "Профиль обновлён. Некоторые свойства снаряжения недоступны.",
  };
  for (const [locale, message] of Object.entries(refreshPartialCopy))
    if (COPY[locale]) COPY[locale].refreshPartial = message;

  const snapshotActions = {
    "ko": ["이미지 복사", "닫기", "자동 복사가 차단되었습니다. 이미지를 직접 복사하거나 PNG로 저장하세요.", "PNG 저장"],
    "en": ["Copy image", "Close", "Clipboard access is unavailable. Copy the image manually or save the PNG.", "Save PNG"],
    "zh-TW": ["複製圖片", "關閉", "無法使用剪貼簿。請手動複製圖片或儲存 PNG。", "儲存 PNG"],
    "ja-JP": ["画像をコピー", "閉じる", "クリップボードを使用できません。画像を手動でコピーするか、PNG で保存してください。", "PNG を保存"],
    "de-DE": ["Bild kopieren", "Schließen", "Kein Zugriff auf die Zwischenablage. Kopiere das Bild manuell oder speichere die PNG-Datei.", "PNG speichern"],
    "fr-FR": ["Copier l’image", "Fermer", "Le presse-papiers est inaccessible. Copiez l’image manuellement ou enregistrez le PNG.", "Enregistrer le PNG"],
    "es-ES": ["Copiar imagen", "Cerrar", "No se puede acceder al portapapeles. Copia la imagen manualmente o guarda el PNG.", "Guardar PNG"],
    "pt-BR": ["Copiar imagem", "Fechar", "A área de transferência está indisponível. Copie a imagem manualmente ou salve o PNG.", "Salvar PNG"],
    "ru-RU": ["Скопировать изображение", "Закрыть", "Буфер обмена недоступен. Скопируйте изображение вручную или сохраните PNG.", "Сохранить PNG"],
    "vi": ["Sao chép ảnh", "Đóng", "Không thể truy cập bộ nhớ tạm. Hãy sao chép ảnh thủ công hoặc lưu PNG.", "Lưu PNG"],
  };
  for (const [locale, [snapshotCopy, snapshotClose, snapshotCopyBlocked, snapshotSave]] of Object.entries(snapshotActions)) {
    Object.assign(COPY[locale] ||= {}, { snapshotCopy, snapshotClose, snapshotCopyBlocked, snapshotSave });
  }

  const searchScopeCopy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["캐릭터 검색 전용", "검색할 캐릭터의 지역", "글로벌"],
    en: ["Character search only", "Character region to search", "Global"],
    "zh-TW": ["僅用於角色搜尋", "角色搜尋地區", "全球"],
    "ja-JP": ["キャラクター検索専用", "検索するキャラクターの地域", "グローバル"],
    "de-DE": ["Nur für die Charaktersuche", "Region des gesuchten Charakters", "Global"],
    "fr-FR": ["Recherche de personnages uniquement", "Région du personnage recherché", "Global"],
    "es-ES": ["Solo para buscar personajes", "Región del personaje", "Global"],
    "pt-BR": ["Apenas para buscar personagens", "Região do personagem", "Global"],
    "ru-RU": ["Только для поиска персонажей", "Регион искомого персонажа", "Глобальный"],
  });
  for (const [locale, [searchScopeNote, searchScopeLabel, searchGlobalLabel]] of Object.entries(searchScopeCopy))
    Object.assign(COPY[locale] ||= {}, { searchScopeNote, searchScopeLabel, searchGlobalLabel });

  const serverPickerCopy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["서버 필터", "서버명 또는 초성 검색", "일치하는 서버가 없습니다.", "전체 서버로 검색", "서버 선택 닫기", "서버 {count}개", "서버를 몰라도 검색할 수 있어요. 선택한 지역의 전체 서버에서 45레벨 캐릭터를 찾습니다."],
    en: ["Server filter", "Search servers by name", "No matching servers.", "Search all servers", "Close server picker", "{count} servers", "No need to choose a server. Search level 45 characters across all servers in your selected region."],
    "zh-TW": ["伺服器篩選", "搜尋伺服器名稱", "沒有符合的伺服器。", "搜尋全部伺服器", "關閉伺服器選單", "{count} 個伺服器", "不必指定伺服器，即可搜尋所選地區全部伺服器的 45 級角色。"],
    "ja-JP": ["サーバー絞り込み", "サーバー名で検索", "一致するサーバーがありません。", "全サーバーを検索", "サーバー選択を閉じる", "{count} サーバー", "サーバーを選ばなくても検索できます。選択した地域の全サーバーからレベル45のキャラクターを検索します。"],
    "de-DE": ["Serverfilter", "Server nach Namen suchen", "Keine passenden Server.", "Alle Server durchsuchen", "Serverauswahl schließen", "{count} Server", "Du musst keinen Server auswählen. Suche Charaktere auf Stufe 45 auf allen Servern der gewählten Region."],
    "fr-FR": ["Filtre de serveur", "Rechercher un serveur par nom", "Aucun serveur correspondant.", "Rechercher sur tous les serveurs", "Fermer la sélection du serveur", "{count} serveurs", "Pas besoin de choisir un serveur. Recherchez les personnages de niveau 45 sur tous les serveurs de la région sélectionnée."],
    "es-ES": ["Filtro de servidor", "Buscar servidor por nombre", "No hay servidores coincidentes.", "Buscar en todos los servidores", "Cerrar selección de servidor", "{count} servidores", "No necesitas elegir un servidor. Busca personajes de nivel 45 en todos los servidores de la región seleccionada."],
    "pt-BR": ["Filtro de servidor", "Buscar servidor pelo nome", "Nenhum servidor correspondente.", "Buscar em todos os servidores", "Fechar seleção de servidor", "{count} servidores", "Não é preciso escolher um servidor. Busque personagens de nível 45 em todos os servidores da região selecionada."],
    "ru-RU": ["Фильтр серверов", "Поиск сервера по названию", "Подходящие серверы не найдены.", "Искать на всех серверах", "Закрыть выбор сервера", "Серверов: {count}", "Выбирать сервер необязательно. Поиск персонажей 45-го уровня охватывает все серверы выбранного региона."],
  });
  for (const [locale, values] of Object.entries(serverPickerCopy)) {
    Object.assign(COPY[locale] ||= {}, Object.fromEntries(
      ["serverFilter", "serverSearch", "serverNoMatch", "serverReset", "serverClose", "serverCount", "globalAllServersGuide"].map((key, index) => [key, values[index]])));
  }

  const globalRankingCopy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["Global · TOP 20", "전체 기간과 이번 주의 보스별 DPS 순위를 각각 표시합니다. 글로벌 전 지역의 동일 직업을 통합하며, CP 구간 없이 공개된 TOP 20 기록만 표시합니다.", "이 캐릭터는 해당 기간에 공개된 글로벌 TOP 20 기록이 없습니다.", "글로벌 랭킹을 준비 중입니다. 게시되면 표시됩니다.", "이번 주 글로벌 랭킹을 집계 중입니다. 새 랭킹이 게시되면 표시됩니다."],
    en: ["Global · TOP 20", "All-time and current-week DPS ranks are shown separately for each boss. Rankings include the same class across all Global regions, with no CP brackets. Only published TOP 20 records are shown.", "This character has no published Global TOP 20 records for this period.", "Global rankings are being prepared. Results will appear once published.", "This week’s Global rankings are being prepared. Results will appear once published."],
    "zh-TW": ["Global · TOP 20", "分別顯示各首領的歷史與本週 DPS 名次。合併全球服所有地區的同職業，不分 CP 區間，僅顯示已公布的 TOP 20 紀錄。", "此角色在此期間沒有已公布的全球服 TOP 20 紀錄。", "全球服排名準備中，公布後將顯示結果。", "本週全球服排名統計中，公布後將顯示結果。"],
    "ja-JP": ["Global · TOP 20", "全期間と今週のDPS順位をボス別に分けて表示します。グローバルの全地域の同クラスを対象に、CP帯で区分せず、公開済みのTOP 20の記録のみを表示します。", "このキャラクターには、この期間のグローバルTOP 20に公開済みの記録がありません。", "グローバルランキングを準備中です。公開されると結果が表示されます。", "今週のグローバルランキングを集計中です。公開されると結果が表示されます。"],
    "de-DE": ["Global · TOP 20", "DPS-Ränge pro Boss werden für den gesamten Zeitraum und die aktuelle Woche getrennt angezeigt. Die Ranglisten umfassen dieselbe Klasse aus allen globalen Regionen, ohne CP-Gruppen. Es werden nur veröffentlichte TOP-20-Ergebnisse angezeigt.", "Für diesen Charakter gibt es in diesem Zeitraum keine veröffentlichten globalen TOP-20-Ergebnisse.", "Die globalen Ranglisten werden vorbereitet. Die Ergebnisse erscheinen nach der Veröffentlichung.", "Die globalen Ranglisten dieser Woche werden vorbereitet. Die Ergebnisse erscheinen nach der Veröffentlichung."],
    "fr-FR": ["Global · TOP 20", "Les rangs DPS par boss sont présentés séparément pour toutes les périodes et pour la semaine en cours. Ils regroupent les joueurs de la même classe de toutes les régions mondiales, sans tranches de CP. Seuls les résultats publiés du TOP 20 sont affichés.", "Ce personnage n’a aucun résultat publié dans le TOP 20 mondial pour cette période.", "Le classement mondial est en cours de préparation. Les résultats apparaîtront après publication.", "Le classement mondial de cette semaine est en cours de préparation. Les résultats apparaîtront après publication."],
    "es-ES": ["Global · TOP 20", "Los puestos de DPS por jefe se muestran por separado para todo el historial y la semana actual. Incluyen la misma clase de todas las regiones globales, sin franjas de CP. Solo se muestran resultados publicados del TOP 20.", "Este personaje no tiene resultados publicados en el TOP 20 global para este período.", "Se está preparando la clasificación global. Los resultados aparecerán cuando se publiquen.", "Se está preparando la clasificación global de esta semana. Los resultados aparecerán cuando se publiquen."],
    "pt-BR": ["Global · TOP 20", "As posições de DPS por chefe são exibidas separadamente para todo o período e para a semana atual. Incluem a mesma classe de todas as regiões globais, sem faixas de CP. Apenas resultados publicados do TOP 20 são exibidos.", "Este personagem não tem resultados publicados no TOP 20 global neste período.", "O ranking global está sendo preparado. Os resultados aparecerão após a publicação.", "O ranking global desta semana está sendo preparado. Os resultados aparecerão após a publicação."],
    "ru-RU": ["Global · ТОП-20", "Места по DPS для каждого босса показаны отдельно за всё время и за текущую неделю. Учитываются игроки того же класса из всех глобальных регионов, без разделения по CP. Отображаются только опубликованные результаты ТОП-20.", "У этого персонажа нет опубликованных результатов в глобальном ТОП-20 за этот период.", "Глобальный рейтинг готовится. Результаты появятся после публикации.", "Глобальный рейтинг этой недели готовится. Результаты появятся после публикации."],
  });
  for (const [locale, [globalRankingTitle, globalRankingNote, globalRankingEmpty, globalRankingPending, globalRankingWeeklyPending]] of Object.entries(globalRankingCopy)) {
    Object.assign(COPY[locale] ||= {}, { globalRankingTitle, globalRankingNote, globalRankingEmpty, globalRankingPending, globalRankingWeeklyPending });
  }

  const rankingLayoutCopy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["랭킹 기록", "CP 구간", "현재 PVE 장비와 같은 직업 · 25K CP 구간의 TOP 20 기록입니다.", "일반 던전은 전체 기간 DPS · 이번 주 DPS·nDPS, 악몽은 처치시간 기준입니다.", "글로벌 전 지역의 동일 직업 TOP 20입니다. 전체 기간과 이번 주를 구분하며 CP 구간은 나누지 않습니다."],
    en: ["Ranking records", "CP bracket", "Top 20 for the same class and 25K CP bracket as your current PVE setup.", "Dungeons: all-time DPS / weekly DPS + nDPS. Nightmare: clear time.", "Top 20 for the same class across all Global regions, with no CP brackets. All-time and this week are shown separately."],
    "zh-TW": ["排名紀錄", "CP 區間", "目前 PVE 裝備所屬的同職業、25K CP 區間 TOP 20 紀錄。", "一般副本採全期間 DPS／本週 DPS、nDPS；惡夢採通關時間。", "合併全球服所有地區的同職業 TOP 20，不分 CP 區間。全期間與本週分開顯示。"],
    "ja-JP": ["ランキング記録", "CP帯", "現在のPVE装備と同じクラス・25K CP帯のTOP 20記録です。", "通常ダンジョンは全期間DPS・今週DPS／nDPS、悪夢は討伐時間を基準にしています。", "グローバル全地域の同クラスTOP 20です。CP帯は区分せず、全期間と今週を分けて表示します。"],
    "de-DE": ["Ranglisteneinträge", "CP-Bereich", "Top 20 derselben Klasse im 25K-CP-Bereich deiner aktuellen PvE-Ausrüstung.", "Dungeons: DPS für alle Zeiten / wöchentliche DPS und nDPS. Albtraum: Besiegungszeit.", "Top 20 derselben Klasse aus allen globalen Regionen, ohne CP-Bereiche. Alle Zeiten und diese Woche werden getrennt angezeigt."],
    "fr-FR": ["Résultats classés", "Tranche de CP", "Top 20 de la même classe et de la tranche de 25K CP de votre équipement JcE actuel.", "Donjons : DPS toutes périodes / DPS et nDPS hebdomadaires. Cauchemar : temps pour vaincre le boss.", "Top 20 de la même classe dans toutes les régions mondiales, sans tranches de CP. Toutes périodes et cette semaine sont présentées séparément."],
    "es-ES": ["Registros de clasificación", "Franja de CP", "Top 20 de la misma clase y franja de 25K CP que tu equipo JcE actual.", "Mazmorras: DPS histórico / DPS y nDPS semanales. Pesadilla: tiempo para derrotar al jefe.", "Top 20 de la misma clase en todas las regiones globales, sin franjas de CP. El historial y esta semana se muestran por separado."],
    "pt-BR": ["Registros do ranking", "Faixa de CP", "Top 20 da mesma classe e faixa de 25K CP do seu equipamento JxA atual.", "Masmorras: DPS de todo o período / DPS e nDPS semanais. Pesadelo: tempo para derrotar o chefe.", "Top 20 da mesma classe em todas as regiões globais, sem faixas de CP. Todo o período e esta semana são exibidos separadamente."],
    "ru-RU": ["Результаты в рейтинге", "Диапазон CP", "Топ-20 того же класса в диапазоне 25K CP вашего текущего PvE-снаряжения.", "Подземелья: DPS за всё время / DPS и nDPS за неделю. Кошмар: время победы над боссом.", "Топ-50 того же класса во всех глобальных регионах, без разделения по CP. Всё время и текущая неделя показаны отдельно."],
  });
  for (const [locale, values] of Object.entries(rankingLayoutCopy)) {
    Object.assign(COPY[locale] ||= {}, Object.fromEntries(
      ["rankingRecords", "rankingCpBracket", "rankingScopeNote", "rankingMetricNote", "rankingGlobalScopeNote"].map((key, index) => [key, values[index]])));
  }
  globalThis.NotMeterWeeklyRankerCopy?.(COPY);
  for (const [locale, value] of Object.entries((globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: "갱신 대기", en: "Awaiting update", "zh-TW": "等待更新", "ja-JP": "更新待ち",
    "de-DE": "Aktualisierung ausstehend", "fr-FR": "Mise à jour en attente", "es-ES": "Actualización pendiente",
    "pt-BR": "Aguardando atualização", "ru-RU": "Ожидание обновления",
  }))) COPY[locale].rankingAwaitingUpdate = value;

  const rankingPrivacyCopy = {
    "ko": [
      "닉네임 비공개 상태입니다.",
      "현재 반영된 랭킹 자료에서 닉네임이 비공개입니다. 공개 설정을 변경했다면 다음 통계 갱신 후 반영됩니다.",
      "등록된 랭킹이 없습니다.",
      "현재 표시 범위의 TOP 20 기록이 없습니다. 이 안내는 닉네임 비공개를 뜻하지 않습니다.",
      "닉네임 공개 여부를 확인하지 못했습니다.",
      "랭킹 자료의 공개 상태를 확인할 수 없어 표시를 보류했습니다. 잠시 후 다시 확인해 주세요."
    ],
    "en": [
      "This character’s name is private.",
      "The current rankings list this name as private. If you changed the visibility setting, it will appear after the next statistics update.",
      "No ranking records found.",
      "There are no TOP 20 records in the displayed scope. This does not mean the character’s name is private.",
      "Name visibility could not be confirmed.",
      "The ranking data does not provide a confirmed visibility status, so rankings are not displayed. Please check again later."
    ],
    "zh-TW": [
      "此角色的暱稱為不公開。",
      "目前排名資料中的暱稱為不公開。若已變更公開設定，將於下次統計更新後反映。",
      "沒有排名紀錄。",
      "目前顯示範圍內沒有 TOP 20 紀錄。這不代表暱稱設為不公開。",
      "無法確認暱稱公開狀態。",
      "無法確認排名資料的公開狀態，因此暫不顯示排名。請稍後再確認。"
    ],
    "ja-JP": [
      "キャラクター名は非公開です。",
      "現在のランキングデータでは名前が非公開になっています。公開設定を変更した場合は、次回の統計更新後に反映されます。",
      "ランキング記録がありません。",
      "現在の表示範囲に TOP 20 の記録がありません。名前が非公開であることを意味するものではありません。",
      "名前の公開状態を確認できませんでした。",
      "ランキングデータの公開状態を確認できないため、表示を保留しています。しばらくしてから再度ご確認ください。"
    ],
    "de-DE": [
      "Der Charaktername ist privat.",
      "In den aktuellen Ranglistendaten ist der Name privat. Änderungen der Sichtbarkeit werden nach der nächsten Statistikaktualisierung übernommen.",
      "Keine Ranglisteneinträge gefunden.",
      "Im angezeigten Bereich gibt es keine TOP-20-Einträge. Das bedeutet nicht, dass der Charaktername privat ist.",
      "Die Namenssichtbarkeit konnte nicht bestätigt werden.",
      "Die Ranglistendaten enthalten keinen bestätigten Sichtbarkeitsstatus. Deshalb werden keine Platzierungen angezeigt. Bitte versuche es später erneut."
    ],
    "fr-FR": [
      "Le nom de ce personnage est privé.",
      "Le nom est privé dans les données actuelles du classement. Si vous avez modifié sa visibilité, le changement sera pris en compte à la prochaine mise à jour des statistiques.",
      "Aucun classement enregistré.",
      "Aucun résultat dans le TOP 20 pour le périmètre affiché. Cela ne signifie pas que le nom du personnage est privé.",
      "La visibilité du nom n’a pas pu être confirmée.",
      "Les données ne permettent pas de confirmer la visibilité du nom ; les classements ne sont donc pas affichés. Veuillez réessayer plus tard."
    ],
    "es-ES": [
      "El nombre del personaje es privado.",
      "En los datos actuales de clasificación, el nombre es privado. Si has cambiado su visibilidad, se reflejará tras la próxima actualización de estadísticas.",
      "No se han encontrado registros de clasificación.",
      "No hay registros del TOP 20 en el ámbito mostrado. Esto no significa que el nombre del personaje sea privado.",
      "No se ha podido confirmar la visibilidad del nombre.",
      "Los datos no permiten confirmar la visibilidad del nombre, por lo que no se muestran clasificaciones. Vuelve a comprobarlo más tarde."
    ],
    "pt-BR": [
      "O nome deste personagem é privado.",
      "Nos dados atuais do ranking, o nome é privado. Se você alterou a visibilidade, a mudança aparecerá após a próxima atualização das estatísticas.",
      "Nenhum registro de ranking encontrado.",
      "Não há registros no TOP 20 no escopo exibido. Isso não significa que o nome do personagem seja privado.",
      "Não foi possível confirmar a visibilidade do nome.",
      "Os dados do ranking não confirmam a visibilidade do nome, por isso as posições não são exibidas. Confira novamente mais tarde."
    ],
    "ru-RU": [
      "Имя персонажа скрыто.",
      "В текущих данных рейтинга имя скрыто. Если вы изменили видимость, изменение появится после следующего обновления статистики.",
      "Записей в рейтинге нет.",
      "В отображаемом диапазоне нет записей ТОП-20. Это не означает, что имя персонажа скрыто.",
      "Не удалось подтвердить видимость имени.",
      "Данные рейтинга не позволяют подтвердить видимость имени, поэтому позиции не отображаются. Проверьте ещё раз позже."
    ],
    "vi": [
      "Tên nhân vật đang ở chế độ riêng tư.",
      "Trong dữ liệu xếp hạng hiện tại, tên đang ở chế độ riêng tư. Nếu đã đổi thiết lập hiển thị, thay đổi sẽ được áp dụng sau lần cập nhật thống kê tiếp theo.",
      "Không tìm thấy bản ghi xếp hạng.",
      "Không có bản ghi TOP 20 trong phạm vi đang hiển thị. Điều này không có nghĩa là tên nhân vật đang ở chế độ riêng tư.",
      "Không thể xác nhận trạng thái công khai tên.",
      "Dữ liệu xếp hạng chưa xác nhận trạng thái công khai tên nên thứ hạng chưa được hiển thị. Vui lòng kiểm tra lại sau."
    ]
  };
  const rankingPrivacyKeys = ["rankingPrivate", "rankingPrivateNote", "rankingNoRecords", "rankingNoRecordsNote",
    "rankingUnconfirmed", "rankingUnconfirmedNote"];
  for (const [locale, values] of Object.entries(rankingPrivacyCopy))
    Object.assign(COPY[locale] ||= {}, Object.fromEntries(rankingPrivacyKeys.map((key, index) => [key, values[index]])));

  let homepageServerId = "";
  const state = {
    locale: readLocale(), searchRegion: readSearchRegion(readLocale()), searchResults: [], searchRace: "all", searchComplete: true,
    searchRequest: 0, searchTask: null, searchKey: "", profile: null, profileLoad: null, profileRequest: 0,
    profileKey: "", profileLoadKey: "", profileRenderSignature: "", profileRefreshPending: false,
    profileClockOffset: 0, profileRetryAt: 0,
    globalRegion: readGlobalRegion(), globalServerId: "", globalServers: [], globalServersLoaded: "", globalServersLoading: "", globalServersError: false, globalServersRequest: 0,
    globalServerQuery: "", globalServerRace: "all",
    rankingKey: "", rankingStatus: "idle", rankingRows: [], rankingAvailability: null, rankingLoad: null, rankingPeriod: "weekly",
    traits: { status: "idle", row: null, flags: new Map(), load: null },
    skillBuilds: null,
    activeLoadout: null, activeEquipmentTab: "gear",
    officialNameCatalog: null, officialNameCatalogLoad: null, koreanNamesByTraditionalChinese: null,
    englishNameCatalog: null, englishNameCatalogLoad: null,
  };
  const elements = {};

  document.addEventListener("DOMContentLoaded", () => {
    bindElements();
    bindEvents();
    applyCopy();
    if (isCharacterView()) void ensureOfficialNameCatalog().then(refreshLocalizedContent);
    if (isCharacterView()) activate();
    window.addEventListener("notmeter-global-ranking-change", () => {
      if (!isCharacterView() || currentOfficialRegion() !== "ww" || !state.profile ||
          globalThis.NotMeterGlobalRanking?.state.loading) return;
      const section = document.getElementById("character-rankings");
      if (!section) return;
      state.rankingStatus = "idle";
      section.replaceWith(renderCharacterRankings(state.profile));
    });
  });

  function bindElements() {
    for (const id of [
      "character-search-form", "character-search-input", "character-search-submit",
      "character-search-kicker", "character-search-title", "character-search-description",
      "character-search-scope-note",
      "character-search-regions", "character-search-region-label", "character-search-region-note",
      "character-global-filters", "character-global-region", "character-global-server",
      "character-global-region-label", "character-global-server-label", "character-global-retry",
      "character-global-server-value", "character-global-server-reset", "character-server-picker",
      "character-server-query", "character-server-close", "character-server-races",
      "character-server-all", "character-server-options", "character-server-status",
      "character-search-popover", "character-search-popover-title", "character-search-status",
      "character-search-results", "character-search-race-filters", "character-surface", "character-page-title",
      "character-page-description", "character-back-button", "character-loading-state",
      "character-error-state", "character-error-title", "character-error-message",
      "character-retry-button", "character-profile-content",
    ]) elements[id] = document.getElementById(id);
  }

  function bindEvents() {
    elements["character-global-server"]?.addEventListener("click", () => setServerPickerOpen(elements["character-server-picker"].hidden));
    elements["character-global-server-reset"]?.addEventListener("click", () => selectGlobalServer(""));
    elements["character-server-close"]?.addEventListener("click", () => setServerPickerOpen(false, true));
    elements["character-server-all"]?.addEventListener("click", () => selectGlobalServer(""));
    elements["character-server-query"]?.addEventListener("input", event => {
      state.globalServerQuery = event.target.value;
      renderServerOptions();
    });
    elements["character-server-races"]?.addEventListener("click", event => {
      const button = event.target.closest("[data-server-race]");
      if (!button) return;
      state.globalServerRace = button.dataset.serverRace;
      renderServerOptions();
    });
    elements["character-server-picker"]?.addEventListener("keydown", handleServerPickerKey);
    elements["character-server-picker"]?.addEventListener("focusout", event => {
      if (event.relatedTarget && !event.currentTarget.closest(".character-server-field").contains(event.relatedTarget)) setServerPickerOpen(false);
    });
    window.addEventListener?.("resize", positionServerPicker);
    window.visualViewport?.addEventListener("resize", positionServerPicker);
    elements["character-global-retry"]?.addEventListener("click", () => void loadGlobalServers(true));
    elements["character-search-regions"]?.addEventListener("change", event => {
      const input = event.target.closest("[data-character-region]");
      if (!input?.checked) return;
      if (input.dataset.characterGlobalRegion) selectGlobalSearchRegion(input.dataset.characterGlobalRegion);
      else selectSearchRegion(input.dataset.characterRegion);
    });
    elements["character-search-form"]?.addEventListener("submit", event => {
      event.preventDefault();
      void search(elements["character-search-input"].value);
    });
    elements["character-search-input"]?.addEventListener("focus", () => {
      setServerPickerOpen(false);
      const query = elements["character-search-input"].value.trim();
      if (query && state.searchResults.length) renderSearchRows(state.searchResults, false);
      else if (!state.searchTask) renderRecent();
      setPopover(true);
      void ensureOfficialNameCatalog().then(refreshLocalizedContent);
    });
    elements["character-search-input"]?.addEventListener("input", () => {
      cancelSearch();
      state.searchKey = "";
      state.searchResults = [];
      state.searchComplete = true;
      renderRecent();
    });
    elements["character-search-race-filters"]?.addEventListener("click", event => {
      const button = event.target.closest("[data-search-race]");
      if (!button) return;
      state.searchRace = button.dataset.searchRace || "all";
      renderSearchRows(state.searchResults, false);
    });
    elements["character-retry-button"]?.addEventListener("click", () => activate(true));
    document.addEventListener("pointerdown", event => {
      if (!event.target.closest("#global-character-search, #homepage-redesign")) setPopover(false);
      if (!event.target.closest(".character-server-field")) setServerPickerOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") setPopover(false);
    });
  }

  function applyCopy() {
    const copy = currentCopy();
    document.getElementById("global-character-search")?.setAttribute("aria-label", copy.searchTitle);
    const searchLabel = document.querySelector('label[for="character-search-input"]');
    if (searchLabel) searchLabel.textContent = copy.placeholder;
    if (elements["character-search-kicker"]) elements["character-search-kicker"].textContent = copy.searchKicker;
    if (elements["character-search-title"]) elements["character-search-title"].textContent = copy.searchTitle;
    if (elements["character-search-scope-note"]) elements["character-search-scope-note"].textContent = copy.searchScopeNote;
    if (elements["character-search-description"]) elements["character-search-description"].textContent = copy.searchDescription;
    elements["character-search-input"]?.setAttribute("placeholder", copy.placeholder);
    if (elements["character-search-submit"]) elements["character-search-submit"].textContent = copy.search;
    renderSearchRegion();
    const raceFilters = elements["character-search-race-filters"];
    if (raceFilters) {
      raceFilters.setAttribute("aria-label", copy.searchRaceFilter);
      const labels = { all: copy.searchAll, elyos: copy.searchElyos, asmodian: copy.searchAsmodian };
      for (const button of raceFilters.querySelectorAll("[data-search-race]")) {
        button.textContent = labels[button.dataset.searchRace] || copy.searchAll;
      }
    }
    if (elements["character-page-title"]) elements["character-page-title"].textContent = copy.heading;
    if (elements["character-page-description"]) elements["character-page-description"].textContent = copy.headingDescription;
    const backLabel = elements["character-back-button"]?.querySelector("span:last-child");
    if (backLabel) backLabel.textContent = copy.back;
    if (elements["character-error-title"]) elements["character-error-title"].textContent = copy.loadError;
    if (elements["character-retry-button"]) elements["character-retry-button"].textContent = copy.retry;
    const loading = elements["character-loading-state"];
    if (loading) {
      const strong = loading.querySelector("strong");
      const span = loading.querySelector("span");
      if (strong) strong.textContent = copy.loading;
      if (span) span.textContent = copy.loadingSub;
    }
    refreshLocalizedContent();
  }

  function cancelSearch() {
    state.searchRequest += 1;
    state.searchTask?.controller.abort();
    state.searchTask = null;
    elements["character-search-results"]?.setAttribute("aria-busy", "false");
  }

  async function search(rawName) {
    const name = String(rawName || "").trim();
    const copy = currentCopy();
    const region = searchOfficialRegion();
    const globalRegion = state.globalRegion;
    const sessionKey = searchSessionKey(name, region, globalRegion);
    if (state.searchTask?.key === sessionKey) {
      setPopover(true);
      return;
    }
    cancelSearch();
    if (!name) {
      renderMessage(copy.invalidName);
      setPopover(true);
      return;
    }
    elements["character-search-popover-title"].textContent = region === "ww" ? copy.globalResults : copy.results;
    elements["character-search-status"].textContent = copy.searching;
    state.searchRace = "all";
    state.searchComplete = true;
    state.searchResults = [];
    const requestId = state.searchRequest;
    const task = { key: sessionKey, controller: new AbortController() };
    state.searchTask = task;
    state.searchKey = sessionKey;
    elements["character-search-results"].setAttribute("aria-busy", "true");
    setRaceFiltersVisible(true);
    renderLoadingRows();
    setPopover(true);
    const sessionPayload = readSessionPayload(sessionKey, SEARCH_SESSION_TTL_MS);
    if (sessionPayload) applySearchPayload(sessionPayload, region, globalRegion);
    const slowTimer = window.setTimeout(() => {
      if (requestId === state.searchRequest && !state.searchResults.length) {
        elements["character-search-status"].textContent = currentCopy().searchSlow;
      }
    }, 4_000);
    try {
      const data = await fetchCharacterJson(
        `/search?name=${encodeURIComponent(name)}&region=${region}&lang=${officialLanguage(region)}${globalRegionQuery(region, globalRegion)}&fast=1`,
        { signal: task.controller.signal, requestTimeoutMs: SEARCH_REQUEST_TIMEOUT_MS, timeoutMs: SEARCH_TOTAL_TIMEOUT_MS });
      if (requestId !== state.searchRequest) return;
      window.clearTimeout(slowTimer);
      const preserveCompleteSession = sessionPayload?.results?.length > 0 && sessionPayload.complete !== false && data?.complete === false;
      if (!preserveCompleteSession) {
        writeSessionPayload(sessionKey, data);
        applySearchPayload(data, region, globalRegion);
      }
      if (data?.complete === false) {
        await pollSearchResults(name, region, requestId, globalRegion);
      }
    } catch {
      if (requestId !== state.searchRequest) return;
      if (state.searchResults.length) {
        elements["character-search-status"].textContent = currentCopy().searchPending;
        return;
      }
      setRaceFiltersVisible(false);
      elements["character-search-status"].textContent = copy.searchError;
      renderMessage(copy.searchError);
    } finally {
      window.clearTimeout(slowTimer);
      if (requestId === state.searchRequest) {
        state.searchTask = null;
        elements["character-search-results"].setAttribute("aria-busy", "false");
      }
    }
  }

  function applySearchPayload(data, region = searchOfficialRegion(), globalRegion = state.globalRegion) {
    state.searchComplete = data?.complete !== false;
    state.searchResults = Array.isArray(data?.results)
      ? data.results.filter(item => region !== "ww" || Number(item.level) === 45)
        .map(item => ({ ...item, region, globalRegion: region === "ww" ? globalRegion : "" })).sort((a, b) =>
        Number(b.combatPower) - Number(a.combatPower) ||
        String(a.name || "").localeCompare(String(b.name || ""), "ko"))
      : [];
    renderSearchRows(state.searchResults, false);
  }

  async function pollSearchResults(name, region, requestId, globalRegion) {
    const signal = state.searchTask.controller.signal;
    const deadline = Date.now() + SEARCH_POLL_TIMEOUT_MS;
    let failures = 0;
    for (let attempt = 0; requestId === state.searchRequest && Date.now() < deadline; attempt += 1) {
      await waitForCharacterDelay(Math.min(attempt < 4 ? 1_500 : 3_000, deadline - Date.now()), signal);
      if (requestId !== state.searchRequest) return;
      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      try {
        const data = await fetchCharacterJson(
          `/search?name=${encodeURIComponent(name)}&region=${region}&lang=${officialLanguage(region)}${globalRegionQuery(region, globalRegion)}&fast=1&_=${Date.now()}`,
          { cache: "no-store", signal, requestTimeoutMs: SEARCH_REQUEST_TIMEOUT_MS,
            timeoutMs: Math.min(SEARCH_TOTAL_TIMEOUT_MS, remaining) },
        );
        if (requestId !== state.searchRequest) return;
        const preserveCompletePayload = state.searchComplete && state.searchResults.length > 0 && data?.complete === false;
        if (!preserveCompletePayload) {
          writeSessionPayload(searchSessionKey(name, region, globalRegion), data);
          applySearchPayload(data, region, globalRegion);
        }
        failures = 0;
        if (data?.complete !== false) return;
      } catch {
        if (requestId !== state.searchRequest) return;
        if (++failures >= 2) break;
      }
    }
    if (requestId !== state.searchRequest) return;
    elements["character-search-status"].textContent = currentCopy().searchPending;
    if (!state.searchResults.length) renderMessage(currentCopy().searchPending);
  }

  function renderRecent() {
    const copy = currentCopy();
    elements["character-search-popover-title"].textContent = copy.saved;
    elements["character-search-status"].textContent = copy.recentGuide;
    setRaceFiltersVisible(false);
    const query = elements["character-search-popover"].slot === "character-results"
      ? elements["character-search-input"].value.trim().toLocaleLowerCase() : "";
    return renderSavedRows(query);
  }

  function renderSavedRows(query = "") {
    const container = elements["character-search-results"];
    container.replaceChildren();
    const region = searchOfficialRegion();
    const matches = item => matchesSearchScope(item, region) &&
      (!query || String(item.name || "").toLocaleLowerCase().includes(query));
    const favorites = readFavorites().filter(matches);
    const favoriteKeys = new Set(favorites.map(characterKey));
    const recent = readRecent().filter(item => matches(item) && !favoriteKeys.has(characterKey(item)));
    if (!favorites.length && !recent.length) {
      if (!query) renderMessage(currentCopy().noRecent);
      return false;
    }
    appendSavedGroup(container, currentCopy().favorites, favorites, "favorite");
    appendSavedGroup(container, currentCopy().recent, recent, "recent");
    return true;
  }

  function appendSavedGroup(container, title, rows, context) {
    if (!rows.length) return;
    const heading = node("div", "character-search-group-head");
    if (elements["character-search-popover"].slot === "character-results") heading.append(characterRankingIcon(context));
    heading.append(textNode("strong", title), textNode("span", formatNumber(rows.length)));
    container.append(heading);
    for (const item of rows) container.append(createSearchRow(item, context));
  }

  function renderSearchRows(rows, recent) {
    const container = elements["character-search-results"];
    container.replaceChildren();
    const serverId = homepageServerId || (searchOfficialRegion() === "ww" ? state.globalServerId : "");
    const serverRows = serverId ? rows.filter(item => Number(item.serverId) === Number(serverId)) : rows;
    const filteredRows = recent || state.searchRace === "all"
      ? serverRows
      : serverRows.filter(item => state.searchRace === "elyos"
        ? /(?:천족|天族|Elyos)/i.test(String(item.raceName || ""))
        : /(?:마족|魔族|Asmodian)/i.test(String(item.raceName || "")));
    if (!recent) {
      elements["character-search-popover-title"].textContent = searchOfficialRegion() === "ww"
        ? currentCopy().globalResults : currentCopy().results;
      const count = state.searchRace === "all"
        ? formatCopy("itemCount", { value: formatNumber(filteredRows.length) })
        : formatCopy("itemCountPair", {
          visible: formatNumber(filteredRows.length), total: formatNumber(rows.length),
        });
      elements["character-search-status"].textContent = state.searchComplete
        ? count
        : `${count} · ${currentCopy().sortingCp}`;
      for (const button of elements["character-search-race-filters"]?.querySelectorAll("[data-search-race]") || []) {
        button.setAttribute("aria-pressed", String(button.dataset.searchRace === state.searchRace));
      }
    }
    if (!filteredRows.length) {
      renderMessage(recent ? currentCopy().noRecent : currentCopy().noResults);
      if (!recent && state.globalServerId && rows.length && !serverRows.length) {
        const reset = textNode("button", currentCopy().serverReset, "character-search-clear-server");
        reset.type = "button";
        reset.addEventListener("click", () => selectGlobalServer(""));
        container.append(reset);
      }
      return;
    }
    for (const item of filteredRows) container.append(createSearchRow(item, "search"));
  }

  function setRaceFiltersVisible(visible) {
    if (elements["character-search-race-filters"]) {
      elements["character-search-race-filters"].hidden = !visible;
    }
  }

  function createSearchRow(item, context = "search") {
    const shared = elements["character-search-popover"].slot === "character-results";
    const row = node("div", "character-search-row");
    const button = node("button", "character-search-open");
    button.type = "button";
    const avatar = node("span", "character-search-avatar");
    avatar.append(createImage(item.profileImage || "./assets/notmeter-icon.png", ""));
    const identity = node("span", "character-search-name");
    const serverName = characterServerName(item) || String(item.serverId || "—");
    const nameLine = node("span", "character-search-name-line");
    nameLine.append(textNode("strong", item.name || "—"));
    const cp = node("strong", shared ? "character-search-cp" : "character-search-cp cp-badge");
    const hasCp = Number(item.combatPower) > 0;
    if (!hasCp) cp.classList.add("is-pending");
    cp.title = hasCp ? `${formatNumber(item.combatPower)} CP` : currentCopy().sortingCp;
    cp.append(createImage("./assets/combat-power.png", ""),
      textNode("span", hasCp ? formatCompactCombatPower(item.combatPower) : currentCopy().cpPending));
    if (!shared) nameLine.append(cp);
    const meta = textNode("span", `${serverName} · ${localizeOfficialText(item.raceName) || "—"}`, "character-search-meta");
    identity.append(nameLine, meta);
    const job = node("span", "character-search-job");
    const jobName = localizeOfficialText(item.className) || "—";
    job.append(createImage(jobIcon(item.className), ""), textNode("span", jobName));
    button.title = [item.name, meta.textContent, jobName].join(" · ");
    button.append(avatar, identity, job);
    if (shared) button.append(cp);
    button.addEventListener("click", () => openCharacter(item));
    const actions = node("span", "character-search-actions");
    const favorite = node("button", "character-search-action character-favorite-button");
    const favoriteActive = context === "search" ? isFavorite(item) : context === "favorite";
    favorite.type = "button";
    if (shared) favorite.append(characterRankingIcon("favorite"));
    else favorite.textContent = favoriteActive ? "★" : "☆";
    favorite.title = favoriteActive ? currentCopy().removeFavorite : currentCopy().addFavorite;
    favorite.setAttribute("aria-label", favorite.title);
    favorite.setAttribute("aria-pressed", String(favoriteActive));
    favorite.addEventListener("click", event => {
      event.stopPropagation();
      toggleFavorite(item);
      if (context === "search") renderSearchRows(state.searchResults, false);
      else renderRecent();
    });
    actions.append(favorite);
    if (context === "recent") {
      const remove = node("button", "character-search-action character-recent-delete");
      remove.type = "button";
      if (shared) remove.append(characterRankingIcon("close"));
      else remove.textContent = "×";
      remove.title = currentCopy().deleteRecent;
      remove.setAttribute("aria-label", remove.title);
      remove.addEventListener("click", event => {
        event.stopPropagation();
        const position = removeRecent(item);
        renderRecent();
        if (shared && position >= 0) showRecentUndo(item, position);
      });
      actions.append(remove);
    }
    row.append(button, actions);
    return row;
  }

  function renderLoadingRows() {
    const container = elements["character-search-results"];
    container.replaceChildren();
    const row = node("div", "character-search-empty");
    row.append(node("div", "spinner"), textNode("p", currentCopy().searching));
    container.append(row);
  }

  function renderMessage(message) {
    elements["character-search-results"].replaceChildren(textNode("div", message, "character-search-empty"));
  }

  function openCharacter(item) {
    saveRecent(item);
    const url = new URL("./", window.location.href);
    url.searchParams.set("view", "character");
    url.searchParams.set("serverId", String(item.serverId));
    url.searchParams.set("characterId", item.characterId);
    url.searchParams.set("name", item.name || "");
    const region = normalizeOfficialRegion(item.region);
    if (region !== "kr") url.searchParams.set("region", region);
    if (region === "ww") url.searchParams.set("globalRegion", normalizeGlobalRegion(item.globalRegion));
    if (globalThis.NotMeterAdRoutes?.isHome()) url.searchParams.set("nm_from", "home-character");
    window.location.assign(url.href);
  }

  function activate(force = false) {
    const params = new URLSearchParams(window.location.search);
    const serverId = Number(params.get("serverId"));
    const characterId = params.get("characterId") || "";
    const name = String(params.get("name") || "").trim();
    if (!characterId && serverId > 0 && name) {
      void resolveLinkedCharacter(name, serverId);
      return;
    }
    void loadProfile(force, false);
  }

  const rankingPortraits = new Map();
  let nextPortraitRequest = 0;
  const waitingPortraits = new Map();
  let portraitIndex;
  let portraitRefresh = 0;
  const canIndexPortraits = () => globalThis.crypto?.subtle && typeof globalThis.AbortSignal?.timeout === "function";
  if (canIndexPortraits() && [null, "", "ranking", "class-top10"].includes(new URLSearchParams(window.location.search).get("view")))
    void loadPortraitIndex();

  function loadPortraitIndex() {
    if (portraitIndex && Date.now() < portraitRefresh) return portraitIndex;
    portraitRefresh = Date.now() + SEARCH_SESSION_TTL_MS;
    portraitIndex = fetch("./data/class-top10-portraits.json", {
      cache: "no-cache", credentials: "omit", signal: AbortSignal.timeout(1500),
    }).then(response => {
      if (!response.ok) throw Error("No portrait index");
      return response.json();
    }).catch(() => {
      portraitRefresh = Date.now() + 30_000;
      return null;
    });
    return portraitIndex;
  }

  async function indexedPortrait(key, game, serverId) {
    const [index, hash] = await Promise.all([
      loadPortraitIndex(), crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
    ]);
    const digest = Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2, "0")).join("");
    const entry = index?.[digest];
    if (!Array.isArray(entry) || typeof entry[0] !== "string" || !/^\d{1,24}$/.test(entry[0]) ||
        !Number.isSafeInteger(entry[1]) || Date.now() - entry[1] > 24 * 3600_000) return "";
    return "https://profileimg.plaync.com/game_profile_images/" + game + "/images?gameServerKey=" + serverId + "&charKey=" + entry[0];
  }

  async function rankingPortrait(href, { signal, current, prefetch = false, selected }) {
    if (!href || signal.aborted) return "";
    const params = new URL(href, window.location.href).searchParams;
    const region = currentOfficialRegion(params);
    const globalRegion = region === "ww" ? currentGlobalRegion(params) : "";
    const serverId = Number(params.get("serverId"));
    const name = String(params.get("name") || "").trim().normalize("NFC");
    const id = params.get("characterId") || "";
    if (!name || /[*＊]/u.test(name) || !Number.isSafeInteger(serverId) || serverId <= 0 ||
        (region === "ww" && !globalRegion)) return "";
    const key = JSON.stringify([region, globalRegion, serverId, name, id]);
    const cached = rankingPortraits.get(key);
    if (cached?.until > Date.now()) return cached.src;
    const game = { kr: "aion2", tw: "aion2_tw", ww: "aion2global" }[region];
    function matchImage(data) {
      if (!Array.isArray(data?.results)) return "";
      const match = data.results.find(row => Number(row?.serverId) === serverId &&
        String(row.name || "").trim().normalize("NFC").toLowerCase() === name.toLowerCase() &&
        (!id || row.characterId === id));
      if (!match?.profileImage || match.nameHidden === true) return "";
      try {
        const url = new URL(match.profileImage);
        if (url.origin === "https://profileimg.plaync.com" && !url.username && !url.password &&
            url.pathname === `/game_profile_images/${game}/images` &&
            Number(url.searchParams.get("gameServerKey")) === serverId && url.searchParams.get("charKey")) return url.href;
      } catch {}
      return "";
    }
    const session = readSessionPayload(searchSessionKey(name, region, globalRegion), SEARCH_SESSION_TTL_MS);
    let src = matchImage(session);
    if (!src && canIndexPortraits()) src = await indexedPortrait(key, game, serverId).catch(() => "");
    if (signal.aborted || (current && !current())) return "";
    if (!src) {
      const language = region === "ww" ? "en-US" : region === "tw" ? "zh" : "ko";
      const path = `/search?name=${encodeURIComponent(name)}&region=${region}&lang=${language}${globalRegionQuery(region, globalRegion)}&fast=1`;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          while (nextPortraitRequest > Date.now()) {
            const ready = waitForCharacterDelay(nextPortraitRequest - Date.now(), signal);
            if (selected) waitingPortraits.set(selected, ready);
            try { await ready; } finally { waitingPortraits.delete(selected); }
            if (selected && !selected()) {
              for (const [visible, slot] of waitingPortraits) {
                if (visible()) { await slot.catch(() => {}); break; }
              }
            }
          }
          if (signal.aborted || (current && !current())) return "";
          nextPortraitRequest = Date.now() + 450;
          src = matchImage(await fetchCharacterJson(path, { signal, portrait: true, prefetch: selected ? !selected() : prefetch, timeoutMs: SEARCH_REQUEST_TIMEOUT_MS }));
          break;
        } catch (error) {
          if (signal.aborted || error?.status !== 429) return "";
          const delay = Math.max(1000, Number(error.retryAfterMs) || 0);
          nextPortraitRequest = Math.max(nextPortraitRequest, Date.now() + delay);
          if (attempt === 1) return "";
        }
      }
    }
    if (signal.aborted) return "";
    if (rankingPortraits.size >= 128) rankingPortraits.delete(rankingPortraits.keys().next().value);
    rankingPortraits.set(key, { src, until: Date.now() + (src ? SEARCH_SESSION_TTL_MS : 30_000) });
    return src;
  }

  async function resolveLinkedCharacter(name, serverId) {
    const requestId = ++state.profileRequest;
    const original = window.location.search;
    const current = () => state.profileRequest === requestId && window.location.search === original;
    showProfileState("loading");
    try {
      const region = currentOfficialRegion();
      const globalRegion = currentGlobalRegion();
      const path = `/search?name=${encodeURIComponent(name)}&region=${region}&lang=${officialLanguage(region)}${globalRegionQuery(region, globalRegion)}&fast=1`;
      const normalizedName = name.normalize("NFC").toLocaleLowerCase();
      const deadline = Date.now() + SEARCH_POLL_TIMEOUT_MS;
      for (let attempt = 0; current() && Date.now() < deadline; attempt++) {
        const data = await fetchCharacterJson(path + (attempt ? "&_=" + Date.now() : ""), {
          cache: "no-store", requestTimeoutMs: SEARCH_REQUEST_TIMEOUT_MS,
          timeoutMs: Math.min(SEARCH_TOTAL_TIMEOUT_MS, deadline - Date.now()),
        });
        if (!current()) return;
        const candidates = Array.isArray(data.results) ? data.results : [];
        const match = candidates.find(item => item?.characterId && Number(item.serverId) === Number(serverId) &&
          String(item.name || "").normalize("NFC").toLocaleLowerCase() === normalizedName);
        if (match) {
          const url = new URL(window.location.href);
          url.searchParams.set("characterId", String(match.characterId));
          url.searchParams.set("name", String(match.name));
          window.history.replaceState({}, "", url.href);
          return loadProfile(true, false);
        }
        if (data.complete !== false) throw new Error(currentCopy().noResults);
        await waitForCharacterDelay(attempt < 4 ? 1500 : 3000);
      }
      if (current()) showProfileState("error", currentCopy().searchPending);
    } catch (error) {
      if (current()) showProfileState("error", error?.message || currentCopy().loadError);
    }
  }

  function matchesProfile(data, serverId, characterId) {
    const profile = data?.info?.profile;
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) return false;
    if (profile.serverId != null && Number(profile.serverId) !== serverId) return false;
    if (!profile.characterId || profile.characterId === characterId) return true;
    try { return decodeURIComponent(profile.characterId) === decodeURIComponent(characterId); }
    catch { return false; }
  }

  function currentProfileKey(params, serverId, characterId) {
    return [characterRegionKey(currentOfficialRegion(params), currentGlobalRegion(params)), serverId, characterId].join(":");
  }
  async function loadProfile(force, refreshOfficial) {
    const params = new URLSearchParams(window.location.search);
    const serverId = Number(params.get("serverId"));
    const characterId = params.get("characterId") || "";
    const region = currentOfficialRegion(params);
    const globalRegion = currentGlobalRegion(params);
    if (!serverId || !characterId) {
      showProfileState("error", currentCopy().invalidName);
      return;
    }
    const sessionKey = profileSessionKey(region, serverId, characterId, globalRegion);
    if (state.profileLoad && !force && state.profileLoadKey === sessionKey) return state.profileLoad;
    state.profileLoadKey = sessionKey;
    const retained = state.profileKey === currentProfileKey(params, serverId, characterId);
    const termsReady = loadProfileTerms();
    const stored = !force && readSessionPayload(sessionKey, PROFILE_SESSION_TTL_MS);
    const sessionPayload = matchesProfile(stored, serverId, characterId) ? stored : null;
    if (sessionPayload) void termsReady.then(() => {
      if (requestId === state.profileRequest && !retained) applyProfilePayload(sessionPayload, params, serverId, characterId);
    });
    if (!retained && !sessionPayload) showProfileState("loading");
    const requestId = ++state.profileRequest;
    let previousFetchedAt = retained ? state.profile?.fetchedAt : null;
    let automatic = false;
    let serverTimed = false;
    let retryAt = 0;
    let nextRequestAt = 0;
    let awaitingCompletion = false;
    const clockKey = sessionKey + ":clock";
    state.profileClockOffset = Number(readSessionPayload(clockKey, PROFILE_COOLDOWN_MS)) || 0;
    state.profileRetryAt = 0;
    state.profileRefreshPending = refreshOfficial;
    state.profileDetailsUnavailable = false;
    const path = `/profile?serverId=${encodeURIComponent(serverId)}&characterId=${encodeURIComponent(characterId)}&region=${region}&lang=${officialLanguage(region)}${globalRegionQuery(region, globalRegion)}`;
    function onHeaders(headers) {
      if (requestId !== state.profileRequest) return;
      const now = Date.now();
      nextRequestAt = now + PROFILE_REQUEST_GAP_MS;
      const serverTime = Date.parse(headers.get("Date"));
      if (Number.isFinite(serverTime)) {
        serverTimed = true;
        state.profileClockOffset = serverTime - now;
      }
      const available = Number(headers.get("X-NotMeter-Refresh-Available-At"));
      const after = Number(headers.get("Retry-After"));
      retryAt = Math.max(available > 0 ? (available + 1) * 1000 - state.profileClockOffset : 0,
        after > 0 ? now + after * 1000 : 0);
    }
    function acceptProfile(data) {
      if (!matchesProfile(data, serverId, characterId)) {
        throw Object.assign(new Error(currentCopy().loadError), { status: 502 });
      }
      if (state.profileKey === currentProfileKey(params, serverId, characterId) && keepProfile(state.profile, data)) return;
      if ((refreshOfficial || automatic) && data?.complete !== false && state.profile?.complete !== false &&
          Date.parse(data?.fetchedAt) <= Date.parse(previousFetchedAt)) return;
      if (refreshOfficial && state.activeLoadout && state.profile?.fetchedAt === previousFetchedAt) {
        state.activeLoadout = null;
        state.profileRenderSignature = "";
      }
      writeProfileSessionPayload(sessionKey, data);
      applyProfilePayload(data, params, serverId, characterId);
    }
    async function requestProfile(official, deadline) {
      const data = await fetchCharacterJson(path + (official ? "&refresh=1" : "&fast=1"), {
        cache: "no-store", onHeaders, profileRefresh: official,
        timeoutMs: Math.max(1, deadline - Date.now()),
      });
      await termsReady;
      if (requestId !== state.profileRequest) return false;
      if (!official && state.profileKey === currentProfileKey(params, serverId, characterId) &&
          state.profile?.complete !== false && Date.parse(state.profile?.fetchedAt) > Date.parse(data?.fetchedAt)) return true;
      acceptProfile(data);
      if (data?.complete === false) {
        awaitingCompletion = true;
        return pollProfile(params, region, serverId, characterId, requestId, acceptProfile, onHeaders, deadline);
      }
      return true;
    }
    async function loadRequestedProfile(official) {
      const previousTime = Date.parse(previousFetchedAt);
      const wasPartial = state.profile?.complete === false;
      const deadline = Date.now() + 130_000;
      if (official && nextRequestAt > Date.now()) await waitForCharacterDelay(nextRequestAt - Date.now());
      for (let attempt = 0; ; attempt++) {
        if (requestId !== state.profileRequest || !isCharacterView()) return false;
        retryAt = 0;
        awaitingCompletion = false;
        let loaded = null;
        let failure;
        try {
          loaded = await requestProfile(official, deadline);
        } catch (error) {
          if (!isTransientCharacterError(error)) throw error;
          failure = error;
          retryAt = Math.max(retryAt, Date.now() + (error.retryAfterMs || 0));
        }
        if (loaded === false || requestId !== state.profileRequest) return false;
        if (loaded && !official) return true;
        const current = Date.parse(state.profile?.fetchedAt);
        if (loaded && Number.isFinite(current) && (!Number.isFinite(previousTime) || current > previousTime ||
            (wasPartial && current === previousTime && state.profile?.complete !== false))) return true;
        if (automatic && loaded && !retryAt && !awaitingCompletion) return false;
        const delay = Math.max(PROFILE_RETRY_DELAYS_MS[attempt] || 0, retryAt - Date.now());
        if (attempt >= PROFILE_RETRY_DELAYS_MS.length || Date.now() + delay >= deadline || !isCharacterView()) {
          if (failure) throw failure;
          return false;
        }
        state.profileRetryAt = Date.now() + delay;
        const refresh = state.profileKey === currentProfileKey(params, serverId, characterId) &&
          elements["character-profile-content"]?.querySelector(".character-profile-refresh");
        if (refresh) {
          state.profileRefreshPending = true;
          updateProfileRefresh(refresh);
        }
        await new Promise(resolve => window.setTimeout(resolve, delay));
        if (requestId !== state.profileRequest || !isCharacterView()) return false;
        state.profileRetryAt = 0;
        if (refresh?.isConnected) updateProfileRefresh(refresh);
      }
    }
    state.profileLoad = loadRequestedProfile(refreshOfficial).then(async loaded => {
      if (!loaded || requestId !== state.profileRequest) return loaded;
      if (!refreshOfficial) {
        const age = Date.now() - Date.parse(state.profile?.fetchedAt);
        if (!isCharacterView() || state.profile?.complete === false ||
            !Number.isFinite(age) || age < PROFILE_REVALIDATE_MS) return loaded;
        previousFetchedAt = state.profile.fetchedAt;
        const attemptKey = sessionKey + ":revalidate";
        if (readSessionPayload(attemptKey, PROFILE_COOLDOWN_MS) === previousFetchedAt) return loaded;
        writeSessionPayload(attemptKey, previousFetchedAt);
        automatic = true;
        state.profileRefreshPending = true;
        const refresh = elements["character-profile-content"]?.querySelector(".character-profile-refresh");
        if (refresh) updateProfileRefresh(refresh);
        return loadRequestedProfile(true);
      }
      return loaded;
    }).catch(error => {
      if (requestId !== state.profileRequest) return false;
      if (state.profileKey === currentProfileKey(params, serverId, characterId)) showProfileState("content");
      else showProfileState("error", error?.message || currentCopy().loadError);
      return false;
    }).then(succeeded => {
      if (requestId !== state.profileRequest) return false;
      state.profileRefreshPending = false;
      state.profileRetryAt = 0;
      state.profileLoad = null;
      if (succeeded && (refreshOfficial || automatic) && !serverTimed) {
        const offset = Date.parse(state.profile?.fetchedAt) - Date.now();
        if (Math.abs(offset) < PROFILE_COOLDOWN_MS) {
          state.profileClockOffset = offset;
          writeSessionPayload(clockKey, offset);
        }
      }
      if (state.profileKey === currentProfileKey(params, serverId, characterId)) {
        const refresh = elements["character-profile-content"]?.querySelector(".character-profile-refresh");
        const partial = state.profile?.complete === false && (!refreshOfficial || state.profile.fetchedAt !== previousFetchedAt);
        const copy = currentCopy();
        if (refresh) updateProfileRefresh(refresh, succeeded ? "" : partial ? copy.refreshPartial : copy.refreshFailed);
      }
      return succeeded;
    });
    return state.profileLoad;
  }

  async function pollProfile(params, region, serverId, characterId, requestId, acceptProfile, onHeaders, requestDeadline) {
    const globalRegion = currentGlobalRegion(params);
    const deadline = Math.min(requestDeadline, Date.now() + 110_000);
    let unchanged = 0;
    let retryAfterMs = 0;
    for (let attempt = 0; attempt < 90 && Date.now() < deadline && requestId === state.profileRequest; attempt += 1) {
      const delay = Math.max(retryAfterMs, unchanged >= 4 ? Math.min(6000, unchanged * 700) : attempt < 6 ? 600 : 1250);
      if (Date.now() + delay >= deadline) break;
      await new Promise(resolve => window.setTimeout(resolve, delay));
      if (requestId !== state.profileRequest || !isCharacterView()) return false;
      if (Date.now() >= deadline) break;
      retryAfterMs = 0;
      try {
        const data = await fetchCharacterJson(
          `/profile?serverId=${encodeURIComponent(serverId)}&characterId=${encodeURIComponent(characterId)}&region=${region}&lang=${officialLanguage(region)}${globalRegionQuery(region, globalRegion)}&fast=1&_=${Date.now()}`,
          { cache: "no-store", timeoutMs: Math.min(12_000, deadline - Date.now()), requestTimeoutMs: 5500, profilePoll: true, onHeaders },
        );
        if (requestId !== state.profileRequest) return;
        if (keepProfile(state.profile, data) ||
            (data?.complete === false && state.profile?.complete === false &&
             profilePayloadSignature(data, characterId) === profilePayloadSignature(state.profile, characterId))) {
          unchanged++;
          continue;
        }
        unchanged = 0;
        acceptProfile(data);
        if (data?.complete !== false) return true;
      } catch (error) {
        if (!isTransientCharacterError(error)) break;
        retryAfterMs = error.retryAfterMs || (error.status === 429 ? 3000 : 0);
        unchanged++;
      }
    }
    if (requestId === state.profileRequest) {
      state.profileDetailsUnavailable = true;
      if (state.profile?.complete === false) {
        for (const pending of elements["character-profile-content"].querySelectorAll(".equipment-pending")) {
          pending.setAttribute("aria-busy", "false");
        }
      }
    }
    return false;
  }

  function applyProfilePayload(data, params, serverId, characterId) {
    const key = currentProfileKey(params, serverId, characterId);
    if (state.profileKey === key && keepProfile(state.profile, data)) {
      showProfileState("content");
      return;
    }
    if (state.profileKey && state.profileKey !== key) {
      state.activeLoadout = null;
      state.activeEquipmentTab = "gear";
    } else if (state.activeLoadout && state.activeLoadout === normalizeLoadoutType(state.profile?.currentLoadoutType) &&
               state.activeLoadout !== normalizeLoadoutType(data?.currentLoadoutType)) {
      state.activeLoadout = null;
    }
    const renderSignature = [key, state.locale, profilePayloadSignature(data, characterId)].join("|");
    state.profileKey = key;
    state.profile = data;
    const profile = data?.info?.profile || {};
    saveRecent({
      characterId,
      name: profile.characterName || params.get("name") || "",
      serverId: profile.serverId || serverId,
      serverName: profile.serverName || "",
      className: profile.className || "",
      raceName: profile.raceName || "",
      level: profile.characterLevel || 0,
      combatPower: profile.combatPower || 0,
      profileImage: profile.profileImage || "",
      region: currentOfficialRegion(params),
      globalRegion: currentGlobalRegion(params),
    });
    if (renderSignature !== state.profileRenderSignature) {
      state.profileRenderSignature = renderSignature;
      renderProfile(data);
    }
    showProfileState("content");
  }

  function showProfileState(name, message = "") {
    elements["character-loading-state"].hidden = name !== "loading";
    elements["character-error-state"].hidden = name !== "error";
    elements["character-profile-content"].hidden = name !== "content";
    if (message) elements["character-error-message"].textContent = message;
  }

  function renderProfile(data) {
    const copy = currentCopy();
    const content = elements["character-profile-content"];
    const loadoutView = resolveLoadoutView(data);
    const visibleData = loadoutView.data;
    const info = visibleData?.info || {};
    const profile = info.profile || {};
    const statList = Array.isArray(info.stat?.statList) ? info.stat.statList : [];
    const allEquipment = Array.isArray(visibleData?.equipment?.equipment?.equipmentList)
      ? visibleData.equipment.equipment.equipmentList : [];
    const itemDetails = visibleData?.itemDetails || {};
    const regularEquipment = allEquipment.filter(item => !String(item.slotPosName).startsWith("Arcana"));
    const arcana = allEquipment.filter(item => String(item.slotPosName).startsWith("Arcana"));
    const itemLevel = statList.find(item => item.type === "ItemLevel")?.value || 0;

    document.title = `${profile.characterName || copy.heading} · NotMeter`;
    const hero = renderHero(profile, itemLevel, visibleData?.equipment?.petwing || {}, info.title || {},
      visibleData === data ? data?.fetchedAt : loadoutView.capturedAt, visibleData?.complete !== false, visibleData !== data);
    ensureCharacterBuilds(data);
    // Ranking selections are the fallback when no submitted build exists.
    const rankings = renderCharacterRankings(data);
    const inspected = content.querySelector(".equipment-inspector[open]");
    const restoreSlot = inspected?.dataset.profileKey === state.profileKey ? inspected.dataset.slot : null;
    const equipment = renderEquipment(regularEquipment, itemDetails, data, loadoutView.type);
    const tabs = [
      { key: "equipment", label: copy.equipment, content: equipment },
      { key: "skills", label: copy.skills, content: renderSkills(visibleData?.equipment?.skill?.skillList || [], profile, loadoutView.type, allEquipment, itemDetails),
        activate() {
          state.traitsRequestedKey = state.rankingKey;
          if (!state.traits.load && state.rankingStatus === "ready") startCharacterTraitsLoad(state.rankingKey);
        } },
      ...(globalThis.NotMeterDaevanion ? [{ key: "daevanion",
        label: globalThis.NotMeterDaevanion.title(state.locale, currentOfficialRegion()),
        content: globalThis.NotMeterDaevanion.create({
          profile: data?.info?.profile || {}, boards: data?.info?.daevanion?.boardList || [],
          skills: data?.equipment?.skill?.skillList || [], locale: state.locale,
          jobIcon: jobIcon(data?.info?.profile?.className),
          region: currentOfficialRegion(), globalRegion: currentGlobalRegion(),
          request: fetchCharacterJson, translate: localizeOfficialText,
        }),
      }] : []),
      { key: "stats", label: copy.stats, content: renderStats(statList) },
      { key: "arcana", label: copy.arcana, content: renderArcana(arcana, itemDetails) },
      ...(globalThis.NotMeterCharacterSettings ? [{ key: "notmeter-settings", label: globalThis.NotMeterCharacterSettings.copy(state.locale).title,
        content: globalThis.NotMeterCharacterSettings.create({ locale: state.locale, gallery: true,
          owner: { name: profile?.characterName, job: canonicalJobName(profile?.className),
            server: currentOfficialRegion() === "ww" ? globalServerName(profile) : characterServerName(profile) },
          identity: globalThis.NotMeterCharacterBuilds.identity(data?.info?.profile, new URLSearchParams(window.location.search), currentOfficialRegion()) }) }] : []),
    ];
    content.replaceChildren();
    content.append(
      hero, rankings,
      globalThis.NotMeterCharacterTabs?.create(tabs, copy.heading) || renderSectionFallback(tabs),
    );
    if (restoreSlot && equipment.offsetWidth) {
      const trigger = Array.from(equipment.querySelectorAll(".equipment-list:not([hidden]) .equipment-identity"))
        .find(button => button.dataset.slot === restoreSlot);
      trigger?.click();
    }
  }

  function resolveLoadoutView(data) {
    if (currentOfficialRegion() === "ww") return { type: null, data };
    const currentType = normalizeLoadoutType(data?.currentLoadoutType);
    const loadouts = data?.loadouts && typeof data.loadouts === "object" ? data.loadouts : {};
    let selectedType = normalizeLoadoutType(state.activeLoadout);
    if (!selectedType || (selectedType !== currentType && !loadouts[selectedType])) {
      selectedType = currentType;
    }
    state.activeLoadout = selectedType;

    const snapshot = selectedType && selectedType !== currentType ? loadouts[selectedType] : null;
    if (!snapshot) return { type: selectedType, data };

    const rootInfo = data?.info || {};
    return {
      type: selectedType,
      capturedAt: snapshot.capturedAt,
      data: {
        ...data,
        fetchedAt: snapshot.capturedAt || data?.fetchedAt,
        info: {
          ...rootInfo,
          profile: snapshot.profile || rootInfo.profile || {},
          stat: snapshot.stat || rootInfo.stat || {},
        },
        equipment: snapshot.equipment || {},
        itemDetails: snapshot.itemDetails || {},
        complete: true,
      },
    };
  }

  function normalizeLoadoutType(value) {
    const normalized = String(value || "").trim().toUpperCase();
    return normalized === "PVE" || normalized === "PVP" ? normalized : null;
  }

  function renderCompactLoadoutSelector(data, selectedType) {
    const copy = currentCopy();
    const currentType = normalizeLoadoutType(data?.currentLoadoutType);
    const loadouts = data?.loadouts && typeof data.loadouts === "object" ? data.loadouts : {};
    const selector = node("div", "equipment-loadout-tabs");
    selector.setAttribute("aria-label", copy.loadoutTitle);
    for (const type of ["PVE", "PVP"]) {
      const available = type === currentType || Boolean(loadouts[type]);
      const button = node("button", `equipment-loadout-tab loadout-${type.toLowerCase()}`);
      button.type = "button";
      button.disabled = !available;
      button.textContent = type === "PVE" ? copy.pveLoadout : copy.pvpLoadout;
      button.setAttribute("aria-pressed", String(type === selectedType));
      if (type === selectedType) button.classList.add("selected");
      if (type === currentType) button.dataset.current = "true";
      if (!available) button.title = copy.unavailableLoadout;
      if (available) button.addEventListener("click", () => switchEquipmentLoadout(type));
      selector.append(button);
    }
    return selector;
  }

  function switchEquipmentLoadout(type) {
    const scrollTop = window.scrollY;
    state.activeLoadout = type;
    renderProfile(state.profile);
    window.requestAnimationFrame(() => window.scrollTo(0, scrollTop));
  }

  function isKanonCharacter(profile = state.profile?.info?.profile) {
    const params = new URLSearchParams(window.location.search);
    return globalThis.NotMeterCharacterCombat.matches(profile, params,
      currentOfficialRegion(params), currentGlobalRegion(params));
  }

  function renderCharacterSocialLinks(profile) {
    const params = new URLSearchParams(window.location.search);
    const isAionLab = currentOfficialRegion(params) === "kr" &&
      Number(profile?.serverId || params.get("serverId")) === 1001 &&
      ["sGRa94iGhTg4WN-TNJIdgS-Q1gcyFVV-3IW-c7E7Zxc=", "sGRa94iGhTg4WN-TNJIdgdgOKDYODjP7XBDhqy0BRgI="]
        .includes(String(profile?.characterId || params.get("characterId") || ""));
    const isChallenger = currentOfficialRegion(params) === "kr" &&
      Number(profile?.serverId || params.get("serverId")) === 2005 &&
      String(profile?.characterId || params.get("characterId") || "") === "z46-AlUPOaCdB5-wBu_izgz_oMpL9VSiUh-b-Tb3R_s=";
    const isEuIsraphel = currentOfficialRegion(params) === "ww" && currentGlobalRegion(params) === "eu" &&
      Number(profile?.serverId || params.get("serverId")) === 2301;
    const characterId = String(profile?.characterId || params.get("characterId") || "");
    const isGigawhale = isEuIsraphel &&
      ["v4Uu7rIiKZtz7NuZdGuv7OKVSJSSHF5SJgHa1oLXCiE=", "v4Uu7rIiKZtz7NuZdGuv7Hunttfuo02pLY1aTfnVsUM="].includes(characterId);
    const isKrix = isEuIsraphel && characterId === "v4Uu7rIiKZtz7NuZdGuv7Pqjp2iZGxbp1d9JrsnILvQ=";
    const isHwades = isEuIsraphel && characterId === "v4Uu7rIiKZtz7NuZdGuv7NwKk30mcy5zV3etVQ_DOgs=";
    if (!isKanonCharacter(profile) && !isGigawhale && !isAionLab && !isChallenger && !isKrix && !isHwades) return [];

    const socials = [
      { type: "twitch", title: "Kanonxo · Twitch", href: "https://www.twitch.tv/kanonxo",
        path: "M11.571 4.714h1.715v5.143h-1.715zm4.715 0H18v5.143h-1.714zM6 0 1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" },
      { type: "discord", title: "Kanonxo · Discord", href: "https://discord.gg/1hp",
        path: "M19.5 5.34A17.2 17.2 0 0 0 15.44 4l-.5 1.02a15.7 15.7 0 0 0-5.86 0L8.56 4A17.4 17.4 0 0 0 4.5 5.35C1.93 9.12 1.23 12.8 1.58 16.43a16.5 16.5 0 0 0 4.98 2.52l1.2-1.64a10.8 10.8 0 0 1-1.9-.92l.47-.36c3.67 1.7 7.65 1.7 11.27 0l.48.36c-.61.36-1.25.67-1.91.92l1.2 1.64a16.4 16.4 0 0 0 4.98-2.52c.42-4.2-.72-7.84-2.85-11.09ZM8.87 14.22c-1.1 0-2.01-1.01-2.01-2.25s.89-2.26 2.01-2.26c1.13 0 2.03 1.02 2.01 2.26 0 1.24-.89 2.25-2.01 2.25Zm6.26 0c-1.1 0-2.01-1.01-2.01-2.25s.89-2.26 2.01-2.26c1.13 0 2.03 1.02 2.01 2.26 0 1.24-.88 2.25-2.01 2.25Z" },
      { type: "youtube", title: "Kanonxo · YouTube", href: "https://www.youtube.com/@KanonXO",
        path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.121 2.136c1.872.505 9.377.505 9.377.505s7.505 0 9.376-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" },
    ];
    const links = isGigawhale
      ? [{ ...socials.find(social => social.type === "youtube"), title: "gigawhale1337 · YouTube", href: "https://www.youtube.com/@gigawhale1337" }]
      : isAionLab
        ? [{ ...socials.find(social => social.type === "youtube"), title: "아이온연구소 · YouTube", href: "https://www.youtube.com/@%EC%95%84%EC%9D%B4%EC%98%A8%EC%97%B0%EA%B5%AC%EC%86%8C" }]
        : isChallenger
          ? [{ ...socials.find(social => social.type === "youtube"), title: `${profile?.characterName || params.get("name") || "챌린저"} · YouTube`, href: "https://www.youtube.com/channel/UCRN3yaTPCnO0o4d1HkDkDBw" }]
          : isKrix
            ? [
                { ...socials.find(social => social.type === "twitch"), title: "Krix · Twitch", href: "https://www.twitch.tv/krixew" },
                { ...socials.find(social => social.type === "youtube"), title: "Krix · YouTube", href: "https://www.youtube.com/@KrixDomi" },
              ]
            : isHwades
              ? [{ ...socials.find(social => social.type === "twitch"), title: "Hwades · Twitch", href: "https://www.twitch.tv/hwades" }]
              : socials;
    return links.map(social => {
      const link = node("a", `character-social-link character-${social.type}-link`);
      link.href = social.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.title = social.title;
      link.setAttribute("aria-label", link.title);
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      icon.setAttribute("focusable", "false");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", social.path);
      icon.append(path);
      link.append(icon);
      return link;
    });
  }

  function renderHero(profile, itemLevel, petwing, titles, fetchedAt, profileComplete, saved = false) {
    const copy = currentCopy();
    const hero = node("section", "character-hero");
    const avatar = node("div", "character-profile-avatar");
    avatar.append(createImage(profile.profileImage || jobIcon(profile.className), profile.characterName || ""));
    const portrait = node("div", "character-hero-portrait");
    portrait.append(avatar, renderProfileRefresh(fetchedAt, profileComplete, saved));
    const copyBox = node("div", "character-hero-copy");
    const identity = node("div", "character-hero-identity");
    const appearanceTitle = window.NotMeterCharacterTitles?.create(profile, currentOfficialRegion(), state.locale);
    if (appearanceTitle) identity.append(appearanceTitle);
    const nameRow = node("div", "character-hero-name");
    const heroJobIcon = createImage(jobIcon(profile.className), "");
    heroJobIcon.className = "character-hero-job-icon";
    const name = textNode("h3", profile.characterName || "—");
    const socialLinks = renderCharacterSocialLinks(profile);
    if (socialLinks.length) {
      const linkedName = node("div", "character-linked-name");
      const links = node("span", "character-social-links");
      links.append(...socialLinks);
      linkedName.append(name, links);
      nameRow.append(heroJobIcon, linkedName);
    } else nameRow.append(heroJobIcon, name);
    const meta = node("div", "character-hero-meta");
    for (const [label, value] of [
      [copy.server, characterServerName({ ...profile, region: currentOfficialRegion(), globalRegion: currentGlobalRegion() })],
      [copy.legion, profile.regionName || copy.none], [copy.level, profile.characterLevel],
    ]) {
      const item = node("span");
      item.append(document.createTextNode(`${label} `), textNode("b", String(value || "—")));
      meta.append(item);
    }
    identity.append(nameRow, meta);
    const equippedItems = [
      [copy.mount, localizeOfficialText(petwing?.pet?.name) || copy.none,
        petwing?.pet?.level ? `Lv.${petwing.pet.level}` : "", ""],
      [copy.wing, localizeOfficialText(petwing?.wing?.name) || copy.none,
        petwing?.wing?.enchantLevel ? `+${petwing.wing.enchantLevel}` : "", ""],
    ];
    const titleOrder = { Attack: 0, Defense: 1, Etc: 2 };
    const equippedTitles = (Array.isArray(titles?.titleList) ? titles.titleList.slice() : [])
      .sort((left, right) => (titleOrder[left.equipCategory] ?? 9) - (titleOrder[right.equipCategory] ?? 9));
    for (const title of equippedTitles) {
      const options = (Array.isArray(title.equipStatList) ? title.equipStatList : [])
        .map(item => localizeEffect(item.desc)).filter(Boolean).join(" · ");
      equippedItems.push([
        `${copy.equipped} ${copy.title} · ${titleCategoryLabel(title.equipCategory)}`,
        localizeOfficialText(title.name) || copy.none,
        "",
        options,
      ]);
    }
    if (!equippedTitles.length) equippedItems.push([`${copy.equipped} ${copy.title}`, copy.none, "", ""]);
    const collection = node("div", "character-equipped-collection");
    const rides = node("div", "character-hero-rides");
    const equipped = node("div", "character-hero-titles");
    for (const [index, [label, value, suffix, detail]] of equippedItems.entries()) {
      const isTitle = index >= 2;
      const item = node("span", `character-equipped-item${isTitle ? " character-equipped-title-item" : ""}${index === 2 ? " title-row-start" : ""}`);
      item.append(textNode("small", label), textNode("strong", value));
      if (suffix) item.append(textNode("em", suffix));
      if (detail) item.append(textNode("i", detail));
      (isTitle ? equipped : rides).append(item);
    }
    collection.append(rides, equipped);
    const cp = node("div", "character-cp-card");
    const cpValue = node("span", "character-profile-cp-badge");
    cpValue.title = `${formatNumber(profile.combatPower)} CP`;
    cpValue.append(createImage("./assets/combat-power.png", ""),
      textNode("strong", formatCompactCombatPower(profile.combatPower)));
    const cpInfo = node("small");
    cpInfo.append(textNode("span", `${formatNumber(profile.combatPower)} CP`),
      textNode("span", `${copy.itemLevel} ${formatNumber(itemLevel)}`));
    cp.append(textNode("span", copy.combatPower), cpValue, cpInfo);
    copyBox.append(identity, cp, collection);
    hero.append(portrait, copyBox);
    return hero;
  }

  const profileClockLabels = {
    ko: ["방금", "{age} 갱신", "{age} 저장", "{time} 후 가능"],
    en: ["just now", "Updated {age}", "Saved {age}", "Retry in {time}"],
    "zh-TW": ["剛剛", "{age}更新", "{age}儲存", "{time} 後可更新"],
    "ja-JP": ["たった今", "{age}に更新", "{age}に保存", "あと {time}"],
    "de-DE": ["gerade eben", "Aktualisiert {age}", "Gespeichert {age}", "In {time}"],
    "fr-FR": ["à l’instant", "Mis à jour {age}", "Enregistré {age}", "Dans {time}"],
    "es-ES": ["ahora mismo", "Actualizado {age}", "Guardado {age}", "En {time}"],
    "pt-BR": ["agora", "Atualizado {age}", "Salvo {age}", "Em {time}"],
    "ru-RU": ["только что", "Обновлено {age}", "Сохранено {age}", "Через {time}"],
    vi: ["vừa xong", "Cập nhật {age}", "Đã lưu {age}", "Sau {time}"],
  };
  const profileRetryLabels = {
    ko: "자동 재시도", en: "Auto retry", "zh-TW": "自動重試", "ja-JP": "自動再試行",
    "de-DE": "Autom. Versuch", "fr-FR": "Nouvel essai", "es-ES": "Reintento",
    "pt-BR": "Nova tentativa", "ru-RU": "Автоповтор", vi: "Tự động thử lại",
  };
  let profileRefreshTimer;

  function profileClockText(fetchedAt, now, saved) {
    const locale = state.locale;
    const at = Date.parse(fetchedAt);
    if (!Number.isFinite(at)) return { age: currentCopy().updatedAt, stamp: "—" };
    const time = new Date(at);
    const [justNow, updated, captured] = profileClockLabels[locale] || profileClockLabels.en;
    const minutes = Math.floor((now - at) / 60_000);
    const [unit, step] = minutes >= 1440 ? ["day", 1440] : minutes >= 60 ? ["hour", 60] : ["minute", 1];
    const relative = minutes < 1 ? justNow :
      new Intl.RelativeTimeFormat(locale).format(-Math.floor(minutes / step), unit);
    const today = time.toDateString() === new Date(now).toDateString();
    const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(time);
    const stamp = today && locale === "ko" ? `오늘 ${clock}` : today ? clock :
      new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(time);
    const age = at - now > 60_000 ? currentCopy().updatedAt : (saved ? captured : updated).replace("{age}", relative);
    return { age, stamp };
  }

  function updateProfileRefresh(refresh, error = "") {
    window.clearTimeout(profileRefreshTimer);
    const copy = currentCopy();
    const { fetchedAt, complete, saved } = refresh.dataset;
    const now = Date.now() + state.profileClockOffset;
    const ageMs = now - Date.parse(state.profile?.fetchedAt);
    const retryMs = state.profileRetryAt - Date.now();
    const pending = state.profileRefreshPending;
    const waiting = !pending && !error && complete === "true" && state.profile?.complete !== false &&
      ageMs > -1000 && ageMs < PROFILE_COOLDOWN_MS;
    const { age, stamp } = profileClockText(fetchedAt, now, saved === "true");
    const status = refresh.querySelector("strong");
    const time = refresh.querySelector("time");
    const button = refresh.querySelector("button");
    const note = refresh.querySelector("small");
    const label = pending ? copy.refreshingProfile : age;
    if (status.textContent !== label) status.textContent = label;
    if (time.textContent !== stamp) time.textContent = stamp;
    note.textContent = pending && retryMs > 0
      ? (profileRetryLabels[state.locale] || profileRetryLabels.en) + " · " + Math.ceil(retryMs / 1000) + (state.locale === "ko" ? "초" : "s")
      : error || (complete === "false" ? copy.loadingDetails : "");
    note.hidden = !note.textContent;
    refresh.dataset.state = pending ? "pending" : error ? "error" : waiting ? "cooldown" : "ready";
    button.disabled = Boolean(pending || waiting);
    if (waiting) {
      const left = Math.ceil((PROFILE_COOLDOWN_MS - Math.max(0, ageMs)) / 1000);
      const minutes = Math.floor(left / 60);
      const seconds = String(left % 60).padStart(2, "0");
      const remaining = state.locale === "ko" ? `${minutes ? minutes + "분 " : ""}${seconds}초` : `${minutes}:${seconds}`;
      button.textContent = (profileClockLabels[state.locale] || profileClockLabels.en)[3].replace("{time}", remaining);
      button.title = copy.refreshCooldown;
    } else {
      button.textContent = pending ? copy.refreshingProfile : error ? copy.retry : copy.refreshProfile;
      button.title = button.textContent;
    }
    if (pending && retryMs > 0) {
      profileRefreshTimer = window.setTimeout(() => {
        if (refresh.isConnected) updateProfileRefresh(refresh);
      }, Math.min(1000, retryMs));
    }
    if (pending || !fetchedAt && !waiting) return;
    const interval = waiting ? 1000 : 60_000;
    const delta = waiting ? (ageMs < 0 ? 1000 + ageMs : ageMs) : now - Date.parse(fetchedAt);
    if (!Number.isFinite(delta)) return;
    profileRefreshTimer = window.setTimeout(() => {
      if (refresh.isConnected) updateProfileRefresh(refresh, error);
    }, interval - Math.max(0, delta) % interval);
  }

  function renderProfileRefresh(fetchedAt, profileComplete, saved) {
    const refresh = node("div", "character-profile-refresh");
    refresh.dataset.fetchedAt = fetchedAt || "";
    refresh.dataset.complete = String(profileComplete);
    refresh.dataset.saved = String(saved);
    const refreshStatus = node("span");
    refreshStatus.setAttribute("role", "status");
    const time = node("time");
    if (Number.isFinite(Date.parse(fetchedAt))) {
      time.dateTime = fetchedAt;
      time.title = formatDateTime(fetchedAt);
    }
    refreshStatus.append(node("strong"), time);
    const note = node("small");
    note.setAttribute("role", "status");
    const refreshButton = node("button", "character-profile-refresh-button");
    refreshButton.type = "button";
    refresh.append(refreshStatus, note, refreshButton);
    updateProfileRefresh(refresh, state.profileDetailsUnavailable ?
      (state.profile?.complete === false ? currentCopy().refreshPartial : currentCopy().refreshFailed) : "");
    refreshButton.addEventListener("click", async () => {
      if (refreshButton.disabled || state.profileRefreshPending) return;
      globalThis.NotMeterDaevanion?.refresh?.();
      void globalThis.NotMeterCharacterSettings?.refresh();
      const loading = loadProfile(true, true);
      updateProfileRefresh(refresh);
      return loading;
    });
    return refresh;
  }

  function renderSectionFallback(tabs) {
    const root = node("div");
    const nav = node("nav", "character-section-nav");
    for (const tab of tabs) {
      const link = textNode("a", tab.label);
      link.href = `#character-${tab.key}`;
      nav.append(link);
    }
    root.append(nav, ...tabs.map(tab => tab.content));
    return root;
  }

  function renderCharacterRankings(data) {
    const section = node("section", "character-section");
    section.id = "character-rankings";
    const body = node("div", "character-ranking-body");
    body.dataset.job = data?.info?.profile?.className || "";
    const rankingKey = rankingProfileKey(data);
    if (state.rankingKey !== rankingKey) {
      state.rankingKey = rankingKey;
      state.rankingStatus = "idle";
      state.rankingRows = [];
      state.rankingAvailability = null;
      state.rankingLoad = null;
      state.traits = { status: "idle", row: null, flags: new Map(), load: null };
    }
    body.dataset.rankingKey = rankingKey;
    section.append(body);
    renderCharacterRankingBody(body);

    if (state.rankingStatus === "idle") startCharacterRankingLoad(data, rankingKey);
    return section;
  }

  function rankingProfileKey(data) {
    const profile = data?.info?.profile || {};
    const params = new URLSearchParams(window.location.search);
    return [
      state.locale,
      currentOfficialRegion(params),
      currentGlobalRegion(params),
      currentOfficialRegion(params) === "ww" ? String(data?.fetchedAt || "") : "",
      Number(profile?.serverId) || Number(params.get("serverId")) || 0,
      String(profile?.characterId || params.get("characterId") || profile?.characterName || "").trim(),
      canonicalJobName(profile?.className),
      resolvePveCombatPower(data),
    ].join("|");
  }

  function startCharacterRankingLoad(data, rankingKey) {
    state.rankingStatus = "loading";
    state.traits = { status: "loading", row: null, flags: new Map(), load: null };
    refreshCharacterTraits();
    const load = loadCharacterRankings(data, () => state.rankingKey === rankingKey);
    state.rankingLoad = load;
    void load.then(result => {
      if (state.rankingKey !== rankingKey || state.rankingLoad !== load) return;
      state.rankingRows = result.rows;
      state.rankingAvailability = result.availability;
      state.rankingStatus = "ready";
      refreshCharacterRankingBody(rankingKey);
      startCharacterTraitsLoad(rankingKey);
    }).catch(error => {
      if (state.rankingKey !== rankingKey || state.rankingLoad !== load) return;
      state.rankingRows = [];
      state.rankingAvailability = null;
      state.rankingStatus = error.pending ? "pending" : "error";
      state.traits.status = error.pending ? "empty" : "error";
      refreshCharacterRankingBody(rankingKey);
      refreshCharacterTraits();
    });
  }

  function refreshCharacterRankingBody(rankingKey) {
    const body = document.querySelector("#character-rankings .character-ranking-body");
    if (!body || body.dataset.rankingKey !== rankingKey) return;
    renderCharacterRankingBody(body);
  }

  function renderCharacterRankingBody(body) {
    const copy = currentCopy();
    const global = currentOfficialRegion() === "ww";
    const rankingRows = global ? selectCharacterRankingDisplayRows(state.rankingRows) : state.rankingRows;
    const cpIndex = globalThis.NotMeterGlobalCpRanking?.state.bundle?.index;
    const unavailable = state.rankingStatus === "ready" && !rankingRows.length;
    const currentGlobalWeek = cpIndex ? Date.now() / 1000 >= cpIndex.weekStart && Date.now() / 1000 < cpIndex.weekEnd
      : !global || globalThis.NotMeterGlobalRanking.isCurrentWeek();
    const commonTier = !global && state.rankingStatus === "ready" && state.rankingRows.length &&
      state.rankingRows.every(row => row.cpTierLabel && row.cpTierLabel === state.rankingRows[0].cpTierLabel)
      ? state.rankingRows[0].cpTierLabel : "";
    const head = characterRankingHeader(copy, global, cpIndex, commonTier, body.dataset?.job, unavailable);
    if (unavailable) {
      body.replaceChildren(head, renderCharacterRankingUnavailable(state.rankingAvailability?.overall));
      return;
    }
    const periods = [["weekly", copy.rankingWeekly], ["allTime", copy.rankingAllTime]];
    const tabs = node("div", "character-ranking-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", copy.rankingRecords);
    for (const [periodKey, periodLabel] of periods) {
      const tab = node("button", "character-ranking-tab");
      tab.type = "button";
      tab.id = `character-ranking-tab-${periodKey}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `character-ranking-panel-${periodKey}`);
      const awaitingUpdate = periodKey === "weekly" && global && (state.rankingStatus === "pending" ||
        state.rankingStatus === "ready" && !currentGlobalWeek);
      const count = state.rankingStatus === "ready" && !awaitingUpdate
        ? rankingRows.filter(row => row.periodKey === periodKey).length : "—";
      tab.append(textNode("span", periodLabel), textNode("span", String(count), "character-ranking-tab-count"));
      if (awaitingUpdate) {
        tab.append(textNode("small", copy.rankingAwaitingUpdate, "character-ranking-tab-status"));
      }
      tab.addEventListener("click", () => selectCharacterRankingPeriod(body, periodKey));
      tab.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" ? "weekly" : event.key === "End" ? "allTime"
          : periodKey === "allTime" ? "weekly" : "allTime";
        selectCharacterRankingPeriod(body, next);
        body.querySelector(`#character-ranking-tab-${next}`).focus({ preventScroll: true });
      });
      tabs.append(tab);
    }
    head.append(tabs);
    const showState = message => {
      const panels = periods.map(([key]) => {
        const panel = createCharacterRankingPanel(key);
        panel.append(textNode("p", message, "character-ranking-state"));
        return panel;
      });
      body.replaceChildren(head, ...panels);
      syncCharacterRankingPeriod(body);
    };
    if (state.rankingStatus === "idle" || state.rankingStatus === "loading") {
      showState(copy.rankingLoading);
      return;
    }
    if (state.rankingStatus === "error") {
      showState(copy.rankingError);
      return;
    }
    if (state.rankingStatus === "pending") {
      showState(copy.globalRankingPending);
      return;
    }
    const groups = node("div", "character-ranking-periods");
    for (const [periodKey] of periods) {
      const periodRows = rankingRows.filter(row => row.periodKey === periodKey);
      const period = createCharacterRankingPanel(periodKey);
      if (!periodRows.length) {
        const pending = global && periodKey === "weekly" && !currentGlobalWeek;
        period.append(pending ? textNode("p", copy.globalRankingWeeklyPending, "character-ranking-state")
          : renderCharacterRankingUnavailable(state.rankingAvailability?.[periodKey]));
        groups.append(period);
        continue;
      }
      period.append(characterRankingColumns(copy));
      for (const dungeonRows of groupCharacterRankingRows(periodRows)) {
        period.append(renderCharacterRankingDungeon(dungeonRows, commonTier, global, copy));
      }
      groups.append(period);
    }
    body.replaceChildren(head, groups);
    syncCharacterRankingPeriod(body);
  }

  function renderCharacterRankingUnavailable(availability = "empty") {
    const copy = currentCopy();
    const panel = node("div", "character-ranking-unavailable");
    panel.setAttribute("data-ranking-availability", availability);
    panel.setAttribute("role", "status");
    const decoration = node("div", "character-ranking-placeholder");
    decoration.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 3; index++) {
      const row = node("div");
      row.append(node("span"), node("span"), node("span"));
      decoration.append(row);
    }
    const message = node("div", "character-ranking-privacy-message");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", availability === "private" ? "M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3"
      : availability === "unconfirmed" ? "M12 8v5M12 16v1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20"
      : "M4 3v17h17M8 13h3M8 9h7M8 5h11");
    icon.append(path);
    const messages = availability === "private" ? [copy.rankingPrivate, copy.rankingPrivateNote]
      : availability === "unconfirmed" ? [copy.rankingUnconfirmed, copy.rankingUnconfirmedNote]
      : [copy.rankingNoRecords, copy.rankingNoRecordsNote];
    message.append(icon, textNode("p", messages[0]), textNode("small", messages[1]));
    panel.append(decoration, message);
    return panel;
  }

  function selectCharacterRankingDisplayRows(rows) {
    const selected = new Map();
    for (const row of rows) {
      const key = row._cp && row.dungeonKey && Number.isInteger(row.bossIndex) && Number.isInteger(row.cpMinimum)
        ? JSON.stringify([row.periodKey, row.dungeonKey, row.bossIndex]) : Symbol();
      const current = selected.get(key);
      if (!current || row.cpMinimum > current.cpMinimum) selected.set(key, row);
    }
    return [...selected.values()];
  }

  function createCharacterRankingPanel(key) {
    const panel = node("section", `character-ranking-period character-ranking-period-${key}`);
    panel.id = `character-ranking-panel-${key}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", `character-ranking-tab-${key}`);
    panel.tabIndex = 0;
    return panel;
  }

  function syncCharacterRankingPeriod(body) {
    for (const key of ["weekly", "allTime"]) {
      const selected = key === (state.rankingPeriod || "weekly");
      const tab = body.querySelector(`#character-ranking-tab-${key}`);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      body.querySelector(`#character-ranking-panel-${key}`).hidden = !selected;
    }
  }

  function selectCharacterRankingPeriod(body, key) {
    const top = window.scrollY;
    state.rankingPeriod = key;
    syncCharacterRankingPeriod(body);
    window.scrollTo({ top, behavior: "instant" });
  }

  function groupCharacterRankingRows(rows) {
    const groups = new Map();
    for (const row of rows) {
      const key = row.dungeonKey || Symbol();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return [...groups.values()];
  }

  function splitCharacterRankingDungeonName(value) {
    const name = String(value || "—").trim();
    const match = name.match(/^(.+?)\s*[（(]([^()（）]+)[）)]\s*$/u);
    return match ? [match[1].trim(), match[2].trim()] : [name, ""];
  }

  function characterRankingHeader(copy, global, cpIndex, commonTier, job, unavailable) {
    const head = node("header", "character-section-head");
    const heading = node("div", "character-ranking-heading");
    heading.append(textNode("h4", copy.rankingRecords));
    const context = node("div", "character-ranking-context");
    head.append(heading, context);
    if (unavailable) {
      context.hidden = true;
      return head;
    }
    const scope = global && cpIndex ? globalThis.NotMeterGlobalCpRanking.text(state.locale, "rules")
      : global ? copy.rankingGlobalScopeNote : copy.rankingScopeNote;
    const help = node("button", "character-ranking-help");
    help.type = "button";
    help.append(characterRankingIcon("info"));
    const helpTitle = state.locale === "ko" ? "랭킹 집계 기준" : copy.rankingRecords;
    help.setAttribute("aria-label", helpTitle);
    help.setAttribute("aria-haspopup", "dialog");
    const dialog = node("dialog", "character-ranking-info");
    dialog.setAttribute("aria-label", helpTitle);
    const content = node("div");
    const close = node("button", "character-ranking-close");
    close.type = "button";
    close.setAttribute("aria-label", copy.snapshotClose);
    close.append(characterRankingIcon("close"));
    content.append(textNode("strong", helpTitle), close, textNode("p", scope));
    if (!global) content.append(textNode("p", copy.rankingMetricNote));
    dialog.append(content);
    help.addEventListener("click", () => dialog.showModal());
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    heading.append(help, dialog);
    if (job) {
      const title = node("span", "character-ranking-job");
      title.append(createImage(jobIcon(job), ""), textNode("b", localizeOfficialText(job)));
      context.append(title);
    }
    if (commonTier) {
      const tier = node("span", "character-ranking-cp");
      tier.setAttribute("title", copy.rankingCpBracket);
      tier.append(createImage("./assets/combat-power.png", ""), textNode("small", "CP"),
        textNode("b", commonTier.replace(/\d{4,}/g, value => formatNumber(Number(value))), "character-ranking-number"));
      context.append(tier);
    }
    const limit = global ? cpIndex ? globalThis.NotMeterGlobalCpRanking.text(state.locale, "title")
      : copy.globalRankingTitle : "TOP 20";
    const label = textNode("span", limit, "character-ranking-limit");
    if (!global) label.replaceChildren(textNode("span", "TOP"), textNode("b", "20", "character-ranking-number"));
    context.append(label);
    return head;
  }

  function characterRankingColumns(copy) {
    const columns = node("div", "character-ranking-columns");
    const ko = state.locale === "ko";
    const action = node("span");
    action.append(characterRankingIcon("chart"), textNode("span", ko
      ? "기록을 누르면 전투 상세가 열립니다." : globalThis.NotMeterCharacterCombat.copy(state.locale).detail));
    columns.append(textNode("span", copy.dungeon), textNode("span", copy.boss),
      textNode("span", ko ? "순위 및 기록" : copy.rank), action);
    return columns;
  }

  function characterRankingMap(key) {
    if (/^(?:global-)?nightmare-/.test(key)) return "BossChallenge";
    if (/^urugugu-fanaticism/.test(key)) return "UruguguFanaticism";
    switch (key) {
      case "training-dummy-60s":
      case "global-training-dummy-60s": return "LegionHideout";
      case "sorrow-snowfield-normal":
      case "sorrow-snowfield-hard": return "FrozenLament";
      case "arcanis-normal":
      case "arcanis-normal-solo":
      case "arcanis-hard":
      case "arcanis-hard-solo": return "VoidArkanis";
      case "fire-temple-trial":
      case "fire-temple-trial-24":
      case "global-fire-temple-hard": return "FireTemple";
      case "frostwind-canyon-3": return "FrostValley";
      case "eracus-ruins-3": return "EracusRuins";
      case "noiran-legacy-4": return "LegacyNoiran";
      case "abyss-horn-4": return "FafniteGully";
      case "deus-research-hard": return "BlasphemyLab";
      case "fallen-deva-hard": return "DaevaCitadel";
      case "musphel-hard": return "MusphelGrail";
      case "bakron-trial":
      case "global-bakron-hard": return "BakronIsland";
      case "global-dramata-normal":
      case "global-dramata-hard": return "DeadDramataNest";
      case "global-cradle-normal":
      case "global-cradle-hard": return "CradleNihility";
      case "global-erosion-purifier": return "ErosionPurifier";
      case "global-ferocious-horn-hard": return "HornCave";
      case "global-draupnir-hard": return "Draupnir";
      case "global-krao-hard": return "KraoCave";
      case "global-urugugu-hard": return "UruguguCanyon";
      case "global-rudra-normal":
      case "global-rudra-hard": return "ReforgedAbyss";
      case "global-sunken-temple-1":
      case "global-sunken-temple-2":
      case "global-sunken-temple-3": return "SunkenTemple";
      case "global-deus-4": return "DeusCenter";
      case "global-arkanis-4": return "Arkanis";
    }
  }

  function renderCharacterRankingDungeon(dungeonRows, commonTier, global, copy) {
    const first = dungeonRows[0];
    const group = node("article", "character-ranking-dungeon");
    const identity = node("header", "character-ranking-dungeon-heading");
    const map = characterRankingMap(first.dungeonKey);
    if (map) {
      const art = node("span", "character-ranking-landscape");
      const image = createImage(`./assets/ranking-maps/${map}.webp`, "");
      image.className = "character-ranking-banner";
      image.setAttribute("data-map", map);
      art.append(image);
      identity.append(art);
    }
    const name = node("div", "character-ranking-dungeon-name");
    let [title, mode] = splitCharacterRankingDungeonName(first.dungeonName);
    const stageLabel = row => globalThis.NotMeterCharacterCombat.stageLabel(row, state.locale);
    const stage = stageLabel(first);
    const commonStage = stage && dungeonRows.every(row => stageLabel(row) === stage);
    if (commonStage) mode = stage;
    if (first.dungeonKey?.startsWith("nightmare-") && state.locale === "ko" && title.startsWith("악몽")) title = "악몽";
    name.append(textNode("h6", title));
    if (mode) name.append(textNode("small", mode));
    identity.append(name);
    const list = node("div", "character-ranking-records");
    const lines = new Map();
    for (const row of dungeonRows) {
      const key = JSON.stringify([row.bossIndex, row.bossName, stageLabel(row), row.cpTierLabel]);
      let line = lines.get(key);
      if (!line || line.units.has(row.rankingUnit) || line.units.size >= 2) {
        const entry = node("div", "character-ranking-line");
        const boss = textNode("strong", row.bossName, "character-ranking-boss");
        if (!commonStage && stageLabel(row)) boss.append(textNode("small", stageLabel(row), "character-ranking-metric"));
        const pair = node("div", "character-ranking-pair");
        entry.append(boss, pair);
        list.append(entry);
        line = { pair, units: new Set() };
        lines.set(key, line);
      }
      line.units.add(row.rankingUnit);
      const item = characterCombatButton(row);
      item.className += " character-ranking-row";
      const rank = node("span", `character-ranking-rank character-ranking-rank-${row.rank}`);
      const position = textNode("strong", String(row.rank), "character-ranking-number");
      if (state.locale === "ko") position.append(textNode("small", "위"));
      else position.prepend(textNode("small", "#"));
      rank.setAttribute("aria-label", `${copy.rank} ${row.rank}`);
      rank.append(position);
      if (!commonTier && row.cpTierLabel) rank.append(textNode("span", row.cpTierLabel, "character-ranking-row-cp"));
      const percent = global && globalThis.NotMeterGlobalRanking?.placementPercent?.(row, state.locale);
      if (percent) rank.append(textNode("span", percent, "character-ranking-metric"));
      const result = node("span", "character-ranking-result");
      const timed = row.rankingUnit === "s";
      const text = !(row.rankingValue > 0) ? "—" : timed
        ? globalThis.NotMeterI18n.formatCombatTime(row.rankingValue, state.locale)
        : formatNumber(Math.round(row.rankingValue));
      const value = textNode("strong", text, `character-ranking-dps character-ranking-number${timed ? " character-ranking-time" : ""}`);
      if (timed && state.locale === "ko" && row.rankingValue > 0) {
        value.replaceChildren(...text.split(/([분초])/u).filter(Boolean).map(part =>
          textNode(part === "분" || part === "초" ? "em" : "span", part)));
      }
      const unit = timed ? state.locale === "ko" ? "처치시간" : "" : row.rankingUnit;
      result.append(value, textNode("small", unit));
      item.setAttribute("data-rank-color", row.rank <= 5 ? "gold" : row.rank <= 10 ? "sky" : row.rank <= 20 ? "purple" : "neutral");
      item.setAttribute("aria-label", [item.getAttribute("aria-label"), row.dungeonName, stageLabel(row),
        position.textContent, text, unit, row.cpTierLabel, percent].filter(Boolean).join(" · "));
      item.replaceChildren(rank, result, characterRankingIcon("detail"));
      line.pair.append(item);
    }
    group.append(identity, list);
    return group;
  }

  function characterRankingIcon(key) {
    const paths = {
      favorite: "m12 2.5 2.95 6.1 6.75.94-4.85 4.7 1.15 6.64L12 17.75l-6 3.13 1.15-6.64-4.85-4.7 6.75-.94z",
      recent: "M3 11a9 9 0 1 1 2.35 7M3 5.2v5.9h5.9M12 7.3V12l3 1.8",
      detail: "m9 18 6-6-6-6",
      copy: "M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1",
      check: "m5 12 4.5 4.5L19 7",
      download: "M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3",
      chart: "M5 21v-8M12 21V3M19 21V9",
      info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16v-4M12 8h.01",
      close: "m6 6 12 12M6 18 18 6",
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", `character-ranking-icon character-ranking-icon-${key}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", paths[key]);
    svg.append(path);
    return svg;
  }


  function resolvePveCombatPower(data) {
    const currentType = normalizeLoadoutType(data?.currentLoadoutType);
    if (currentType === "PVE") {
      return Math.max(0, Math.trunc(number(data?.info?.profile?.combatPower)));
    }
    return Math.max(0, Math.trunc(number(data?.loadouts?.PVE?.profile?.combatPower)));
  }

  async function loadCharacterRankings(data, isCurrent = () => true) {
    if (currentOfficialRegion() === "ww") return loadGlobalCharacterRankings(data);
    const pveCombatPower = resolvePveCombatPower(data);
    const profile = data?.info?.profile || {};
    const params = new URLSearchParams(window.location.search);
    const characterName = String(profile?.characterName || params.get("name") || "").trim();
    const queryServerId = Number(params.get("serverId"));
    const serverId = Number(profile?.serverId) || queryServerId;
    const jobName = canonicalJobName(profile?.className);
    if (!characterName || !serverId || !jobName || !pveCombatPower)
      return { rows: [], availability: { overall: "unconfirmed", allTime: "unconfirmed", weekly: "unconfirmed" } };
    const characterId = String(profile?.characterId || params.get("characterId") || "").trim();
    const rankingCacheApi = globalThis.NotMeterPublicRankingCache;
    if (typeof rankingCacheApi?.load !== "function" ||
        typeof rankingCacheApi?.loadCharacterRankings !== "function") {
      throw new Error("public ranking cache unavailable");
    }
    const metadata = await rankingCacheApi.load(false);
    const payload = await rankingCacheApi.loadCharacterRankings(metadata.generatedAt, false);
    const identity = { name: currentOfficialRegion() === "tw" ? `[TW] ${characterName}` : characterName, serverId, job: jobName };
    const chunks = new Map();
    const readChunk = (key, boss, cp) => {
      const range = globalThis.NotMeterCharacterCombat.combatPowerRange(cp);
      const id = `${key}|${boss}|${range?.minimum}`;
      if (!chunks.has(id)) {
        const pending = rankingCacheApi.loadRankChunk(key, boss, metadata.generatedAt, cp);
        chunks.set(id, pending);
        pending.catch(() => { if (chunks.get(id) === pending) chunks.delete(id); });
      }
      return chunks.get(id);
    };
    const [nameToken, officialToken] = await Promise.all([
      buildPublicRankerLookupToken(
        currentOfficialRegion() === "tw" ? `[TW] ${characterName}` : characterName,
        serverId, jobName, pveCombatPower),
      buildPublicOfficialRankerLookupToken(characterId, jobName, pveCombatPower),
    ]);
    const results = [
      ...resolveCharacterRankingRows(payload.rankers, "allTime", nameToken, officialToken, payload),
      ...resolveCharacterRankingRows(payload.weeklyRankers, "weekly", nameToken, officialToken, payload),
      ...resolveCharacterRankingRows(payload.weeklyDpsRankers, "weekly", nameToken, officialToken, payload, "DPS"),
    ];
    const dummyIndex = payload.dungeons?.findIndex(dungeon => dungeon.key === "training-dummy-60s") ?? -1;
    if (dummyIndex >= 0 && isCurrent()) {
      const dungeon = payload.dungeons[dummyIndex];
      const dummy = globalThis.NotMeterCharacterCombat.trainingDummyRows(await readChunk(dungeon.key, 1, pveCombatPower), identity, pveCombatPower);
      results.push(...dummy.map(row => ({ ...row, dungeonOrder: dummyIndex,
        dungeonName: localizeGameName(dungeon.displayName), bossName: cleanBossName(localizeGameName(dungeon.bossNames[0], "mob")),
        cpTierLabel: String(payload.cpTiers?.find(tier => Number(tier.index) === resolveRankerCombatPowerTierIndex(row.combatPower))?.label || "") })));
    }
    const bestByPeriodDungeonAndBoss = new Map();
    for (const row of results) {
      const key = `${row.periodKey}|${row.dungeonKey}|${row.bossIndex}|${row.rankingUnit}`;
      const current = bestByPeriodDungeonAndBoss.get(key);
      if (!current || row.rank < current.rank || (row.rank === current.rank && row.dps > current.dps)) {
        bestByPeriodDungeonAndBoss.set(key, row);
      }
    }
    const rows = [...bestByPeriodDungeonAndBoss.values()].sort((left, right) =>
      (left.periodKey === right.periodKey ? 0 : left.periodKey === "allTime" ? -1 : 1) ||
      left.dungeonOrder - right.dungeonOrder || left.bossIndex - right.bossIndex ||
      String(left.rankingUnit).localeCompare(String(right.rankingUnit)) ||
      left.rank - right.rank || right.dps - left.dps);
    for (const row of rows) Object.assign(row, {
      name: identity.name, serverId, job: jobName, detailRegion: currentOfficialRegion(),
      detailGeneration: String(metadata.generatedAt),
    });
    return globalThis.NotMeterCharacterCombat.regionalRankingResult(rows,
      dungeonKey => rankingCacheApi.loadClass(dungeonKey, metadata.generatedAt), isCurrent,
      readChunk);
  }

  async function loadGlobalCharacterRankings(data) {
    const api = globalThis.NotMeterGlobalRanking;
    if (!api?.characterRows) throw new Error("Global ranking cache unavailable");
    const profile = data?.info?.profile || {};
    const params = new URLSearchParams(window.location.search);
    const locale = state.locale;
    let identity = {
      name: String(profile.characterName || params.get("name") || "").trim(),
      serverId: Number(profile.serverId) || Number(params.get("serverId")),
      characterId: String(profile.characterId || params.get("characterId") || "").trim(),
      globalRegion: currentGlobalRegion(params),
      job: canonicalJobName(profile.className),
    };
    if (api.prepareIdentity) identity = await api.prepareIdentity(identity);
    const cp = globalThis.NotMeterGlobalCpRanking;
    await Promise.all([api.load(), cp?.load()]);
    if (!cp?.state.bundle && !api.state.data && !api.state.pending) throw new Error("Global ranking cache unavailable");
    if (!cp?.state.bundle && !api.state.data) {
      const error = new Error("Global rankings pending");
      error.pending = true;
      throw error;
    }
    const label = names => names[locale] || names.en;
    const placements = cp?.state.bundle
      ? [...await cp.characterRows(identity), ...(api.state.data && !cp.state.bundle.index.trainingDummyCp ? api.characterRows(identity).filter(row => row.dungeonKey === "global-training-dummy-60s") : [])]
      : api.characterRows(identity);
    const candidates = placements.filter(row => Number.isInteger(row.rank) && row.rank >= 1 && row.rank <= 20);
    const rows = globalThis.NotMeterCharacterCombat.publicGlobalRows(candidates).flatMap(row => {
      const dungeonOrder = api.catalog.dungeons.findIndex(dungeon => dungeon.key === row.dungeonKey);
      const dungeon = api.catalog.dungeons[dungeonOrder];
      const bossIndex = dungeon?.bosses.findIndex(boss => boss.key === row.bossKey) ?? -1;
      if (!dungeon || bossIndex < 0) return [];
      const boss = dungeon.bosses[bossIndex];
      return [{
        ...row, periodKey: row.period === "all" ? "allTime" : "weekly", cpTierLabel: row._cp ? `${row.cpMinimum / 1000}K~${row.cpMaximumExclusive / 1000}K` : "", rankingValue: row.dps, rankingUnit: "DPS",
        dungeonOrder, bossIndex: bossIndex + 1,
        dungeonName: `${label(dungeon.names)} (${(api.copy[locale] || api.copy.en)[dungeon.kind]})`,
        bossName: dungeon.targets && row.mobCode ? api.targetName(row) : label(boss.names),
        detailGeneration: String(row._cpGeneratedAt || api.state.data.generatedAt), detailRoot: row._cpRoot || api.state.pagesRoot, detailRegion: "ww",
      }];
    });
    return { rows, availability: globalThis.NotMeterCharacterCombat.rankingAvailability(candidates) };
  }

  function resolveCharacterRankingRows(entries, periodKey, nameToken, officialToken, metadata, metric = periodKey === "weekly" ? "nDPS" : "DPS") {
    if (!nameToken && !officialToken) return [];
    const matched = (Array.isArray(entries) ? entries : []).filter(entry =>
      (String(entry?.T || "") === nameToken && (!officialToken || !entry?.O)) ||
      (officialToken && String(entry?.O || "") === officialToken));
    const dungeons = globalThis.NotMeterCharacterCombat.regionalDungeonCatalog(metadata);
    const cpTiers = Array.isArray(metadata?.cpTiers) ? metadata.cpTiers : [];
    const rows = [];
    for (const entry of matched) {
      for (const placement of [entry, ...(Array.isArray(entry?.A) ? entry.A : [])]) {
        const dungeonOrder = Number(placement?.D);
        const bossIndex = Number(placement?.B);
        const dungeon = dungeons[dungeonOrder];
        const dungeonKey = String(dungeon?.key || "");
        const rank = Number(placement?.R);
        const dps = number(placement?.P);
        if (!dungeonKey || globalThis.NotMeterPublicRankingCache?.isRetiredDungeon?.(dungeonKey) ||
            !Number.isInteger(bossIndex) || bossIndex < 1 ||
            rank < 1 || rank > 20 || dps <= 0) continue;
        if ((dungeonKey === "sorrow-snowfield-normal" || dungeonKey === "sorrow-snowfield-hard") && bossIndex > 2) continue;
        const combatPower = Math.max(0, Math.trunc(number(placement?.C)));
        const tierIndex = resolveRankerCombatPowerTierIndex(combatPower);
        const cpTier = cpTiers.find(tier => Number(tier?.index) === tierIndex);
        rows.push({
          rank,
          dps,
          combatPower,
          durationSeconds: number(placement?.U),
          rankingValue: ["nightmare-atheron-10", "nightmare-vellum-10", "nightmare-armael-10"].includes(dungeonKey) ? number(placement?.U)
            : dungeonKey === "fire-temple-trial" ? dps : metric === "nDPS" ? number(placement?.N) : dps,
          rankingUnit: ["nightmare-atheron-10", "nightmare-vellum-10", "nightmare-armael-10"].includes(dungeonKey) ? "s" : dungeonKey === "fire-temple-trial" ? "DPS" : metric,
          dungeonKey,
          dungeonName: globalThis.NotMeterStatsLocalization?.rankingDungeon?.(dungeonKey, dungeon?.displayName) || localizeGameName(dungeon?.displayName || dungeonKey),
          bossName: cleanBossName(localizeGameName(dungeon?.bossNames?.[bossIndex - 1] || "—", "mob")),
          cpTierLabel: String(cpTier?.label || ""),
          dungeonOrder,
          bossIndex,
          periodKey,
        });
      }
    }
    return rows;
  }

  function resolveRankerCombatPowerTierIndex(combatPower) {
    const value = Math.trunc(Number(combatPower) || 0);
    if (value <= 0) return -1;
    if (value < 400_000) return 100;
    if (value >= 2_000_000) return 165;
    return 101 + Math.floor((value - 400_000) / 25_000);
  }

  async function buildPublicRankerLookupToken(characterName, serverId, jobName, combatPower) {
    const normalizedName = String(characterName || "").trim().normalize("NFC").toUpperCase();
    const normalizedJob = canonicalJobName(jobName).normalize("NFC");
    const tierIndex = resolveRankerCombatPowerTierIndex(combatPower);
    if (!normalizedName || !normalizedJob || Number(serverId) <= 0 || tierIndex < 0) return "";
    return publicRankerToken([
      "notmeter-public-ranker-identity-v1",
      String(Math.trunc(Number(serverId))),
      normalizedName,
      normalizedJob,
      String(tierIndex),
    ].join("\n"));
  }

  async function buildPublicOfficialRankerLookupToken(characterId, jobName, combatPower) {
    const normalizedCharacterId = normalizeOfficialCharacterId(characterId);
    const normalizedJob = canonicalJobName(jobName).normalize("NFC");
    const tierIndex = resolveRankerCombatPowerTierIndex(combatPower);
    if (!normalizedCharacterId || !normalizedJob || tierIndex < 0) return "";
    return publicRankerToken([
      "notmeter-public-ranker-character-id-v1",
      normalizedCharacterId,
      normalizedJob,
      String(tierIndex),
    ].join("\n"));
  }

  function normalizeOfficialCharacterId(value) {
    try {
      const normalized = decodeURIComponent(String(value || "").trim());
      return normalized.length >= 16 && normalized.length <= 128 &&
        /^[A-Za-z0-9_+\/=\-]+$/.test(normalized) ? normalized : "";
    } catch {
      return "";
    }
  }

  async function publicRankerToken(canonical) {
    if (!globalThis.crypto?.subtle) throw new Error("secure hash unavailable");
    const digest = new Uint8Array(await globalThis.crypto.subtle.digest(
      "SHA-256", new TextEncoder().encode(canonical)));
    let binary = "";
    for (const value of digest.subarray(0, 16)) binary += String.fromCharCode(value);
    return btoa(binary).replace(/=+$/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  }

  function cleanBossName(value) {
    return String(value || "—")
      .replace(/^\s*\d+\s*(?:네임드|보스|首領|Boss)\s*(?:[·:：-]\s*)?/i, "")
      .trim() || "—";
  }

  function renderStats(statList) {
    const copy = currentCopy();
    const section = createSection("character-stats", "ALL STATS", copy.stats, copy.statsDescription);
    const wheel = node("div", "character-stat-wheel");
    wheel.append(node("div", "character-stat-orbit-lines"));
    const coreRing = node("div", "character-core-ring");
    const divineRing = node("div", "character-divine-ring");
    const coreStats = statList.filter(item => CORE_STAT_TYPES.has(item.type));
    const divineStats = statList.filter(item => DIVINE_STAT_TYPES.has(item.type));
    for (const [index, stat] of coreStats.entries()) coreRing.append(renderOrbitStat(stat, "core", index));
    for (const [index, stat] of divineStats.entries()) divineRing.append(renderOrbitStat(stat, "divine", index));
    wheel.append(coreRing, divineRing);
    section.append(wheel);
    const directional = new Map();
    for (const stat of statList) {
      const id = frontBackStatId(stat);
      if (id && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\s*[%％]?$/.test(String(stat.value ?? "").trim())) directional.set(id, stat);
    }
    if (directional.size) {
      const group = node("div", "character-stat-subsection");
      const grid = node("div", "character-stat-grid");
      for (const stat of directional.values()) {
        const card = node("div", "character-stat-card");
        const value = String(stat.value).trim().replace(/(\d)$/, "$1%");
        card.append(textNode("span", localizedStone(stat)), textNode("strong", value));
        grid.append(card);
      }
      group.append(textNode("h5", copy.generalStats), grid);
      section.append(group);
    }
    return section;
  }

  function renderOrbitStat(stat, kind, index) {
    const item = node("div", `character-orbit-stat ${kind} stat-position-${index}`);
    const descriptions = Array.isArray(stat.statSecondList) ? stat.statSecondList : [];
    const sigil = node("span", `character-stat-sigil stat-sigil-${stat.type}`);
    sigil.setAttribute("aria-hidden", "true");
    item.append(sigil);
    const copy = node("span", "character-orbit-copy");
    const statName = globalThis.NotMeterClientTerms?.labels?.[state.locale]?.[stat.type]
      || localizeOfficialText(stat.name || "—");
    copy.append(textNode("b", statName.replace(/\[[^\]]+\]/g, "").trim()),
      textNode("strong", formatNumber(stat.value)));
    item.append(copy);
    globalThis.NotMeterStatTooltip?.attach(item, {
      name: statName.replace(/\[[^\]]+\]/g, "").trim(),
      value: formatNumber(stat.value),
      effects: descriptions.map(localizeEffect),
    });
    return item;
  }

  function renderEquipment(items, details, loadoutData, selectedLoadoutType) {
    const copy = currentCopy();
    const section = node("section", "character-section");
    section.id = "character-equipment";
    section.setAttribute("aria-label", copy.equipment);

    const sorted = items.slice().sort((a, b) => Number(a.slotPos) - Number(b.slotPos));
    const gear = sorted.filter(item => !ACCESSORY_SLOT_TYPES.has(String(item.slotPosName)));
    const accessories = sorted.filter(item => ACCESSORY_SLOT_TYPES.has(String(item.slotPosName)))
      .sort((a, b) => equipmentDetailPriority(b, details) - equipmentDetailPriority(a, details) ||
        Number(a.slotPos) - Number(b.slotPos));
    const tabs = node("div", "equipment-tabs");
    tabs.setAttribute("role", "tablist");
    const stickyControls = node("div", "equipment-sticky-controls");
    const panels = node("div", "equipment-tab-panels");
    const groups = [
      ["gear", copy.gearTab, gear],
      ["accessories", copy.accessoryTab, accessories],
    ];
    const selectedEquipmentTab = groups.some(([key]) => key === state.activeEquipmentTab)
      ? state.activeEquipmentTab : "gear";
    for (const [index, [key, label, groupItems]] of groups.entries()) {
      const selected = key === selectedEquipmentTab;
      const button = node("button", "equipment-tab");
      button.type = "button";
      button.dataset.equipmentTab = key;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(selected));
      button.append(textNode("span", label), textNode("strong", String(groupItems.length)));
      const list = node("div", "equipment-list");
      list.dataset.equipmentPanel = key;
      list.setAttribute("role", "tabpanel");
      list.hidden = !selected;
      for (const item of groupItems) list.append(renderEquipmentCard(item, details, groupItems));
      button.addEventListener("click", () => {
        state.activeEquipmentTab = key;
        for (const tab of tabs.querySelectorAll(".equipment-tab")) {
          tab.setAttribute("aria-selected", String(tab === button));
        }
        for (const panel of panels.querySelectorAll(".equipment-list")) {
          panel.hidden = panel.dataset.equipmentPanel !== key;
        }
      });
      tabs.append(button);
      panels.append(list);
    }
    stickyControls.append(tabs);

    const snapshotButton = node("button", "equipment-snapshot-button");
    snapshotButton.type = "button";
    snapshotButton.setAttribute("aria-label", copy.equipmentSnapshot);
    snapshotButton.setAttribute("aria-haspopup", "dialog");
    const snapshotIcon = node("span", "equipment-snapshot-button-icon");
    snapshotIcon.setAttribute("aria-hidden", "true");
    snapshotButton.append(snapshotIcon, textNode("span", copy.equipmentSnapshot));
    const currentType = normalizeLoadoutType(loadoutData?.currentLoadoutType);
    const waitingForDetails = selectedLoadoutType === currentType && loadoutData?.complete === false;
    snapshotButton.disabled = waitingForDetails;
    if (waitingForDetails) snapshotButton.title = copy.equipmentSnapshotWaiting;
    snapshotButton.addEventListener("click", () => openEquipmentSnapshot(snapshotButton));
    if (currentOfficialRegion() !== "ww") {
      stickyControls.append(renderCompactLoadoutSelector(loadoutData, selectedLoadoutType), snapshotButton);
    }
    if (items.length && items.every(item => details[item.slotPos] && equipmentCardDetail(item, details))) {
      section.append(stickyControls, renderEquipmentSummaries(items, details), renderSetSummary(items, details), panels);
    } else section.append(stickyControls, panels);
    return section;
  }

  const gearSummaryLabels = {
    ko: ["영혼 각인 스킬", "장착 마석", "접기", "피해 증폭", "공격", "방어", "생명력 · 정신력", "기타", "전체 {n}개 · 장착 개수 기준", "해당 스킬이 붙은 장비", "전체 마석 중 비중", "관련 옵션"],
    en: ["Soul Bind skills", "Manastones", "Collapse", "Damage Boost", "Attack", "Defense", "HP · MP", "Other", "{n} socketed stones · by count", "Items with this skill", "Share of all stones", "Related effects"],
    "zh-TW": ["靈魂刻印技能", "鑲嵌魔石", "收合", "傷害增幅", "攻擊", "防禦", "生命力 · 精神力", "其他", "共 {n} 個 · 依鑲嵌數量", "擁有此技能的裝備", "占所有魔石的比例", "相關效果"],
    "ja-JP": ["魂の刻印スキル", "装着魔石", "閉じる", "ダメージ増幅", "攻撃", "防御", "HP · MP", "その他", "合計 {n}個 · 装着数基準", "このスキルが付いた装備", "全魔石に占める割合", "関連効果"],
    "de-DE": ["Seelenbindung", "Manasteine", "Einklappen", "Schadensbonus", "Angriff", "Verteidigung", "LP · MP", "Sonstige", "{n} eingesetzte Steine · nach Anzahl", "Ausrüstung mit dieser Fertigkeit", "Anteil aller Steine", "Verwandte Effekte"],
    "fr-FR": ["Lien d’âme", "Pierres de mana", "Réduire", "Bonus de dégâts", "Attaque", "Défense", "PV · PM", "Autres", "{n} pierres serties · par nombre", "Objets avec cette compétence", "Part des pierres", "Effets associés"],
    "es-ES": ["Vínculo de alma", "Piedras de maná", "Contraer", "Aumento de daño", "Ataque", "Defensa", "PV · PM", "Otros", "{n} piedras equipadas · por cantidad", "Equipo con esta habilidad", "Proporción de las piedras", "Efectos relacionados"],
    "pt-BR": ["Vínculo de alma", "Pedras de mana", "Recolher", "Aumento de dano", "Ataque", "Defesa", "PV · PM", "Outros", "{n} pedras equipadas · por quantidade", "Itens com esta habilidade", "Proporção das pedras", "Efeitos relacionados"],
    "ru-RU": ["Привязка души", "Маг. камни", "Свернуть", "Усиление урона", "Атака", "Защита", "HP · MP", "Прочее", "Камней в снаряжении — {n} · по количеству", "Предметы с этим умением", "Доля всех камней", "Связанные эффекты"],
    vi: ["Khắc hồn", "Đá ma thuật", "Thu gọn", "Tăng sát thương", "Tấn công", "Phòng thủ", "HP · MP", "Khác", "{n} đá đã gắn · theo số lượng", "Trang bị có kỹ năng này", "Tỷ lệ trên tổng số đá", "Hiệu ứng liên quan"],
  };

  function gearSummaryCopy() {
    const [skills, stones, collapse, boost, attack, defense, resource, other, total, skillShare, stoneShare, related] =
      gearSummaryLabels[state.locale] || gearSummaryLabels.en;
    return { skills, stones, collapse, boost, attack, defense, resource, other, total, skillShare, stoneShare, related };
  }

  function renderEquipmentSummaries(items, details) {
    const copy = currentCopy();
    const labels = gearSummaryCopy();
    const area = node("div", "gear-summaries");
    const controls = node("div", "gear-totals");
    const panels = [
      ["skills", renderSoulSkillSummary(items, details)],
      ["stones", renderMagicStoneSummary(items, details)],
    ];
    area.append(controls);
    for (const [kind, { rows, summary }] of panels) {
      const skill = kind === "skills";
      const button = node("button", "gear-total");
      button.type = "button";
      button.dataset.gearSummary = kind;
      button.setAttribute("aria-expanded", "false");
      summary.id = "gear-total-" + kind;
      summary.hidden = true;
      button.setAttribute("aria-controls", summary.id);
      const head = node("span", "gear-total-head");
      const count = skill ? rows.length : rows.reduce((sum, row) => sum + row.count, 0);
      const unit = state.locale === "ko" ? (skill ? "종" : "개") : "";
      const action = textNode("span", copy.searchAll);
      head.append(textNode("strong", labels[kind]), textNode("small", count + unit), action, node("i", "gear-chevron"));
      const preview = node("span", "gear-total-preview");
      for (const row of rows.slice(0, skill ? 4 : 3)) {
        const part = node("span");
        if (skill) part.append(createImage(row.icon, ""));
        part.append(textNode("span", row.name), textNode("b", skill
          ? copy.soulSkillLevel.replace("{value}", row.level) : row.valueText));
        part.title = part.textContent;
        preview.append(part);
      }
      button.append(head, preview);
      button.addEventListener("click", () => {
        const show = summary.hidden;
        for (const [key, entry] of panels) {
          const open = show && key === kind;
          entry.summary.hidden = !open;
          const control = controls.querySelector('[data-gear-summary="' + key + '"]');
          control.setAttribute("aria-expanded", String(open));
          control.querySelector(".gear-total-head > span").textContent = open ? labels.collapse : copy.searchAll;
          control.querySelector(".gear-total-preview").hidden = show;
        }
      });
      controls.append(button);
      area.append(summary);
    }
    return area;
  }

  function renderSoulSkillSummary(items, details) {
    const copy = currentCopy();
    const rows = collectSoulSkillTotals(items, details);
    const summary = node("section", "equipment-soul-skill-summary");
    summary.setAttribute("aria-label", copy.soulSkillTotal);
    const featured = node("div", "gear-soul-featured");
    const rest = node("div", "gear-soul-rest");
    for (const [index, row] of rows.entries()) {
      const item = node("button", "equipment-soul-skill-item");
      item.type = "button";
      item.setAttribute("aria-haspopup", "dialog");
      const name = textNode("strong", row.name);
      const count = textNode("small", copy.equippedItems.replace("{value}", row.count));
      const value = textNode("b", copy.soulSkillLevel.replace("{value}", row.level));
      item.append(createImage(row.icon, ""));
      if (index < 4) {
        const identity = node("span");
        identity.append(name, value, count);
        item.append(identity);
        featured.append(item);
      } else {
        item.append(name, count, value);
        rest.append(item);
      }
      item.addEventListener("click", () => openGearEffect(item, row, rows, items.length, true));
    }
    if (rows.length) summary.append(featured);
    else summary.append(textNode("span", copy.emptyOption, "empty-detail"));
    if (rest.childElementCount) summary.append(rest);
    return { rows, summary };
  }

  function openGearEffect(trigger, selected, rows, total, skill) {
    const copy = currentCopy();
    const labels = gearSummaryCopy();
    const dialog = node("dialog", "gear-effect-detail");
    dialog.setAttribute("aria-label", skill ? copy.soulSkillTotal : copy.stoneTotal);
    const header = node("div", "gear-inspector-header");
    const close = node("button", "gear-close");
    close.type = "button";
    close.setAttribute("aria-label", copy.snapshotClose);
    close.autofocus = true;
    close.addEventListener("click", () => dialog.close());
    header.append(textNode("h3", dialog.getAttribute("aria-label")), close);
    const body = node("div", "gear-effect-body");
    dialog.append(header, body);
    const skills = skill ? resolveLoadoutView(state.profile).data?.equipment?.skill?.skillList : null;
    const categories = new Map((Array.isArray(skills) ? skills : []).map(entry =>
      [localizeOfficialText(entry.name, entry.id), entry.category]));
    const group = row => skill ? categories.get(row.name) : row.isAmplification;
    const value = row => skill ? copy.soulSkillLevel.replace("{value}", row.level) : row.valueText;
    function display(row) {
      const title = node("div", "gear-effect-title");
      if (skill) title.append(createImage(row.icon, ""));
      else title.append(createImage("./assets/character-stone.png", ""));
      title.append(textNode("h4", row.name), textNode("b", value(row)));
      const ratio = node("div", "gear-effect-ratio");
      ratio.append(textNode("span", skill ? labels.skillShare : labels.stoneShare),
        textNode("strong", row.count + " / " + total), textNode("b", gearPercent(row.count, total)));
      const meter = node("div", "gear-effect-meter");
      const fill = node("i");
      fill.style.width = Math.min(100, row.count * 100 / total) + "%";
      meter.append(fill);
      body.dataset.group = skill ? "attack" : gearStoneGroup(row);
      body.replaceChildren(title, ratio, meter);
      if (!skill && row.isAmplification && row.unit !== "%")
        body.append(textNode("p", "+" + row.value + " ÷ 100 = " + row.valueText));
      const related = rows.filter(candidate => candidate !== row && group(candidate) === group(row));
      if (related.length) body.append(textNode("h5", labels.related));
      for (const candidate of related) {
        const item = node("button", "gear-effect-option");
        item.type = "button";
        if (skill) item.append(createImage(candidate.icon, ""));
        item.append(textNode("strong", candidate.name),
          textNode("small", skill ? copy.equippedItems.replace("{value}", candidate.count) : candidate.detailText),
          textNode("b", value(candidate)), node("i", "gear-chevron"));
        item.addEventListener("click", () => {
          display(candidate);
          close.focus({ preventScroll: true });
          dialog.scrollTop = 0;
        });
        body.append(item);
      }
    }
    display(selected);
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    });
    trigger.closest("#character-equipment").append(dialog);
    dialog.showModal();
  }

  function renderSetSummary(items, details, forArcana = false) {
    const groups = new Map();
    const missing = [];
    for (const item of items) {
      const detail = details[item.slotPos];
      const set = detail?.set;
      const id = number(item.id || item.itemId || detail?.id);
      if (!set || (!set.name && !set.bonuses?.length)) {
        if (id > 0) missing.push(id);
        continue;
      }
      const resolved = window.NotMeterCharacterQrGear?.resolveSet?.(set.id, set.name, id) || set;
      const key = resolved.id ? "id:" + resolved.id : resolved.name ? "name:" + resolved.name : "slot:" + item.slotPos;
      if (!groups.has(key)) groups.set(key, { item, ids: new Set(), count: 0, members: [], tiers: new Map() });
      const group = groups.get(key);
      group.name ||= resolved.name;
      group.fallback ||= resolved.fallback;
      group.count = Math.max(group.count, number(set.equippedCount));
      group.members.push(item);
      if (id > 0) group.ids.add(id);
      for (const member of Array.isArray(set.items) ? set.items : []) {
        if (number(member?.id) > 0) group.ids.add(number(member.id));
      }
      for (const tier of Array.isArray(set.bonuses) ? set.bonuses : []) {
        const degree = number(tier?.degree);
        if (degree <= 0) continue;
        if (!group.tiers.has(degree)) group.tiers.set(degree, new Set());
        for (const line of Array.isArray(tier.descriptions) ? tier.descriptions : []) {
          const effect = localizeEffect(line);
          if (effect) group.tiers.get(degree).add(effect);
        }
      }
    }
    if (!groups.size) return forArcana ? [] : document.createDocumentFragment();
    const terms = profileTerms?.locale === state.locale ? profileTerms : null;
    const sets = [...groups.values()].map(group => {
      const count = Math.max(group.count, group.members.length + missing.filter(id => group.ids.has(id)).length);
      const source = group.name || group.fallback;
      const name = source ? terms?.translate(source, "set", "arcana") || localizeOfficialText(source)
        : localizedItem(group.item);
      const tiers = [...group.tiers].sort(([a], [b]) => a - b).map(([degree, lines]) => ({
        degree, active: degree <= count, label: (terms?.ui.pieces || "{0}").replace("{0}", degree), effect: [...lines].join(" · "),
      }));
      const members = forArcana ? items.filter(item => group.members.includes(item) ||
        (!details[item.slotPos]?.set && group.ids.has(number(item.id || item.itemId || details[item.slotPos]?.id)))) : group.members;
      return { name: name || "—", count, tiers, members };
    });
    if (forArcana) return sets;
    const summary = node("section", "equipment-stone-summary character-set-summary");
    const heading = node("div", "equipment-summary-heading");
    heading.append(textNode("strong", terms?.ui.sets || (state.locale === "ko" ? "세트 효과" : "Set bonuses")));
    summary.append(heading);
    for (const { name, count, tiers: effects } of sets) {
      const entry = node("div", "character-set-entry");
      const title = textNode("strong", name, "character-set-name");
      title.append(textNode("span", "×" + count, "character-set-count"));
      entry.append(title);
      const tiers = node("ul", "character-set-tiers");
      for (const { active, label, effect } of effects) {
        const row = node("li", active ? "is-active" : "");
        row.append(textNode("b", label), textNode("span", effect));
        tiers.append(row);
      }
      entry.append(tiers);
      summary.append(entry);
    }
    return summary;
  }

  function gearPercent(count, total) {
    return (count * 100 / total).toLocaleString(state.locale, { maximumFractionDigits: 1 }) + "%";
  }

  function gearStoneGroup(row) {
    if (row.isAmplification) return "boost";
    const term = profileTerms?.locale === state.locale &&
      profileTerms.stone({ StatId: row.id, Name: row.sourceName });
    const id = term?.id || row.id;
    if (/^(?:HPMax|MPMax)$/i.test(id) || /^(?:생명력|정신력|HP|MP|生命力|精神力)$/i.test(row.sourceName)) return "resource";
    if (term?.defense || /Resist|Defense|Decrease|Block|Evasion|Tolerance/i.test(id) ||
        /저항|내성|방어|막기|회피|Resist|Defense|Block|Evasion|Tolerance|防禦|抵抗|格擋|迴避|耐性/i.test(row.sourceName)) return "defense";
    if (/Damage|Attack|Critical|Accuracy|HardHit|Perfect/i.test(id) ||
        /공격|치명타|명중|Attack|Critical|Accuracy|攻擊|暴擊|命中/i.test(row.sourceName)) return "attack";
    return "other";
  }

  function renderMagicStoneSummary(items, details) {
    const copy = currentCopy();
    const labels = gearSummaryCopy();
    const rows = collectMagicStoneTotals(items, details);
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    const summary = node("section", "equipment-stone-summary");
    const heading = node("div", "gear-stone-heading");
    heading.append(textNode("strong", state.locale === "ko" ? "장착 마석 합계" : copy.stoneTotal),
      textNode("span", labels.total.replace("{n}", total)));
    summary.append(heading);
    if (!total) {
      summary.append(textNode("span", copy.emptyOption, "empty-detail"));
      return { rows, summary };
    }
    const groups = { boost: [], attack: [], defense: [], resource: [], other: [] };
    for (const row of rows) groups[gearStoneGroup(row)].push(row);
    const bar = node("div", "gear-stone-distribution");
    bar.setAttribute("aria-hidden", "true");
    const grid = node("div", "gear-stone-groups");
    for (const [key, options] of Object.entries(groups)) {
      if (!options.length) continue;
      const count = options.reduce((sum, row) => sum + row.count, 0);
      const segment = node("i");
      segment.dataset.group = key;
      segment.style.flexGrow = count;
      bar.append(segment);
      const column = node("section", "gear-stone-group");
      column.dataset.group = key;
      const title = node("h4");
      title.append(textNode("strong", labels[key]), textNode("b", count + (state.locale === "ko" ? "개" : "")),
        textNode("small", gearPercent(count, total)));
      column.append(title);
      for (const row of options) {
        const item = node("button", "equipment-stone-summary-item" + (row.isAmplification ? " amplification" : ""));
        item.type = "button";
        item.setAttribute("aria-haspopup", "dialog");
        const identity = node("span");
        identity.append(textNode("strong", row.name), textNode("small", row.detailText));
        item.append(identity, textNode("b", row.valueText));
        item.addEventListener("click", () => openGearEffect(item, row, rows, total, false));
        column.append(item);
      }
      grid.append(column);
    }
    summary.append(bar, grid);
    return { rows, summary };
  }

  function collectSoulSkillTotals(items, details) {
    const totals = new Map();
    for (const item of items) {
      const detail = details[String(item.slotPos)] || {};
      for (const skill of Array.isArray(detail.subSkills) ? detail.subSkills : []) {
        const name = localizeOfficialText(skill?.name, skill?.id);
        if (!name) continue;
        const key = String(skill.id || name);
        const current = totals.get(key) || { name, icon: characterSkillIcon(skill), level: 0, count: 0 };
        current.level += number(skill.level);
        current.count += 1;
        if (!current.icon) current.icon = characterSkillIcon(skill);
        totals.set(key, current);
      }
    }
    return [...totals.values()].sort((left, right) =>
      right.level - left.level || left.name.localeCompare(right.name, "ko"));
  }

  function collectMagicStoneTotals(items, details) {
    const totals = new Map();
    for (const item of items) {
      const detail = details[String(item.slotPos)] || {};
      for (const stone of Array.isArray(detail.magicStoneStat) ? detail.magicStoneStat : []) {
        const name = localizedStone(stone);
        const rawValue = String(stone?.value ?? "").replace(/,/g, "");
        const match = rawValue.match(/[+-]?\d+(?:\.\d+)?/);
        if (!name || !match) continue;
        const combined = frontBackStatId(stone);
        const percent = /[%％]/.test(rawValue);
        const unit = percent || combined ? "%" : "";
        const id = combined || stone.id;
        const key = `${id || name}|${unit}`;
        const current = totals.get(key) || { id, name, sourceName: String(stone.name || name), unit, value: 0, count: 0 };
        current.value += Number(match[0]) / (combined && !percent ? 100 : 1);
        current.count += 1;
        totals.set(key, current);
      }
    }
    return [...totals.values()].sort((left, right) => {
      const priority = stoneEffectPriority(left) - stoneEffectPriority(right);
      if (priority) return priority;
      if (stoneEffectPriority(left) === 0) {
        const leftPercent = left.unit === "%" ? left.value : left.value / 100;
        const rightPercent = right.unit === "%" ? right.value : right.value / 100;
        if (leftPercent !== rightPercent) return rightPercent - leftPercent;
      }
      return left.name.localeCompare(right.name, "ko");
    })
      .map(row => {
        const isAmplification = stoneEffectPriority(row) === 0;
        const shouldConvert = isAmplification && row.unit !== "%";
        const displayedValue = shouldConvert ? row.value / 100 : row.value;
        const value = Number.isInteger(displayedValue)
          ? String(displayedValue)
          : displayedValue.toFixed(2).replace(/\.?0+$/, "");
        return {
          ...row,
          isAmplification,
          valueText: `+${value}${shouldConvert ? "%" : row.unit}`,
          detailText: shouldConvert
            ? formatCopy("stoneOriginal", { count: row.count, value: row.value })
            : formatCopy("stoneCount", { count: row.count }),
        };
      });
  }

  function openEquipmentSnapshot(button) {
    if (currentOfficialRegion() === "ww") return;
    const copy = currentCopy();
    openCharacterSnapshot(button, {
      label: copy.equipmentSnapshot,
      failed: copy.equipmentSnapshotFailed,
      renderer: "createBlob",
      model: buildEquipmentSnapshotModel,
      suffix: "장비-스냅샷",
    });
  }

  function buildEquipmentSnapshotModel() {
    const copy = currentCopy();
    const loadout = resolveLoadoutView(state.profile);
    const data = loadout.data;
    const details = data?.itemDetails || {};
    const equipped = data?.equipment?.equipment?.equipmentList;
    const items = (Array.isArray(equipped) ? equipped : [])
      .filter(item => !String(item.slotPosName).startsWith("Arcana"))
      .sort((a, b) => Number(a.slotPos) - Number(b.slotPos));
    const gear = items.filter(item => !ACCESSORY_SLOT_TYPES.has(String(item.slotPosName)));
    const accessories = items.filter(item => ACCESSORY_SLOT_TYPES.has(String(item.slotPosName)))
      .sort((a, b) => equipmentDetailPriority(b, details) - equipmentDetailPriority(a, details) ||
        Number(a.slotPos) - Number(b.slotPos));
    const cape = gear.findIndex(item => item.slotPosName === "Cape");
    if (cape > 4) gear.splice(4, 0, gear.splice(cape, 1)[0]);
    const snapshotItem = item => buildEquipmentSnapshotItem(item, equipmentCardDetail(item, details) || {});
    return {
      ...buildCharacterSnapshotHeader(data, loadout.type, copy.equipmentSnapshot),
      background: safeImageUrl("./assets/backgrounds/sanctuary.webp"),
      stoneIcon: safeImageUrl("./assets/character-stone.png"),
      soulSkills: collectSoulSkillTotals(items, details).map(row => ({
        ...row,
        icon: row.icon && safeImageUrl(row.icon),
        valueText: copy.soulSkillLevel.replace("{value}", row.level),
      })),
      stones: collectMagicStoneTotals(items, details),
      gear: gear.map(snapshotItem),
      accessories: accessories.map(snapshotItem),
      labels: {
        combatPower: copy.combatPower,
        itemLevel: copy.itemLevel,
        soulSkills: copy.soulEngraving,
        manastoneTotals: state.locale === "ko" ? "마석 합계" : copy.snapshotManastones,
        gear: copy.gearTab,
        accessories: copy.accessoryTab,
        itemStones: copy.snapshotItemStones,
        none: copy.none,
      },
    };
  }

  function buildEquipmentSnapshotItem(item, detail) {
    const stats = entries => (Array.isArray(entries) ? entries : [])
      .map(statParts).filter(stat => stat.name || stat.value);
    const soul = stats(detail.subStats);
    for (const skill of Array.isArray(detail.subSkills) ? detail.subSkills : []) {
      const icon = characterSkillIcon(skill);
      soul.push({
        name: localizeOfficialText(skill.name, skill.id) || "—",
        value: `+${number(skill.level)}`,
        icon: icon && safeImageUrl(icon),
        skill: true,
      });
    }
    const stones = (Array.isArray(detail.magicStoneStat) ? detail.magicStoneStat : [])
      .map((stone, index) => {
        const formatted = equipmentSnapshotStone(stone, index);
        return {
          ...formatted,
          value: formatted.valueText.replace(/^\d/, "+$&"),
          icon: stone.icon && safeImageUrl(stone.icon),
          isAmplification: formatted.priority === 0,
        };
      })
      .sort((left, right) => left.priority - right.priority ||
        (left.priority === 0 ? right.percentValue - left.percentValue : 0) ||
        left.index - right.index);
    const gods = (Array.isArray(detail.godStoneStat) ? detail.godStoneStat : []).map(stone => ({
      name: localizedItem(stone) || "—",
      icon: stone.icon && safeImageUrl(stone.icon),
      value: String(stone.value ?? ""),
      description: snapshotGodEffect(stone.desc),
      god: true,
    }));
    return {
      name: localizedItem(item) || "—",
      icon: item.icon && safeImageUrl(item.icon),
      grade: String(item.grade || "Common"),
      gradeName: localizeOfficialText(detail.gradeName || ""),
      level: number(detail.level),
      enhanceText: `+${number(item.enchantLevel)}`,
      exceedLevel: Math.max(0, Math.trunc(number(item.exceedLevel))),
      slotName: equipmentSlot(item),
      soul, stones, gods,
    };
  }

  function snapshotGodEffect(description) {
    const text = localizeEffect(description || "");
    if (state.locale === "ko") {
      const match = text.match(/^공격 시,\s*([\d.]+%) 확률로 (최대 \d+인|단일 대상)에게 (?:광역 )?(\S+) 속성 대미지 ([\d,]+) 부여\s*효과 발동 쿨타임\s*:\s*([\d.]+초)(?:\s*동일한 신석을 여러 개 착용 시 한 개의 효과만 적용됩니다\.)?$/);
      if (match) {
        const [, chance, target, element, damage, cooldown] = match;
        return [chance + " 확률", target, element + " 피해 " + formatNumber(Number(damage.replace(/,/g, ""))), "재사용 " + cooldown].join(" · ");
      }
    }
    return text.replace(/\s*\n+\s*/g, " · ");
  }

  function equipmentSnapshotStone(stone, index) {
    const name = localizedStone(stone) || "—";
    const rawValue = String(stone?.value ?? "").replace(/,/g, "").trim();
    const match = rawValue.match(/[+-]?\d+(?:\.\d+)?/);
    const priority = stoneEffectPriority(stone);
    let valueText = rawValue;
    let percentValue = 0;
    if (match) {
      const numericValue = Number(match[0]);
      percentValue = /[%％]/.test(rawValue) ? numericValue : numericValue / 100;
      if ((priority === 0 || frontBackStatId(stone)) && !/[%％]/.test(rawValue)) {
        const converted = Number.isInteger(percentValue)
          ? String(percentValue)
          : percentValue.toFixed(2).replace(/\.?0+$/, "");
        valueText = `${percentValue > 0 ? "+" : ""}${converted}%`;
      }
    }
    return {
      name,
      index,
      priority,
      percentValue,
      valueText,
      text: `${name} ${valueText}`.trim(),
    };
  }

  function equipmentSnapshotSlotLabel(value) {
    const slot = String(value || "").trim();
    const labels = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
      ko: {
        MainHand: "무기", SubHand: "가더", Helmet: "투구", Head: "투구", Shoulder: "견갑",
        Torso: "상의", Pants: "하의", Gloves: "장갑", Boots: "장화", Cape: "망토",
        Pendant: "펜던트", Necklace: "목걸이", Earring1: "귀걸이 1", Earring2: "귀걸이 2",
        Ring1: "반지 1", Ring2: "반지 2", Bracelet1: "팔찌 1", Bracelet2: "팔찌 2",
        Belt: "허리띠", Waist: "허리띠", Shoes: "장화", Brooch1: "브로치 1", Brooch2: "브로치 2", Amulet: "아뮬렛",
        Rune1: "룬 1", Rune2: "룬 2", Seal1: "인장 1", Seal2: "인장 2",
      },
      en: {
        MainHand: "Main hand", SubHand: "Off hand", Helmet: "Helmet", Head: "Helmet", Shoulder: "Shoulders",
        Torso: "Chest", Pants: "Legs", Gloves: "Gloves", Boots: "Boots", Cape: "Cape",
        Pendant: "Pendant", Necklace: "Necklace", Earring1: "Earring 1", Earring2: "Earring 2",
        Ring1: "Ring 1", Ring2: "Ring 2", Bracelet1: "Bracelet 1", Bracelet2: "Bracelet 2",
        Belt: "Belt", Waist: "Belt", Shoes: "Boots", Brooch1: "Brooch 1", Brooch2: "Brooch 2", Amulet: "Amulet",
        Rune1: "Rune 1", Rune2: "Rune 2", Seal1: "Seal 1", Seal2: "Seal 2",
      },
      "zh-TW": {
        MainHand: "主手武器", SubHand: "副手武器", Helmet: "頭盔", Shoulder: "護肩",
        Torso: "上衣", Pants: "下衣", Gloves: "手套", Boots: "鞋子", Cape: "披風",
        Pendant: "墜飾", Necklace: "項鍊", Earring1: "耳環 1", Earring2: "耳環 2",
        Ring1: "戒指 1", Ring2: "戒指 2", Bracelet1: "手鐲 1", Bracelet2: "手鐲 2",
        Belt: "腰帶", Brooch1: "胸針 1", Brooch2: "胸針 2", Amulet: "護符",
        Rune1: "符文 1", Rune2: "符文 2", Seal1: "印章 1", Seal2: "印章 2",
      },
    }, true);
    if (state.locale === "vi") return labels.en[slot] || slot;
    if (globalThis.NotMeterI18n?.supported.indexOf(state.locale) > 2) {
      const name = labels.ko[slot] || labels.en[slot] || slot;
      const parts = name.match(/^(.*?)(\s+\d+)$/);
      return parts ? globalThis.NotMeterI18n.game(parts[1], state.locale) + parts[2] : globalThis.NotMeterI18n.game(name, state.locale);
    }
    return labels[state.locale]?.[slot] || labels.ko[slot] ||
      slot.replace(/([a-z])([A-Z0-9])/g, "$1 $2");
  }

  function appendCharacterSnapshotAction(section, label, waiting, waitingMessage, handler, extraClass) {
    const head = section.querySelector(".character-section-head");
    if (!head) return;
    let actions = head.querySelector(".character-section-actions");
    if (!actions) {
      actions = node("div", "character-section-actions");
      const count = head.querySelector(".character-section-count");
      if (count) actions.append(count);
      head.append(actions);
    }
    const button = node("button", `equipment-snapshot-button ${extraClass}`);
    button.type = "button";
    const icon = node("span", "equipment-snapshot-button-icon");
    icon.setAttribute("aria-hidden", "true");
    button.append(icon, textNode("span", label));
    button.setAttribute("aria-haspopup", "dialog");
    button.disabled = waiting;
    if (waiting && waitingMessage) button.title = waitingMessage;
    button.addEventListener("click", () => handler(button));
    actions.append(button);
  }

  function openSkillSnapshot(button) {
    const copy = currentCopy();
    openCharacterSnapshot(button, {
      label: copy.skillSnapshot,
      failed: copy.skillSnapshotFailed,
      renderer: "createSkillBlob",
      dialogClass: "skill-snapshot-dialog",
      model: buildSkillSnapshotModel,
      suffix: "스킬-스냅샷",
    });
  }

  function openArcanaSnapshot(button) {
    const copy = currentCopy();
    openCharacterSnapshot(button, {
      label: copy.arcanaSnapshot,
      failed: copy.arcanaSnapshotFailed,
      renderer: "createArcanaBlob",
      model: buildArcanaSnapshotModel,
      suffix: "아르카나-스냅샷",
    });
  }

  function appendEquipmentPreview(preview, image) {
    const zoom = node("button", "equipment-image-zoom");
    zoom.type = "button";
    zoom.setAttribute("aria-pressed", "false");
    zoom.setAttribute("aria-label", image.alt + (state.locale === "ko" ? " 확대" : " +"));
    zoom.append(image);
    zoom.addEventListener("click", event => {
      const box = image.getBoundingClientRect();
      const x = event.detail ? (event.clientX - box.left) / box.width : .5;
      const y = event.detail ? (event.clientY - box.top) / box.height : .5;
      const enlarge = zoom.getAttribute("aria-pressed") !== "true";
      zoom.setAttribute("aria-pressed", String(enlarge));
      preview.scrollLeft = enlarge ? image.clientWidth * x - preview.clientWidth / 2 : 0;
      preview.scrollTop = enlarge ? image.clientHeight * y - preview.clientHeight / 2 : 0;
    });
    preview.append(zoom);
  }

  function openCharacterSnapshot(button, options) {
    const copy = currentCopy();
    const dialog = node("dialog", "character-snapshot-dialog");
    if (options.dialogClass) dialog.classList.add(options.dialogClass);
    dialog.setAttribute("aria-label", options.label);
    const header = node("header", "character-snapshot-heading");
    const close = node("button", "character-snapshot-close");
    close.append(characterRankingIcon("close"));
    close.type = "button";
    close.autofocus = true;
    close.setAttribute("aria-label", copy.snapshotClose);
    header.append(textNode("h2", options.label), close);

    const preview = node("div", "character-snapshot-preview");
    const footer = node("footer", "character-snapshot-footer");
    const status = textNode("span", copy.characterSnapshotBusy);
    status.setAttribute("role", "status");
    const retry = node("button", "character-snapshot-copy");
    const confirmed = { ko: "복사 완료", en: "Copied", "zh-TW": "已複製", "ja-JP": "コピー済み",
      "de-DE": "Kopiert", "fr-FR": "Copié", "es-ES": "Copiado", "pt-BR": "Copiado", "ru-RU": "Скопировано", vi: "Đã sao chép" };
    let resetCopy;
    function showCopyState(done) {
      clearTimeout(resetCopy);
      retry.toggleAttribute("data-copied", done);
      retry.replaceChildren(characterRankingIcon(done ? "check" : "copy"), done && confirmed[state.locale] || copy.snapshotCopy);
      if (done) resetCopy = setTimeout(() => showCopyState(false), 2000);
    }
    showCopyState(false);
    retry.type = "button";
    retry.disabled = true;
    const download = textNode("a", copy.snapshotSave);
    download.prepend(characterRankingIcon("download"));
    download.hidden = true;
    const character = String(state.profile?.info?.profile?.characterName || "NotMeter");
    download.download = character.replace(/[\\/:*?"<>|]/g, "-") + "-" + options.suffix + ".png";
    footer.append(status, download, retry);
    dialog.append(header, preview, footer);
    document.body.append(dialog);
    let url;
    dialog.addEventListener("close", () => {
      clearTimeout(resetCopy);
      if (url) URL.revokeObjectURL(url);
      dialog.remove();
      if (button.isConnected) button.focus({ preventScroll: true });
    }, { once: true });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.showModal();

    const imageReady = Promise.resolve().then(() =>
      globalThis.NotMeterEquipmentSnapshot[options.renderer](options.model())
    );
    let blob;
    imageReady.then(result => {
      if (!dialog.open) return;
      blob = result;
      url = URL.createObjectURL(result);
      const image = node("img");
      image.alt = character + " · " + options.label;
      image.src = url;
      appendEquipmentPreview(preview, image);
      download.href = url;
      download.hidden = false;
      status.textContent = "";
    }).catch(() => {
      if (dialog.open) status.textContent = options.failed;
    });

    async function copyImage(source) {
      showCopyState(false);
      retry.disabled = true;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": source })]);
        if (dialog.open) {
          status.textContent = copy.characterSnapshotCopied;
          showCopyState(true);
        }
      } catch {
        try { await imageReady; } catch { return; }
        if (dialog.open) {
          status.textContent = copy.snapshotCopyBlocked;
        }
      } finally {
        retry.disabled = !blob;
      }
    }
    retry.addEventListener("click", () => void copyImage(blob));
    void copyImage(imageReady);
  }

  function skillPortraitUrl(profile, region) {
    const game = { kr: "aion2", tw: "aion2_tw", ww: "aion2global" }[region];
    if (!game || !profile?.profileImage || profile.nameHidden === true) return "";
    try {
      const url = new URL(profile.profileImage, "https://profileimg.plaync.com");
      const server = url.searchParams.get("gameServerKey");
      const key = url.searchParams.get("charKey");
      if (url.origin !== "https://profileimg.plaync.com" || url.username || url.password ||
          url.pathname !== "/game_profile_images/" + game + "/images" ||
          !/^[1-9]\d{0,8}$/.test(server) || Number(server) !== Number(profile.serverId) ||
          !/^\d{1,24}$/.test(key)) return "";
      const source = url.origin + url.pathname + "?gameServerKey=" + server + "&charKey=" + key;
      return "https://images.weserv.nl/?url=" + encodeURIComponent(source) + "&w=584&maxage=1d";
    } catch { return ""; }
  }

  function buildSkillSnapshotModel() {
    const copy = currentCopy();
    const loadoutView = resolveLoadoutView(state.profile);
    const visibleData = loadoutView.data;
    const selection = currentCharacterTraits();
    const profile = state.profile?.info?.profile;
    const job = canonicalJobName(visibleData?.info?.profile?.className || profile?.className);
    const crest = { 검성: "Gladiator", 수호성: "Templar", 살성: "Assassin", 궁성: "Ranger",
      마도성: "Sorcerer", 정령성: "Elementalist", 치유성: "Cleric", 호법성: "Chanter", 권성: "Fighter" }[job];
    const terms = arcanaSheetTerms[state.locale] || arcanaSheetTerms.en;
    const skills = Array.isArray(visibleData?.equipment?.skill?.skillList)
      ? visibleData.equipment.skill.skillList.map(skill => ({ ...skill, skillLevel: globalThis.NotMeterCharacterBuilds.level(selection, skill.id, skill.category, skill.skillLevel) })) : [];
    const groups = [
      [copy.activeSkills, skills.filter(skill => !["dp", "passive"].includes(String(skill.category).toLowerCase()))],
      [copy.stigmaSkills, skills.filter(skill => String(skill.category).toLowerCase() === "dp")],
      [copy.passiveSkills, skills.filter(skill => String(skill.category).toLowerCase() === "passive")],
    ].map(([name, rows]) => {
      rows.sort((left, right) => Number(right.skillLevel) - Number(left.skillLevel) ||
        String(left.name).localeCompare(String(right.name), "ko"));
      const totalLevel = rows.reduce((sum, skill) => sum + number(skill.skillLevel), 0);
      return {
        name,
        totalLevel,
        totalText: formatNumber(totalLevel),
        countText: formatNumber(rows.length) + (state.locale === "ko" ? "개" : state.locale === "zh-TW" ? "個" : ""),
        skills: rows.map(skill => ({
          name: localizeOfficialText(skill.name, skill.id) || "—",
          icon: characterSkillIcon(skill) ? safeImageUrl(characterSkillIcon(skill)) : "",
          levelText: `Lv.${number(skill.skillLevel)}`,
        })),
      };
    });
    return {
      ...buildCharacterSnapshotHeader(visibleData, loadoutView.type, copy.snapshotSkillKicker),
      layout: window.innerWidth <= 760 ? "mobile" : window.innerWidth < 1080 ? "compact" : "desktop",
      portrait: skillPortraitUrl(profile, currentOfficialRegion()),
      crest: crest ? safeImageUrl("./assets/jobs/UT_Class_" + crest + "_Large.png") : "",
      brandIcon: safeImageUrl("./assets/notmeter-mark.svg"),
      updatedAtText: visibleData?.fetchedAt ? formatDateTime(visibleData.fetchedAt) : "—",
      headerMetric: {
        label: terms[1],
        valueText: formatNumber(groups.reduce((sum, group) => sum + group.totalLevel, 0)),
      },
      groups,
      labels: {
        title: copy.skillSnapshot,
        total: terms[5],
        combatPower: copy.combatPower,
        itemLevel: copy.itemLevel,
        none: copy.none,
        footer: state.locale === "ko" ? "아이온2 공식 공개 정보" :
          copy.snapshotFooter.replace("{loadout}", loadoutView.type || copy.currentLoadout).split(" · ").pop(),
      },
    };
  }

  const arcanaSheetTerms = {
    ko: ["장착 카드", "스킬 총레벨", "총레벨", "기본", "강화", "합계", "미발동", "{tier}까지 {count}장"],
    en: ["Cards", "Skill levels", "Total", "Base", "Bonus", "Total", "Inactive", "{count} more for {tier}"],
    "zh-TW": ["裝備卡片", "技能總等級", "總等級", "基本", "強化", "合計", "未啟用", "距{tier}還差 {count} 張"],
    "ja-JP": ["装着カード", "スキル合計", "合計", "基本", "強化", "合計", "未発動", "{tier}まであと{count}枚"],
    "de-DE": ["Karten", "Skillstufen", "Gesamt", "Basis", "Bonus", "Summe", "Inaktiv", "Noch {count} für {tier}"],
    "fr-FR": ["Cartes", "Niv. de compétence", "Total", "Base", "Bonus", "Total", "Inactif", "Encore {count} pour {tier}"],
    "es-ES": ["Cartas", "Niveles de habilidad", "Total", "Base", "Mejora", "Total", "Inactivo", "Faltan {count} para {tier}"],
    "pt-BR": ["Cartas", "Níveis de habilidade", "Total", "Base", "Bônus", "Total", "Inativo", "Faltam {count} para {tier}"],
    "ru-RU": ["Карты", "Уровни умений", "Всего", "База", "Бонус", "Итого", "Неактивно", "До {tier} не хватает {count}"],
    vi: ["Thẻ", "Cấp kỹ năng", "Tổng", "Gốc", "Thêm", "Tổng", "Chưa kích hoạt", "Cần thêm {count} cho {tier}"],
  };

  function arcanaSheetSets(items, details, inactive, remaining, countLabel) {
    return renderSetSummary(items, details, true).map(set => {
      const name = tier => state.locale === "ko" ? `${tier.degree}세트` : tier.label;
      const tiers = set.tiers.filter(tier => tier.active).map(tier => ({
        label: name(tier), effect: tier.effect,
      }));
      if (!tiers.length && set.tiers.length) {
        const next = set.tiers[0];
        tiers.push({ label: inactive, effect: remaining.replace("{tier}", name(next)).replace("{count}", next.degree - set.count) });
      }
      return { name: set.name, countText: countLabel.replace("{value}", set.count), tiers };
    });
  }

  function buildArcanaSnapshotModel() {
    const copy = currentCopy();
    const loadoutView = resolveLoadoutView(state.profile);
    const visibleData = loadoutView.data;
    const allEquipment = Array.isArray(visibleData?.equipment?.equipment?.equipmentList)
      ? visibleData.equipment.equipment.equipmentList : [];
    const arcana = allEquipment.filter(item => String(item.slotPosName).startsWith("Arcana"))
      .sort((left, right) => Number(left.slotPos) - Number(right.slotPos));
    const details = visibleData?.itemDetails || {};
    const skillTotals = collectArcanaSkillTotals(arcana, details);
    const [cards, level, total, base, bonus, sum, inactive, remaining] = arcanaSheetTerms[state.locale] || arcanaSheetTerms.en;
    const gallery = arcanaGalleryCopy[state.locale] || arcanaGalleryCopy.en;
    const stats = collectArcanaStatTotals(arcana, details);
    const stamp = new Date(visibleData?.fetchedAt);
    return {
      ...buildCharacterSnapshotHeader(visibleData, loadoutView.type, copy.snapshotArcanaKicker),
      background: safeImageUrl("./assets/backgrounds/sanctuary.webp"),
      divineIcons: safeImageUrl("./assets/character-divine-stat-icons.webp"),
      stamp: visibleData?.fetchedAt && Number.isFinite(stamp.getTime())
        ? new Intl.DateTimeFormat(state.locale, { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit",
          day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(stamp) + " KST" : "—",
      headerMetric: {
        label: level,
        valueText: `+${formatNumber(skillTotals.reduce((sum, row) => sum + row.level, 0))}`,
      },
      skillTotals: skillTotals.map(row => ({
        ...row,
        icon: safeImageUrl(row.icon),
        valueText: copy.soulSkillLevel.replace("{value}", row.level),
      })),
      statTotals: stats.filter(row => DIVINE_STAT_TYPES.has(row.id)),
      sharedStats: stats.filter(row => !DIVINE_STAT_TYPES.has(row.id) && row.count > 1),
      sets: arcanaSheetSets(arcana, details, inactive, remaining, gallery[6]),
      cards: arcana.map(item => buildArcanaSnapshotItem(item, details[String(item.slotPos)] || {})),
      labels: {
        title: copy.arcanaSnapshot,
        itemLevel: copy.itemLevel,
        skillTotals: gallery[2],
        divine: state.locale === "ko" ? "주신 스탯 합계" : copy.divineStats,
        statTotals: copy.snapshotArcanaStats,
        cards, total, base, bonus, sum, stats: copy.stats,
        count: state.locale === "ko" ? "{value}종" : "{value}",
        none: copy.none,
      },
    };
  }

  function buildCharacterSnapshotHeader(visibleData, loadoutType, snapshotKicker) {
    const copy = currentCopy();
    const info = visibleData?.info || {};
    const profile = info.profile || {};
    const statList = Array.isArray(info.stat?.statList) ? info.stat.statList : [];
    const itemLevel = statList.find(item => item.type === "ItemLevel")?.value || 0;
    return {
      locale: state.locale,
      brandIcon: safeImageUrl("./assets/notmeter-icon.png?v=20260927-split"),
      jobIcon: safeImageUrl(jobIcon(profile.className)),
      characterName: profile.characterName || "—",
      serverName: characterServerName(profile) || "—",
      className: localizeOfficialText(profile.className) || "—",
      combatPowerIcon: safeImageUrl("./assets/combat-power.png"),
      combatPowerText: formatCompactCombatPower(profile.combatPower),
      itemLevelText: formatNumber(itemLevel),
      loadoutType: loadoutType || copy.currentLoadout,
      updatedAtText: `${copy.updatedAt} ${formatDateTime(visibleData?.fetchedAt)}`,
      snapshotKicker,
    };
  }

  function collectArcanaStatTotals(items, details) {
    const copy = currentCopy();
    const totals = new Map();
    for (const item of items) {
      const detail = details[String(item.slotPos)] || {};
      const stats = [
        ...(Array.isArray(detail.mainStats) ? detail.mainStats : []),
        ...(Array.isArray(detail.subStats) ? detail.subStats : []),
      ];
      for (const stat of stats) {
        const combined = frontBackStatId(stat);
        const name = combined ? localizedStone(stat) : localizeOfficialText(stat?.name);
        const base = snapshotNumericValue(stat?.value);
        const extra = snapshotNumericValue(stat?.extra);
        const unit = `${stat?.value ?? ""}${stat?.extra ?? ""}`.includes("%") ? "%" : "";
        if (!name || (!base && !extra)) continue;
        const key = `${combined || stat?.id || name}|${unit}`;
        const current = totals.get(key) || { id: combined || stat?.id, name, unit, base: 0, extra: 0, count: 0 };
        current.base += base;
        current.extra += extra;
        current.count += 1;
        totals.set(key, current);
      }
    }
    return [...totals.values()]
      .map(row => {
        const total = row.base + row.extra;
        return {
          ...row,
          valueText: snapshotSignedValue(total, row.unit),
          detailText: row.extra
            ? formatCopy("snapshotArcanaStatBreakdown", {
              base: snapshotPlainValue(row.base, row.unit),
              extra: snapshotPlainValue(row.extra, row.unit),
            })
            : copy.snapshotArcanaStatCards.replace("{value}", row.count),
        };
      })
      .sort((left, right) => right.base + right.extra - left.base - left.extra);
  }

  function buildArcanaSnapshotItem(item, detail) {
    const stats = [
      ...(Array.isArray(detail.mainStats) ? detail.mainStats : []),
      ...(Array.isArray(detail.subStats) ? detail.subStats : []),
    ].filter(Boolean).map(stat => {
      const base = snapshotNumericValue(stat.value);
      const extra = snapshotNumericValue(stat.extra);
      const unit = `${stat.value ?? ""}${stat.extra ?? ""}`.includes("%") ? "%" : "";
      return {
        id: stat.id, name: statParts(stat).name,
        baseText: snapshotPlainValue(base, unit),
        extraText: extra ? snapshotSignedValue(extra, unit) : "",
        totalText: snapshotPlainValue(base + extra, unit),
        valueText: snapshotSignedValue(base + extra, unit),
      };
    }).filter(stat => stat.name);
    const skills = (Array.isArray(detail.subSkills) ? detail.subSkills : []).map(skill => ({
      name: localizeOfficialText(skill.name, skill.id) || "—",
      icon: safeImageUrl(characterSkillIcon(skill)),
      levelText: `+${number(skill.level)}`,
    }));
    return {
      name: localizedItem(item) || "—",
      icon: safeImageUrl(item.icon || detail.icon),
      slot: number(String(item.slotPosName || "").replace(/^Arcana/i, "")) || number(item.slotPos) - 40,
      enhanceText: `+${number(item.enchantLevel)}`,
      stats,
      skills,
    };
  }

  function snapshotNumericValue(value) {
    const match = String(value ?? "").replace(/,/g, "").match(/[+-]?\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : 0;
  }

  function snapshotPlainValue(value, unit) {
    const text = Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, "");
    return `${text}${unit}`;
  }

  function snapshotSignedValue(value, unit) {
    return `${value > 0 ? "+" : ""}${snapshotPlainValue(value, unit)}`;
  }

  function equipmentDetailPriority(item, details) {
    const detail = details[String(item.slotPos)] || {};
    const hasSoulEngraving = (Array.isArray(detail.subStats) && detail.subStats.length > 0) ||
      (Array.isArray(detail.subSkills) && detail.subSkills.length > 0);
    const hasStone = (Array.isArray(detail.magicStoneStat) && detail.magicStoneStat.length > 0) ||
      (Array.isArray(detail.godStoneStat) && detail.godStoneStat.length > 0);
    return Number(hasSoulEngraving) + Number(hasStone);
  }

  function equipmentCardDetail(item, details) {
    const detail = details[String(item.slotPos)];
    if (!detail || Number(detail.id) !== Number(item.id)) return;
    if (detail.enchantLevel != null && item.enchantLevel != null && Number(detail.enchantLevel) !== Number(item.enchantLevel)) return;
    if (detail.exceedLevel != null && item.exceedLevel != null && Number(detail.exceedLevel) !== Number(item.exceedLevel)) return;
    return detail;
  }

  function markPendingEquipment(card) {
    card.classList.add("equipment-pending");
    card.setAttribute("aria-busy", String(!state.profileDetailsUnavailable));
  }

  function equipmentSlot(item) {
    if (state.locale === "ko") {
      if (item.slotPosName === "MainHand") return "주무기";
      if (item.slotPosName === "SubHand") return "보조무기";
    }
    return equipmentSnapshotSlotLabel(item.slotPosName);
  }

  function equipmentMetadata(item, detail) {
    const meta = node("span", "gear-meta");
    meta.append(textNode("span", equipmentSlot(item)));
    if (detail?.gradeName) meta.append(textNode("span", localizeOfficialText(detail.gradeName), "gear-grade"));
    if (number(detail?.level)) meta.append(textNode("span", currentCopy().itemLevel + " " + detail.level));
    return meta;
  }

  function equipmentTitle(item) {
    const title = node("span", "equipment-title");
    const exceedLevel = number(item.exceedLevel);
    if (exceedLevel > 0) {
      const exceed = node("span", "equipment-exceed-mark");
      if (exceedLevel >= 6) exceed.classList.add("equipment-exceed-high");
      if (exceedLevel === 7) exceed.classList.add("equipment-exceed-seven");
      exceed.setAttribute("aria-label", formatCopy("exceedStage", { value: exceedLevel }));
      exceed.append(textNode("span", String(exceedLevel)));
      title.append(exceed);
    }
    title.append(
      textNode("span", `+${number(item.enchantLevel)}`, "equipment-enhance-value"),
      textNode("strong", localizedItem(item) || "—"),
    );
    return title;
  }

  function renderEquipmentCard(item, details, group) {
    const detail = equipmentCardDetail(item, details);
    const card = node("article", `equipment-card equipment-grade-${item.grade || "Common"}`);
    const head = node("div", "gear-heading");
    const identity = node("button", "equipment-identity");
    identity.type = "button";
    identity.dataset.slot = item.slotPos;
    const icon = node("span", "equipment-icon");
    icon.append(createImage(item.icon, ""));
    const itemCopy = node("span", "equipment-copy");
    itemCopy.append(equipmentMetadata(item, detail), equipmentTitle(item));
    identity.append(icon, itemCopy);
    head.append(identity);
    card.append(head);
    if (!detail) {
      markPendingEquipment(card);
      identity.disabled = true;
      return card;
    }
    const options = renderEquipmentOptions(detail);
    const fold = node("button", "equipment-fold");
    fold.type = "button";
    options.id = "gear-options-" + item.slotPos;
    fold.setAttribute("aria-controls", options.id);
    fold.setAttribute("aria-expanded", "true");
    fold.setAttribute("aria-label", localizedItem(item) + " · " + currentCopy().basicOptions);
    fold.append(node("i", "gear-chevron"));
    fold.addEventListener("click", () => {
      options.hidden = !options.hidden;
      fold.setAttribute("aria-expanded", String(!options.hidden));
    });
    head.append(fold);
    card.append(options);
    identity.setAttribute("aria-haspopup", "dialog");
    identity.addEventListener("click", () => openEquipmentInspector(identity, item, group, details));
    card.addEventListener("click", event => {
      if (event.target.closest("button, a, summary, details") || window.getSelection()?.toString()) return;
      identity.click();
    });
    return card;
  }

  function renderEquipmentOptions(detail) {
    const copy = currentCopy();
    const options = node("div", "equipment-options");
    const basic = node("div", "equipment-identity-options");
    basic.append(textNode("h6", copy.basicOptions));
    const list = node("ul");
    const base = [...(Array.isArray(detail.mainStats) ? detail.mainStats : []),
      ...(Array.isArray(detail.surpassStats) ? detail.surpassStats : [])];
    for (const stat of base) {
      const { name, value } = statParts(stat);
      if (!name && !value) continue;
      const line = node("li");
      const parts = value.match(/^(.*) (\([+-].*\))$/);
      const amount = textNode("b", parts ? parts[1] : value);
      if (parts) amount.append(textNode("em", " " + parts[2]));
      line.append(textNode("span", name), " ", amount);
      list.append(line);
    }
    if (!list.childElementCount) list.append(textNode("li", copy.emptyOption, "empty-detail"));
    basic.append(list);
    options.append(basic, renderSoulEngravingColumn(copy.soulEngraving, detail),
      renderStoneColumn(copy.manastones, detail));
    return options;
  }

  function openEquipmentInspector(trigger, initial, group, details) {
    const items = group.filter(item => equipmentCardDetail(item, details));
    let index = items.indexOf(initial);
    if (index < 0) return;
    const copy = currentCopy();
    const dialog = node("dialog", "equipment-inspector");
    dialog.dataset.profileKey = state.profileKey;
    dialog.setAttribute("aria-labelledby", "gear-inspector-heading");
    const body = node("div", "gear-inspector-body");
    const header = node("div", "gear-inspector-header");
    const heading = textNode("h3", copy.equipment);
    heading.id = "gear-inspector-heading";
    const close = node("button", "gear-close");
    close.type = "button";
    close.dataset.gearClose = "";
    close.setAttribute("aria-label", copy.snapshotClose);
    close.addEventListener("click", () => dialog.close());
    close.autofocus = true;
    header.append(heading, close);
    const rack = node("div", "gear-rack");
    if (items.length > 9) rack.classList.add("gear-rack-accessories");
    const showcase = node("div", "gear-showcase");
    const painting = node("div", "gear-painting");
    const detailPanel = node("div", "gear-inspector-options");
    const nav = node("div", "gear-inspector-nav");
    const caption = node("h4");
    const position = node("span");
    const buttons = items.map((item, slot) => {
      const button = node("button", "gear-choice");
      button.type = "button";
      button.title = localizedItem(item);
      button.setAttribute("aria-label", equipmentSlot(item) + " · " + button.title);
      button.append(createImage(item.icon, ""), textNode("span", equipmentSlot(item)),
        textNode("b", "+" + number(item.enchantLevel)));
      button.addEventListener("click", () => select(slot));
      rack.append(button);
      return button;
    });
    function step(delta) {
      const button = node("button", "gear-step");
      button.type = "button";
      button.dataset.gearStep = String(delta);
      button.disabled = items.length === 1;
      button.append(node("i", "gear-chevron"));
      button.addEventListener("click", () => select(index + delta));
      return button;
    }
    const previous = step(-1);
    const next = step(1);
    const options = node("div", "gear-item-options");
    painting.setAttribute("aria-live", "polite");
    nav.append(caption, previous, position, next);
    detailPanel.append(nav, options);
    showcase.append(painting, detailPanel);
    body.append(header, rack, showcase);
    dialog.append(body);
    function select(slot) {
      index = (slot + items.length) % items.length;
      const item = items[index];
      const detail = equipmentCardDetail(item, details);
      const label = equipmentSlot(item);
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      dialog.dataset.slot = item.slotPos;
      previous.setAttribute("aria-label", "← " + equipmentSlot(items[(index - 1 + items.length) % items.length]));
      next.setAttribute("aria-label", "→ " + equipmentSlot(items[(index + 1) % items.length]));
      position.textContent = (index + 1) + " / " + items.length;
      caption.textContent = state.locale === "ko" ? label + " 옵션" : label;
      const art = node("div", "gear-painting-art");
      const image = createImage(item.icon, "");
      image.loading = "eager";
      art.append(image);
      const kind = node("div", "gear-kind");
      if (detail.gradeName) kind.append(textNode("span", localizeOfficialText(detail.gradeName), "gear-grade"));
      kind.append(textNode("span", label));
      painting.className = "gear-painting equipment-grade-" + (item.grade || "Common");
      painting.replaceChildren(kind, art, equipmentTitle(item));
      if (number(detail.level)) painting.append(textNode("span", copy.itemLevel + " " + detail.level, "gear-level"));
      options.replaceChildren(renderEquipmentOptions(detail));
    }
    dialog.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      select(index + (event.key === "ArrowLeft" ? -1 : 1));
      if (rack.contains(document.activeElement)) buttons[index].focus({ preventScroll: true });
    });
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    select(index);
    trigger.closest("#character-equipment").append(dialog);
    dialog.showModal();
  }

  function renderSoulEngravingColumn(title, detail) {
    const column = node("div", "equipment-detail-column equipment-soul-column");
    column.append(textNode("h6", title));
    const list = node("ul");
    const stats = (Array.isArray(detail?.subStats) ? detail.subStats : [])
      .map(statParts)
      .filter(stat => stat.name || stat.value)
      .slice(0, 12);
    for (const stat of stats) {
      const option = node("li", "equipment-soul-stat");
      option.append(textNode("span", stat.name || "—"),
        textNode("b", stat.value || "—"));
      list.append(option);
    }
    const skills = (Array.isArray(detail?.subSkills) ? detail.subSkills : [])
      .slice(0, Math.max(0, 12 - stats.length));
    for (const skill of skills) {
      const option = node("li", "equipment-skill-option");
      option.append(createImage(characterSkillIcon(skill), ""),
        textNode("span", localizeOfficialText(skill.name, skill.id) || "—"),
        textNode("b", `Lv.${number(skill.level)}`));
      list.append(option);
    }
    if (!stats.length && !skills.length) list.append(textNode("li", currentCopy().emptyOption, "empty-detail"));
    column.append(list);
    return column;
  }

  function renderStoneColumn(title, detail) {
    const column = node("div", "equipment-detail-column equipment-stone-column");
    column.append(textNode("h6", title));
    const stones = node("div", "equipment-stone-grid");
    const entries = [
      ...(Array.isArray(detail?.magicStoneStat) ? detail.magicStoneStat.map(stone => ({ ...stone, kind: "magic" })) : []),
      ...(Array.isArray(detail?.godStoneStat) ? detail.godStoneStat.map(stone => ({ ...stone, kind: "god" })) : []),
    ].sort(compareStones);
    if (!entries.length) stones.append(textNode("span", currentCopy().emptyOption, "empty-detail"));
    for (const stone of entries.slice(0, 8)) {
      const tile = node("div", `equipment-stone equipment-stone-grade-${stone.grade || "Common"}${stoneHighlightClass(stone)}`);
      const stoneName = stone.kind === "god" ? localizedItem(stone) : localizedStone(stone);
      tile.append(createStoneImage(stone.icon, stoneName));
      const stoneCopy = node("span");
      stoneCopy.append(textNode("b", stoneName || "—"));
      if (stone.value != null) {
        const combined = stone.kind === "magic" && frontBackStatId(stone);
        const raw = String(stone.value);
        const value = combined ? equipmentSnapshotStone(stone, 0).valueText : /^\d/.test(raw) ? "+" + raw : raw;
        stoneCopy.append(textNode("em", value));
      }
      tile.append(stoneCopy);
      if (stone.kind === "god" && stone.desc) {
        const info = node("details", "gear-stone-info");
        const toggle = textNode("summary", "?");
        toggle.setAttribute("aria-label", stoneName);
        info.append(toggle, textNode("span", localizeEffect(stone.desc)));
        tile.append(info);
      }
      stones.append(tile);
    }
    column.append(stones);
    return column;
  }

  function stoneHighlightClass(stone) {
    if (stone.kind === "god") return " godstone";
    if (stoneEffectPriority(stone) !== 0) return "";
    const value = Number(String(stone.value ?? "").replace(/[\s,]/g, ""));
    return value === 100 ? " amplification" : " amplification-low";
  }

  function createStoneImage(src, alt) {
    // Official fallback, kept locally: https://assets.playnccdn.com/static-aion2/item/img/stone.png
    const fallback = new URL("./assets/character-stone.png", window.location.href).href;
    const image = createImage(src || fallback, alt);
    image.addEventListener("error", () => {
      if (image.src !== fallback) image.src = fallback;
      else image.style.visibility = "hidden";
    });
    return image;
  }

  function compareStones(left, right) {
    return Number(left.kind === "god") - Number(right.kind === "god") ||
      stoneGradePriority(right) - stoneGradePriority(left) ||
      stoneEffectPriority(left) - stoneEffectPriority(right) ||
      String(left.name || "").localeCompare(String(right.name || ""), "ko") ||
      String(left.value || "").localeCompare(String(right.value || ""), "ko");
  }

  function stoneGradePriority(stone) {
    const grade = String(stone?.grade || "Common");
    return ITEM_GRADE_PRIORITY[grade] || 0;
  }

  function stoneEffectPriority(stone) {
    const combined = frontBackStatId(stone);
    if (combined) return combined === "AmplifyFrontBackAttack" ? 0 : 4;
    const name = String(stone?.sourceName || stone?.name || "").replace(/\s+/g, " ");
    if (stone?.kind !== "god" && profileTerms?.locale === state.locale
      && profileTerms.stone({ StatId: stone?.id, Name: name }).boost) return 0;
    if (/피해\s*(?:량\s*)?증폭|Damage\s*(?:Amplification|Boost)|傷害增幅/i.test(name)) return 0;
    if (/공격력|Attack(?:\s*Power)?|攻擊力/i.test(name)) return 1;
    if (/치명타|Crit(?:ical)?|暴擊/i.test(name)) return 2;
    if (/명중|Accuracy|命中/i.test(name)) return 3;
    if (/방어|저항|막기|회피|생명력|Defense|Resistance|Block|Evasion|HP|防禦|抵抗|格擋|迴避|生命/i.test(name)) return 4;
    return 5;
  }

  const arcanaGalleryCopy = {
    ko: ["장착 {value}장", "세트 효과", "스킬 합계", "스냅샷", "카드 상세", "스킬 증가 합계", "{value}장"],
    en: ["Equipped {value}", "Set effects", "Skill totals", "Snapshot", "Card details", "Skill level increases", "{value}"],
    "zh-TW": ["已裝備 {value} 張", "套裝效果", "技能合計", "快照", "卡片詳情", "技能提升合計", "{value} 張"],
    "ja-JP": ["装着 {value}枚", "セット効果", "スキル合計", "スナップショット", "カード詳細", "スキル上昇値の合計", "{value}枚"],
    "de-DE": ["Ausgerüstet {value}", "Setboni", "Fertigkeiten", "Bild", "Kartendetails", "Fertigkeitsstufen gesamt", "{value}"],
    "fr-FR": ["Équipées {value}", "Bonus", "Compétences", "Capture", "Détails de la carte", "Total des bonus de compétence", "{value}"],
    "es-ES": ["Equipadas {value}", "Conjuntos", "Habilidades", "Captura", "Detalles de la carta", "Mejoras de habilidades", "{value}"],
    "pt-BR": ["Equipadas {value}", "Conjuntos", "Habilidades", "Capturar", "Detalhes da carta", "Aumentos de habilidades", "{value}"],
    "ru-RU": ["Надето {value}", "Комплекты", "Умения", "Снимок", "Сведения о карте", "Суммарный бонус умений", "{value}"],
    vi: ["Đã trang bị {value}", "Hiệu ứng bộ", "Kỹ năng", "Ảnh chụp", "Chi tiết thẻ", "Tổng cấp kỹ năng tăng thêm", "{value} thẻ"],
  };

  function renderArcana(items, details) {
    const copy = currentCopy();
    const [worn, setLabel, skillLabel, snapshotLabel, cardLabel, totalsLabel, countLabel] =
      arcanaGalleryCopy[state.locale] || arcanaGalleryCopy.en;
    const cards = items.slice().sort((a, b) => Number(a.slotPos) - Number(b.slotPos));
    const section = node("section", "ct-page ct-arc");
    section.id = "character-arcana";
    section.setAttribute("aria-label", copy.arcana);
    const head = node("div", "ct-head");
    const group = node("div", "ct-hgroup");
    const note = node("span", "ct-note");
    const [before, after] = worn.split("{value}");
    note.append(textNode("span", before), textNode("span", cards.length, "mono"), after);
    group.append(textNode("h2", copy.arcana), note);

    const ready = cards.length > 0 && cards.every(item => equipmentCardDetail(item, details));
    const sets = ready ? renderSetSummary(cards, details, true) : [];
    const actions = node("div", "ct-actions");
    const action = (label, enabled, run) => {
      const button = textNode("button", label, "ct-btn");
      button.type = "button";
      button.setAttribute("aria-haspopup", "dialog");
      button.disabled = !enabled;
      if (!enabled) button.title = !cards.length ? copy.none : state.profileDetailsUnavailable ? copy.refreshPartial : copy.equipmentSnapshotWaiting;
      button.addEventListener("click", () => run(button));
      actions.append(button);
      return button;
    };
    action(setLabel, ready, button => openArcanaDialog(button, setLabel, renderArcanaSets(sets)));
    action(skillLabel, ready, button =>
      openArcanaDialog(button, totalsLabel, renderArcanaSkillSummary(cards, details, totalsLabel, countLabel)));
    const snapshot = action("", ready && resolveLoadoutView(state.profile).data?.complete !== false, openArcanaSnapshot);
    snapshot.classList.add("arcana-snapshot-button");
    snapshot.setAttribute("aria-label", copy.arcanaSnapshot);
    snapshot.append(arcanaIcon("camera", 16), textNode("span", snapshotLabel));
    head.append(group, actions);
    section.append(head);

    const grid = node("div", "ct-showcase");
    for (const item of cards) {
      const card = node("article");
      const itemName = localizedItem(item);
      const art = node("button", "ct-art");
      art.type = "button";
      art.setAttribute("aria-label", `+${number(item.enchantLevel)} ${itemName || "—"}`);
      art.setAttribute("aria-haspopup", "dialog");
      const title = node("div");
      title.append(textNode("span", "+" + number(item.enchantLevel), "mono"), textNode("strong", itemName || "—"));
      art.append(createImage(item.icon, ""), title);
      card.append(art);
      const detail = equipmentCardDetail(item, details);
      if (detail) {
        const stats = renderArcanaStats(detail);
        card.append(stats);
        art.addEventListener("click", () => {
          const body = node("div", "ct-detailcard");
          const set = sets.find(value => value.members.includes(item));
          body.append(createImage(item.icon, ""));
          if (set) body.append(textNode("small", set.name));
          const label = node("h3");
          label.append(textNode("span", "+" + number(item.enchantLevel), "mono"), " " + (itemName || "—"));
          body.append(label, stats.cloneNode(true));
          openArcanaDialog(art, cardLabel, body);
        });
      } else {
        markPendingEquipment(card);
        art.disabled = true;
        card.append(textNode("p", state.profileDetailsUnavailable ? copy.refreshPartial : copy.equipmentSnapshotWaiting, "ct-stat"));
      }
      grid.append(card);
    }
    if (!cards.length) grid.append(textNode("div", copy.none, "ct-empty"));
    section.append(grid);
    return section;
  }

  function arcanaIcon(key, size) {
    const paths = {
      camera: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4zM15 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0z",
      check: "M20 6 9 17l-5-5",
      close: "M18 6 6 18M6 6l12 12",
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [name, value] of Object.entries({ width: size, height: size, viewBox: "0 0 24 24",
      fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": true }))
      svg.setAttribute(name, value);
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[key]);
    svg.append(path);
    return svg;
  }

  function openArcanaDialog(trigger, title, content) {
    const dialog = node("dialog", "ct-dialog");
    dialog.setAttribute("aria-label", title);
    const inner = node("div", "ct-in");
    const head = node("div", "ct-dialog-title");
    const close = node("button", "ct-ico");
    close.type = "button";
    close.autofocus = true;
    close.setAttribute("aria-label", currentCopy().snapshotClose);
    close.append(arcanaIcon("close", 17));
    head.append(textNode("h3", title), close);
    const body = node("div", "ct-dialog-body");
    body.append(content);
    inner.append(head, body);
    dialog.append(inner);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    trigger.closest("#character-arcana").append(dialog);
    dialog.showModal();
  }

  function renderArcanaStats(detail) {
    const stats = node("div", "ct-stats arcana-option-list");
    for (const line of basicItemOptions(detail)) {
      const stat = node("div", "ct-stat");
      const parts = line.match(/^(.+?)\s([-+−]?[\d,.~%]+)(?:\s\((.+)\))?$/);
      if (parts) {
        const value = textNode("span", parts[2], "mono");
        if (parts[3]) value.append(" ", textNode("span", "(" + parts[3] + ")", "cp"));
        stat.append(textNode("span", parts[1]), value);
      } else stat.textContent = line;
      stats.append(stat);
    }
    const skills = node("div", "ct-skills");
    for (const skill of Array.isArray(detail.subSkills) ? detail.subSkills : []) {
      const row = node("div", "ct-skill");
      const amount = textNode("b", `+${number(skill.level)}`);
      amount.className = "mono cp";
      row.append(createImage(characterSkillIcon(skill), ""),
        textNode("span", localizeOfficialText(skill.name, skill.id) || "—"), amount);
      skills.append(row);
    }
    if (skills.childElementCount) stats.append(skills);
    if (!stats.childElementCount) stats.append(textNode("p", currentCopy().emptyOption, "ct-stat"));
    return stats;
  }

  function renderArcanaTiers(set) {
    const tiers = node("div", "ct-tiers");
    for (const tier of set.tiers) {
      const row = node("p", tier.active ? "on" : "");
      const label = node("span");
      if (tier.active) label.append(arcanaIcon("check", 14));
      label.append(tier.label);
      row.append(label, tier.effect);
      tiers.append(row);
    }
    return tiers;
  }

  function renderArcanaSets(sets) {
    const list = node("div", "ct-sets long");
    if (!sets.length) list.append(textNode("p", currentCopy().none, "ct-empty"));
    for (const set of sets) {
      const group = node("div");
      const button = node("button");
      button.type = "button";
      button.setAttribute("aria-haspopup", "dialog");
      const icons = node("span", "ct-seticons");
      for (const item of set.members) icons.append(createImage(item.icon, ""));
      button.append(icons, textNode("strong", set.name), textNode("span", "×" + set.count, "mono gold"));
      button.addEventListener("click", () => {
        const detail = node("div");
        const stamps = node("div", "ct-stamps");
        for (const item of set.members) {
          const card = node("div");
          card.append(createImage(item.icon, ""), localizedItem(item) || "—");
          stamps.append(card);
        }
        detail.append(stamps, renderArcanaTiers(set));
        openArcanaDialog(button, set.name, detail);
      });
      group.append(button, renderArcanaTiers(set));
      list.append(group);
    }
    return list;
  }

  function collectArcanaSkillTotals(items, details) {
    const totals = new Map();
    for (const item of items) {
      const detail = details[String(item.slotPos)] || {};
      for (const skill of Array.isArray(detail.subSkills) ? detail.subSkills : []) {
        const name = localizeOfficialText(skill?.name, skill?.id);
        if (!name) continue;
        const key = String(skill.id || name);
        const current = totals.get(key) || { name, icon: characterSkillIcon(skill), level: 0, count: 0 };
        current.level += number(skill.level);
        current.count += 1;
        if (!current.icon) current.icon = characterSkillIcon(skill);
        totals.set(key, current);
      }
    }
    return [...totals.values()].sort((left, right) =>
      right.level - left.level || left.name.localeCompare(right.name, "ko"));
  }

  function renderArcanaSkillSummary(items, details, title, countLabel) {
    const copy = currentCopy();
    const rows = collectArcanaSkillTotals(items, details);
    const summary = node("div", "ct-total");
    const heading = node("div", "ct-subhead");
    const total = rows.reduce((sum, row) => sum + row.level, 0);
    heading.append(textNode("h4", title), textNode("span", "+" + formatNumber(total), "mono cp"));
    heading.title = copy.arcanaSkillTotalNote;
    const grid = node("div", "ct-skills");
    for (const row of rows) {
      const item = node("div", "ct-skill");
      const count = node("small");
      const [before, after] = countLabel.split("{value}");
      count.append(before, textNode("span", row.count, "mono"), after);
      count.setAttribute("aria-label", copy.arcanaCards.replace("{value}", row.count));
      item.append(createImage(row.icon, ""), textNode("span", row.name), count,
        textNode("span", copy.soulSkillLevel.replace("{value}", row.level), "mono cp"));
      grid.append(item);
    }
    if (!rows.length) grid.append(textNode("p", copy.emptyOption, "ct-empty"));
    summary.append(heading, grid);
    return summary;
  }

  function characterCombatButton(row) {
    const copy = globalThis.NotMeterCharacterCombat.copy(state.locale);
    const button = textNode("button", copy.detail, "character-combat-button");
    button.type = "button";
    const pending = !row.detailResolved && typeof row.detailLookupLoad !== "function";
    button.disabled = row.dungeonKey === "training-dummy-60s" && row.detailResolved && !row.detailLookupKey && !row.trainingDummyDetail ||
      (row._cp ? !row.detailAvailable : row.detailRegion !== "ww" && state.traits.status === "loading" && pending);
    const time = Number(row.battleEnd) > 0 ? ` · ${formatDateTime(Number(row.battleEnd))}` : "";
    button.setAttribute("aria-label", `${copy.detail} · ${row.bossName}${time}`);
    button.addEventListener("click", () => void globalThis.NotMeterRankingCombatDetail.openCharacter(row, button));
    return button;
  }

  function startCharacterTraitsLoad(rankingKey, force = false) {
    if (state.traitsRequestedKey !== rankingKey || state.rankingKey !== rankingKey || !isCharacterView()) return;
    if (state.traits?.load && !force) return;
    const submitted = state.skillBuilds;
    if (submitted?.status === "loading") {
      void submitted.load.then(() => {
        if (state.rankingKey === rankingKey && state.skillBuilds === submitted) startCharacterTraitsLoad(rankingKey, force);
      });
      return;
    }
    if (globalThis.NotMeterCharacterBuilds?.select(submitted?.cache, submitted?.mode)) {
      refreshCharacterTraits();
      return;
    }
    const rows = state.rankingRows;
    const api = globalThis.NotMeterCharacterCombat;
    const row = rows[0]?.detailRegion === "ww" ? api.latest(rows) : null;
    const traits = state.traits = { status: rows.length ? "loading" : "empty", row, flags: new Map(), load: null };
    const isCurrent = () => state.traits === traits && state.rankingKey === rankingKey && isCharacterView();
    const apply = result => {
      if (!isCurrent() || !result) return;
      const wasLoading = traits.status === "loading";
      Object.assign(traits, { row: result.row, partial: result.partial, flags: result.flags, sources: result.sources,
        loadingHistory: result.loadingHistory, historyFailed: result.historyFailed,
        status: result.document ? "ready" : "unavailable" });
      if (wasLoading) refreshCharacterRankingBody(rankingKey);
      refreshCharacterTraits();
    };
    refreshCharacterTraits();
    if (!rows.length) return;
    traits.load = (async () => {
      if (rows[0].detailRegion !== "ww") {
        const keys = [...new Set(rows.filter(value => !value.detailResolved && !value.detailLookupLoad).map(value => value.dungeonKey))];
        await api.forEachLimited(keys, async dungeonKey => {
          const group = rows.filter(value => value.dungeonKey === dungeonKey && !value.detailLookupLoad);
          const first = group[0];
          try {
            const ranking = await globalThis.NotMeterPublicRankingCache.loadClass(dungeonKey, first.detailGeneration);
            if (!isCurrent()) return;
            for (const value of group) {
              const player = api.regionalPlayer(value, ranking, first);
              value.detailLookupKey = String(player?.Q || "");
              value.detailResolved = true;
            }
          } catch { /* Keep the rankings usable; a retry can resolve this shard later. */ }
        }, isCurrent);
        if (!isCurrent()) return null;
        refreshCharacterRankingBody(rankingKey);
      }
      const skills = [state.profile, ...Object.values(state.profile?.loadouts || {})]
        .flatMap(data => data?.equipment?.skill?.skillList || [])
        .filter(skill => !["dp", "passive"].includes(String(skill.category).toLowerCase()));
      const detailReader = globalThis.NotMeterGlobalCpRanking?.createDetailReader(rows);
      return api.loadSpecializations(rows, value => globalThis.NotMeterRankingCombatDetail.loadCharacter(value, detailReader), {
        skillIds: skills.length ? skills.map(skill => Number(skill.id)) : null, isCurrent, onProgress: apply,
      });
    })();
    void traits.load.then(apply).catch(() => {
      if (!isCurrent()) return;
      traits.status = "error";
      refreshCharacterRankingBody(rankingKey);
      refreshCharacterTraits();
    });
  }

  function ensureCharacterBuilds(data, force = false) {
    const api = globalThis.NotMeterCharacterBuilds;
    const id = api.identity(data?.info?.profile, new URLSearchParams(window.location.search), currentOfficialRegion());
    const key = api.key(id), revision = String(data?.fetchedAt || "");
    if (!force && state.skillBuilds?.key === key && state.skillBuilds.revision === revision) return;
    const previous = state.skillBuilds?.key === key ? state.skillBuilds : null;
    const request = state.skillBuilds = { key, revision, mode: previous?.mode || "PVE", status: "loading", cache: previous?.cache || null, load: null };
    request.load = fetchCharacterJson(`/skill-trees?region=${id.region.toLowerCase()}&serverId=${id.serverId}&characterId=${encodeURIComponent(id.characterId)}`,
      { timeoutMs: 12000, cache: "no-cache" }).then(cache => {
        const received = api.validate(cache, id);
        if (!request.cache || received.generatedAt >= request.cache.generatedAt) request.cache = received;
        request.status = "ready";
      }).catch(() => { request.status = "error"; }).finally(() => {
        if (state.skillBuilds !== request || !isCharacterView()) return;
        refreshCharacterTraits();
        if (!api.select(request.cache, request.mode) && state.rankingStatus === "ready" && state.traits.status !== "loading")
          startCharacterTraitsLoad(state.rankingKey);
      });
  }

  function currentCharacterTraits() {
    return globalThis.NotMeterCharacterBuilds?.select(state.skillBuilds?.cache, state.skillBuilds?.mode) || state.traits;
  }

  function characterBuildIcon(kind) {
    const paths = {
      PVE: "M12 3 20 6v5c0 5-4 8-8 10-4-2-8-5-8-10V6Z M8 12l3 3 5-6",
      PVP: "m4 3 5 2 11 13-2 2L5 9Z M20 3l-5 2-3 4 M9 12l-5 6 2 2 5-4 M3 15l6 6m6 0 6-6",
      check: "m5 12 4 4 10-10",
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", `character-build-icon${kind === "check" ? " character-build-check" : ""}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", paths[kind]);
    svg.append(path);
    return svg;
  }

  function renderCharacterTraitsSource() {
    const traits = currentCharacterTraits();
    const buildCopy = globalThis.NotMeterCharacterBuilds.copy(state.locale);
    if (traits.kind === "submitted") {
      const box = node("div", "character-traits-source character-shared-build");
      box.dataset.source = "submitted";
      box.dataset.mode = traits.mode;
      const body = node("div", "character-traits-source-copy");
      const title = textNode("strong", buildCopy.title, "character-build-title");
      title.append(textNode("span", traits.mode, "character-build-mode"));
      body.append(title, textNode("p", buildCopy.note));
      const time = textNode("time", `${buildCopy.updated} · ${formatDateTime(traits.submittedAt * 1000)}`, "character-traits-record");
      time.dateTime = new Date(traits.submittedAt * 1000).toISOString();
      body.append(time);
      if (traits.showTabs) {
        const tabs = node("div", "character-build-tabs");
        tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", buildCopy.title);
        for (const mode of ["PVE", "PVP"]) {
          const button = node("button", "character-combat-button character-build-tab");
          button.dataset.mode = mode;
          button.append(characterBuildIcon(mode), textNode("span", mode), characterBuildIcon("check"));
          button.type = "button"; button.setAttribute("aria-pressed", String(mode === traits.mode));
          button.addEventListener("click", () => {
            if (mode === currentCharacterTraits().mode) return;
            state.skillBuilds.mode = mode;
            refreshCharacterTraits();
          });
          tabs.append(button);
        }
        box.append(tabs);
      }
      box.append(body);
      return box;
    }
    const copy = globalThis.NotMeterCharacterCombat.copy(state.locale);
    const { status, row, partial, sources, loadingHistory, historyFailed } = state.traits;
    const hasHistory = [...(sources?.values() || [])].some(source => source !== row);
    const box = node("div", "character-traits-source");
    box.hidden = state.rankingStatus !== "ready" || !state.rankingRows.length;
    box.dataset.status = status;
    const body = node("div", "character-traits-source-copy");
    body.append(textNode("strong", hasHistory ? copy.historyTitle : partial ? copy.partialTitle : copy.title),
      textNode("p", hasHistory ? copy.historyNote : partial ? copy.partialNote : copy.note));
    if (row) {
      const record = node("div", "character-traits-record");
      const time = textNode("time", formatDateTime(Number(row.battleEnd)));
      time.dateTime = new Date(Number(row.battleEnd)).toISOString();
      record.append(time, textNode("span", row.bossName));
      body.append(record);
    }
    if (status !== "ready") {
      const message = textNode("p", copy[["error", "unavailable"].includes(status) ? "unavailable" : status === "empty" ? "empty" : "loading"], "character-traits-status");
      message.setAttribute("role", "status");
      body.append(message);
    }
    if (loadingHistory || historyFailed) {
      const message = textNode("p", copy[historyFailed ? "historyUnavailable" : "historyLoading"], "character-traits-status");
      message.setAttribute("role", "status");
      body.append(message);
    }
    box.append(body);
    if (["loading", "error"].includes(state.skillBuilds?.status)) {
      box.hidden = false;
      body.prepend(textNode("p", buildCopy[state.skillBuilds.status], "character-traits-status"));
      if (state.skillBuilds.status === "error") {
        const retry = textNode("button", buildCopy.retry, "character-combat-button");
        retry.type = "button"; retry.addEventListener("click", () => ensureCharacterBuilds(state.profile, true));
        box.append(retry);
      }
    }
    if (row) box.append(characterCombatButton(row));
    if (status === "error" || historyFailed) {
      const retry = textNode("button", currentCopy().retry, "character-combat-button");
      retry.type = "button";
      retry.addEventListener("click", () => state.rankingStatus === "ready"
        ? startCharacterTraitsLoad(state.rankingKey, true) : startCharacterRankingLoad(state.profile, state.rankingKey));
      box.append(retry);
    }
    return box;
  }

  function renderSkillTraits(host) {
    const copy = globalThis.NotMeterCharacterCombat.copy(state.locale);
    const catalog = globalThis.NotMeterSkillTraits;
    const text = catalog.copy(state.locale);
    host.replaceChildren();
    const skillId = Number(host.dataset.skillId);
    const traits = currentCharacterTraits();
    const global = currentOfficialRegion() === "ww" && skillId >= 11000000 && skillId < 20000000
      ? globalThis.NotMeterGlobalRanking : null;
    const parent = global?.traitSkillId?.(skillId) || skillId;
    let selectionId = skillId;
    if (global?.traitSkillId && traits.status === "ready" && !traits.flags.has(skillId)) {
      selectionId = traits.flags.has(parent) ? parent :
        Array.from(traits.flags.keys()).find(code => global.traitSkillId(code) === parent) ?? skillId;
    }
    const automatic = host.dataset.stigmaLevel !== undefined;
    const options = automatic ? catalog.automaticOptions(skillId, currentOfficialRegion(), state.locale)
      : catalog.options(skillId, currentOfficialRegion(), state.locale);
    const flags = automatic
      ? options.length ? Array.from({ length: 5 }, (_, i) =>
        options.some(option => option.number === i + 1 && option.level <= Number(host.dataset.stigmaLevel))) : null
      : traits.status === "ready" ? traits.flags.get(selectionId) : null;
    const known = Array.isArray(flags) && flags.length === 5;
    const pending = automatic ? state.traitDescriptions?.status === "loading"
      : traits.status === "loading" || (traits.loadingHistory && !traits.flags.has(selectionId));
    host.dataset.selection = !known ? "unknown" : flags.some(Boolean) ? "selected" : "none";
    if (!automatic && !host.dataset.detail && host.dataset.selection !== "selected") {
      const missing = state.locale === "ko" ? "선택 기록 없음" : copy.unknown;
      host.append(textNode("small", known ? text.unselected : pending ? "…" : missing, "skill-selection-empty"));
    }
    const header = node("div", "character-trait-heading");
    header.append(textNode("small", host.dataset.traitLabel || copy.label), textNode("small", known
      ? `${automatic ? "" : text.selected + " "}${flags.filter(Boolean).length} / ${automatic ? options.length : 5}` : pending ? "…" : copy.unknown,
      known ? "character-traits-selected-count" : "character-traits-unknown"));
    host.append(header);
    if (options.length) {
      const list = node("ol", "character-trait-options");
      list.setAttribute("aria-label", copy.label);
      for (const option of options) {
        const active = known && flags[option.number - 1];
        const item = node("li", active ? "selected" : "");
        item.dataset.selected = known ? String(active) : "unknown";
        const description = option.description || text.missing;
        item.setAttribute("aria-label", `${option.number}. ${description} · ${known ? active ? text.selected : text.unselected : copy.unknown}`);
        const badge = textNode("b", option.number, "character-trait-number");
        const body = textNode("p", description, "character-trait-description");
        if (option.language) body.append(textNode("small", text.english, "character-trait-language"));
        item.append(badge, body);
        if (option.level != null) item.append(textNode("small", "Lv." + option.level, "skill-trait-level"));
        if (active) {
          const check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          check.setAttribute("viewBox", "0 0 16 16");
          check.setAttribute("aria-hidden", "true");
          check.innerHTML = '<path d="m3 8 3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
          item.append(check);
        }
        list.append(item);
      }
      host.append(list);
    } else {
      if (known) {
        const numbers = node("div", "character-trait-numbers");
        numbers.setAttribute("aria-label", `${copy.selected}: ${flags.flatMap((value, i) => value ? [i + 1] : []).join(", ") || currentCopy().none}`);
        flags.forEach((value, i) => numbers.append(textNode("b", i + 1, value ? "selected" : "")));
        host.append(numbers);
      }
      host.append(textNode("p", state.traitDescriptions?.status === "loading" ? text.loading : text.missing, "character-trait-description-state"));
    }
    const source = !automatic && !host.dataset.detail && traits.sources?.get(selectionId);
    if (source && source !== traits.row) {
      const record = characterCombatButton(source);
      record.className = "character-trait-history";
      record.textContent = `${copy.earlier} · ${formatDateTime(Number(source.battleEnd))}`;
      record.title = `${source.bossName} · ${record.textContent}`;
      host.append(record);
    }
  }

  function refreshCharacterTraits() {
    if (!isCharacterView()) return;
    const source = document.querySelector("#character-skills .character-traits-source");
    if (source) {
      const focusedMode = source.contains(document.activeElement) ? document.activeElement.dataset.mode : null;
      const replacement = renderCharacterTraitsSource();
      source.replaceWith(replacement);
      if (focusedMode === "PVE" || focusedMode === "PVP")
        replacement.querySelector(`.character-build-tab[data-mode="${focusedMode}"]`)?.focus({ preventScroll: true });
    }
    renderTraitDescriptionStatus();
    document.querySelectorAll("#character-skills .character-skill-traits").forEach(renderSkillTraits);
    const ledger = document.getElementById("character-skills");
    if (!ledger) return;
    updateSkillLedger(ledger);
    const selection = currentCharacterTraits();
    const detail = ledger.querySelector(".skill-ledger-detail[open]");
    for (const grid of ledger.querySelectorAll(".character-skill-grid")) {
      const rows = Array.from(grid.querySelectorAll(".character-skill-card"), card => {
        const label = card.querySelector("[data-skill-level-id]");
        const { skillLevelId, skillCategory, officialLevel } = label.dataset;
        const level = globalThis.NotMeterCharacterBuilds.level(selection, skillLevelId, skillCategory, Number(officialLevel));
        if (label.textContent !== `Lv.${level}`) label.textContent = `Lv.${level}`;
        if (detail?.dataset.skillId === skillLevelId) detail.querySelector(".skill-detail-header b").textContent = label.textContent;
        return { card, level };
      });
      rows.sort((a, b) => b.level - a.level || a.card.dataset.skillName.localeCompare(b.card.dataset.skillName));
      const focused = grid.contains(document.activeElement) ? document.activeElement : null;
      rows.forEach(({ card }, index) => {
        if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index]);
      });
      if (focused && document.activeElement !== focused) focused.focus({ preventScroll: true });
    }
  }

  function ensureSkillTraitDescriptions(skills) {
    const api = globalThis.NotMeterSkillTraits;
    const region = currentOfficialRegion(), locale = state.locale;
    const ids = region === "ww" ? (skills || state.profile?.equipment?.skill?.skillList || [])
      .filter(skill => String(skill.category).toLowerCase() !== "passive")
      .map(skill => Number(skill.id)).filter(id => id >= 11000000 && id < 20000000) : [];
    const key = api.key(region, locale) + ids.slice().sort().join("-");
    if (state.traitDescriptions?.key === key) return;
    const request = state.traitDescriptions = { key, status: "loading" };
    void api.load(region, locale).then(catalog => {
      if (ids.some(id => id >= 19000000 || !catalog.skills[id] && !catalog.automatic?.[id]))
        return globalThis.NotMeterGlobalRanking?.loadDetailPolicy?.();
    })
      .then(() => { request.status = "ready"; })
      .catch(() => { request.status = "error"; }).finally(() => {
        if (state.traitDescriptions === request) refreshCharacterTraits();
      });
  }

  function renderTraitDescriptionStatus(host = document.querySelector("#character-trait-description-status")) {
    if (!host) return;
    host.replaceChildren();
    host.hidden = state.traitDescriptions?.status !== "error";
    if (host.hidden) return;
    const copy = globalThis.NotMeterSkillTraits.copy(state.locale);
    const retry = textNode("button", copy.retry, "character-combat-button");
    retry.type = "button";
    retry.addEventListener("click", () => {
      state.traitDescriptions = null;
      ensureSkillTraitDescriptions();
      refreshCharacterTraits();
    });
    host.append(textNode("p", copy.error), retry);
  }

  function renderSkills(rawSkills, profile = {}, loadoutType = "", equipment = [], details = {}) {
    const copy = currentCopy();
    const labels = skillLedgerLabels();
    const skills = Array.isArray(rawSkills) ? rawSkills.slice() : [];
    ensureSkillTraitDescriptions(skills);
    const selection = currentCharacterTraits();
    const levelOf = skill => globalThis.NotMeterCharacterBuilds.level(selection, skill.id, skill.category, number(skill.skillLevel));
    skills.sort((a, b) => levelOf(b) - levelOf(a) || String(a.name).localeCompare(String(b.name)));
    const groups = [
      ["active", labels.active || copy.activeSkills, skills.filter(skill => !["dp", "passive"].includes(String(skill.category).toLowerCase()))],
      ["stigma", copy.stigmaSkills, skills.filter(skill => String(skill.category).toLowerCase() === "dp")],
      ["passive", copy.passiveSkills, skills.filter(skill => String(skill.category).toLowerCase() === "passive")],
    ];
    const section = node("section", "character-section skill-ledger");
    section.id = "character-skills";
    section.setAttribute("aria-label", copy.skills);
    section.dataset.kind = groups.find(([, , rows]) => rows.length)?.[0] || "active";
    section.dataset.scope = "selected";
    const head = node("div", "character-section-head");
    const categories = node("div", "skill-ledger-categories");
    categories.setAttribute("role", "group");
    categories.setAttribute("aria-label", copy.skills);
    const filter = node("div", "skill-ledger-filter");
    filter.setAttribute("role", "group");
    filter.setAttribute("aria-label", labels.all);
    for (const scope of ["selected", "all"]) {
      const button = textNode("button", labels[scope]);
      button.type = "button";
      button.dataset.scope = scope;
      button.addEventListener("click", () => {
        section.dataset.scope = scope;
        updateSkillLedger(section);
      });
      filter.append(button);
    }
    const job = node("div", "skill-ledger-job");
    if (profile.className) {
      job.append(createImage(jobIcon(profile.className), ""), textNode("span", localizeOfficialText(profile.className)));
    }
    const mode = textNode("small", "");
    mode.dataset.loadout = loadoutType || "";
    job.append(mode);
    head.append(categories, filter, job);
    section.append(head);
    appendCharacterSnapshotAction(section, copy.skillSnapshot, false, "", openSkillSnapshot, "skill-snapshot-button");
    section.append(renderCharacterTraitsSource());
    const descriptionStatus = node("div", "character-trait-description-status");
    descriptionStatus.id = "character-trait-description-status";
    descriptionStatus.setAttribute("role", "status");
    descriptionStatus.hidden = true;
    renderTraitDescriptionStatus(descriptionStatus);
    section.append(descriptionStatus);
    const bonuses = skillLedgerBonuses(equipment, details);
    const groupsContainer = node("div", "skill-groups");
    for (const [kind, label, rows] of groups) {
      const button = textNode("button", label);
      button.type = "button";
      button.dataset.kind = kind;
      button.append(textNode("b", rows.length));
      button.setAttribute("aria-controls", "skill-group-" + kind);
      button.addEventListener("click", () => {
        section.dataset.kind = kind;
        updateSkillLedger(section);
      });
      categories.append(button);
      const group = node("section", "skill-group");
      group.id = "skill-group-" + kind;
      group.dataset.kind = kind;
      group.setAttribute("aria-label", label);
      const grid = node("div", "character-skill-grid");
      if (kind === "active") grid.classList.add("character-active-skill-grid");
      for (const skill of rows) {
        const card = node("article", "character-skill-card");
        card.dataset.skillName = String(skill.name);
        const skillName = localizeOfficialText(skill.name, skill.id) || "—";
        const open = node("button", "skill-ledger-open");
        open.type = "button";
        open.setAttribute("aria-haspopup", "dialog");
        const identity = node("span", "skill-ledger-name");
        const level = textNode("span", "Lv." + levelOf(skill), "skill-ledger-level");
        level.dataset.skillLevelId = String(skill.id);
        level.dataset.officialLevel = String(number(skill.skillLevel));
        level.dataset.skillCategory = String(skill.category);
        identity.append(textNode("strong", skillName), level);
        open.append(createImage(characterSkillIcon(skill), ""), identity);
        card.append(open);
        const items = bonuses.get(String(skill.id)) || [];
        if (kind === "passive") {
          card.append(skillLedgerBonusList(items, false));
        } else {
          const traits = node("div", "character-skill-traits");
          traits.dataset.skillId = String(skill.id);
          if (kind === "stigma") {
            traits.dataset.stigmaLevel = String(number(skill.skillLevel));
            traits.dataset.traitLabel = [skillStigmaState(skill, labels), labels.auto].filter(Boolean).join(" · ");
          }
          renderSkillTraits(traits);
          card.append(traits);
        }
        open.addEventListener("click", () => openSkillLedgerDetail(section, card, skill, label, items));
        grid.append(card);
      }
      if (!rows.length) grid.append(textNode("div", copy.none, "character-search-empty"));
      group.append(grid);
      groupsContainer.append(group);
    }
    section.append(groupsContainer);
    updateSkillLedger(section);
    return section;
  }

  function skillLedgerLabels() {
    const words = {
      ko: ["액티브", "선택 특성", "전체 특성", "자동 특성", "미장착"],
      en: ["Active", "Selected", "All traits", "Automatic traits", "Unequipped"],
      "zh-TW": ["主動", "已選特化", "全部特化", "自動特化", "未裝備"],
      "ja-JP": ["アクティブ", "選択中の特化", "すべての特化", "自動特化", "未装着"],
      "de-DE": ["Aktiv", "Gewählt", "Alle Spezialisierungen", "Automatische Spezialisierungen", "Nicht ausgerüstet"],
      "fr-FR": ["Actives", "Sélection", "Toutes les spécialisations", "Spécialisations automatiques", "Non équipé"],
      "es-ES": ["Activas", "Selección", "Todas las especializaciones", "Especializaciones automáticas", "Sin equipar"],
      "pt-BR": ["Ativas", "Seleção", "Todas as especializações", "Especializações automáticas", "Não equipado"],
      "ru-RU": ["Активные", "Выбранные", "Все специализации", "Автоматические специализации", "Не экипировано"],
      vi: ["Chủ động", "Đã chọn", "Tất cả đặc tính", "Đặc tính tự động", "Chưa trang bị"],
    };
    const [active, selected, all, auto, unequipped] = words[state.locale] || words.en;
    return { active, selected, all, auto, unequipped };
  }

  function skillStigmaState(skill, labels) {
    if (Number(skill.equip) === 1) return currentCopy().equipped;
    if (Number(skill.acquired) === 1) return labels.unequipped;
    return Number(skill.acquired) === 0 ? currentCopy().notAcquired : "";
  }

  function skillLedgerBonuses(items, details) {
    const bonuses = new Map();
    for (const item of items) {
      const skills = details[String(item.slotPos)]?.subSkills;
      if (!Array.isArray(skills)) continue;
      for (const skill of skills) {
        if (!skill?.id || !(number(skill.level) > 0)) continue;
        const key = String(skill.id);
        if (!bonuses.has(key)) bonuses.set(key, []);
        bonuses.get(key).push({
          name: localizeOfficialText(item.name),
          arcana: String(item.slotPosName).startsWith("Arcana"),
          level: number(skill.level),
        });
      }
    }
    return bonuses;
  }

  function skillLedgerBonusList(items, expand) {
    const copy = currentCopy();
    const list = node("div", "skill-ledger-bonuses");
    for (const [arcana, label] of [[false, copy.soulEngraving], [true, copy.arcana]]) {
      const matching = items.filter(item => item.arcana === arcana);
      const total = matching.reduce((sum, item) => sum + item.level, 0);
      if (!total && expand) continue;
      const summary = textNode(expand ? "summary" : "div", label);
      summary.append(textNode("b", total ? "+" + total : "—"));
      if (!expand) list.append(summary);
      else {
        const block = node("details");
        block.append(summary);
        for (const item of matching) {
          const row = textNode("div", item.name);
          row.append(textNode("b", "+" + item.level));
          block.append(row);
        }
        list.append(block);
      }
    }
    if (!items.length && expand) list.append(textNode("p", copy.emptyOption));
    return list;
  }

  function updateSkillLedger(section) {
    const kind = section.dataset.kind;
    const available = section.querySelector?.('.character-active-skill-grid [data-selection]:not([data-selection="unknown"])');
    section.dataset.show = available ? section.dataset.scope : "all";
    for (const block of section.querySelectorAll?.(".skill-group") || []) block.hidden = block.dataset.kind !== kind;
    for (const button of section.querySelectorAll?.(".skill-ledger-categories button") || [])
      button.setAttribute("aria-pressed", String(button.dataset.kind === kind));
    for (const button of section.querySelectorAll?.(".skill-ledger-filter button") || []) {
      button.disabled = !available && button.dataset.scope === "selected";
      button.setAttribute("aria-pressed", String(button.dataset.scope === section.dataset.show));
    }
    const mode = section.querySelector?.(".skill-ledger-job small");
    if (mode) mode.textContent = currentCharacterTraits().mode || mode.dataset.loadout;
    const snapshot = section.querySelector?.(".skill-snapshot-button");
    if (snapshot) snapshot.setAttribute("aria-label", currentCopy().skillSnapshot);
  }

  function openSkillLedgerDetail(section, card, skill, label, items) {
    const dialog = node("dialog", "skill-ledger-detail");
    dialog.dataset.skillId = String(skill.id);
    const title = card.querySelector("strong").textContent;
    dialog.setAttribute("aria-label", title);
    const head = node("div", "skill-detail-header");
    const close = node("button", "skill-detail-close");
    close.type = "button";
    close.setAttribute("aria-label", currentCopy().snapshotClose);
    close.append(characterRankingIcon("close"));
    close.addEventListener("click", () => dialog.close());
    const identity = node("div");
    identity.append(textNode("small", label), textNode("h3", title), textNode("b", card.querySelector(".skill-ledger-level").textContent));
    head.append(createImage(characterSkillIcon(skill), ""), identity, close);
    dialog.append(head);
    const source = card.querySelector(".character-skill-traits");
    if (source) {
      const traits = node("div", "character-skill-traits");
      Object.assign(traits.dataset, source.dataset, { detail: "true" });
      renderSkillTraits(traits);
      dialog.append(traits);
    }
    if (items.length || !source) dialog.append(skillLedgerBonusList(items, true));
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    section.append(dialog);
    dialog.showModal();
  }

  function createSection(id, kicker, title, description, count = "") {
    const section = node("section", "character-section");
    section.id = id;
    const head = node("div", "character-section-head");
    const copy = node("div");
    copy.append(textNode("span", kicker, "character-section-kicker"), textNode("h4", title), textNode("p", description));
    head.append(copy);
    if (count) head.append(textNode("span", count, "character-section-count"));
    section.append(head);
    return section;
  }

  function basicItemOptions(detail) {
    return [...statLines(detail?.mainStats), ...statLines(detail?.surpassStats)];
  }

  function statLines(stats) {
    if (!Array.isArray(stats)) return [];
    return stats.map(statParts)
      .map(stat => `${stat.name} ${stat.value}`.trim())
      .filter(Boolean);
  }

  function statParts(stat) {
    const name = frontBackStatId(stat) ? localizedStone(stat) : localizeOfficialText(stat?.name);
    let value = stat?.value ?? "";
    if (stat?.minValue && String(stat.minValue) !== String(stat.value)) value = `${stat.minValue}~${stat.value}`;
    const extra = String(stat?.extra ?? "").replace(/^\+/, "");
    if (extra && extra !== "0" && extra !== "0%") {
      const added = extra.startsWith("-") ? extra : "+" + extra;
      value = value === "" || (stat.exceed && (value === "0" || value === "0%")) ? added : `${value} (${added})`;
    }
    return { name, value: String(value) };
  }

  function normalizeCharacterApiRoot(value) {
    try {
      const endpoint = new URL(String(value || "").trim());
      if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password ||
          (endpoint.port && endpoint.port !== "443") || RETIRED_CHARACTER_API_HOSTS.has(endpoint.hostname.toLowerCase())) {
        return "";
      }
      return `${endpoint.protocol}//${endpoint.hostname}/character/v1`;
    } catch {
      return "";
    }
  }

  function currentCharacterApiRoots() {
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) return [LOCAL_CHARACTER_API_ROOT];
    return [...new Set([...discoveredCharacterApiRoots, ...CURRENT_HOME_CHARACTER_API_ROOTS])];
  }

  async function refreshCharacterApiRoots(force = false) {
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) return currentCharacterApiRoots();
    if (characterEndpointRefresh) return characterEndpointRefresh;
    characterEndpointRefresh = (async () => {
      const resolver = globalThis.NotMeterControlEndpoint;
      if (!resolver?.getEndpoints) return currentCharacterApiRoots();
      try {
        if (force && resolver.refresh) await resolver.refresh(true);
        const endpoints = await resolver.getEndpoints();
        const roots = Array.isArray(endpoints) ? endpoints.map(normalizeCharacterApiRoot).filter(Boolean) : [];
        if (roots.length) discoveredCharacterApiRoots = [...new Set(roots)];
      } catch {
        // The current home aliases remain available if the signed manifest cannot be refreshed.
      }
      return currentCharacterApiRoots();
    })().finally(() => { characterEndpointRefresh = null; });
    return characterEndpointRefresh;
  }

  function isTransientCharacterError(error) {
    return !Number.isInteger(error?.status) || TRANSIENT_CHARACTER_STATUS_CODES.has(error.status);
  }

  async function fetchCharacterJson(path, options = {}) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (options.signal?.aborted) abort();
    else options.signal?.addEventListener("abort", abort, { once: true });
    const timer = options.timeoutMs > 0 ? window.setTimeout(abort, options.timeoutMs) : null;
    try {
      return await withCharacterAbort(requestCharacterJson(path, { ...options, signal: controller.signal }), controller.signal);
    } finally {
      window.clearTimeout(timer);
      options.signal?.removeEventListener("abort", abort);
    }
  }

  async function requestCharacterJson(path, options) {
    const attempted = new Set();
    let lastError = null;
    const attempt = async roots => {
      for (const root of roots) {
        options.signal.throwIfAborted();
        if (!root || attempted.has(root)) continue;
        attempted.add(root);
        try {
          return await fetchJson(`${root}${path}`, options);
        } catch (error) {
          options.signal.throwIfAborted();
          lastError = error;
          if (error?.invalidCharacter && path.startsWith("/profile?") && path.includes("%2B")) {
            await waitForCharacterDelay(PROFILE_REQUEST_GAP_MS, options.signal);
            return fetchJson(`${root}${path.replaceAll("%2B", "%252B")}`, options);
          }
          if ((options.profilePoll || options.profileRefresh !== undefined) &&
              (error?.retryAfterMs || error?.status === 429)) throw error;
          if (options.prefetch || (options.portrait && error?.status === 429) || !isTransientCharacterError(error)) throw error;
          if (error?.status === 429) {
            await waitForCharacterRetry(error, options.signal);
            try {
              return await fetchJson(`${root}${path}`, options);
            } catch (retryError) {
              options.signal.throwIfAborted();
              lastError = retryError;
              if (!isTransientCharacterError(retryError)) throw retryError;
            }
          }
        }
      }
      return null;
    };

    const initial = await attempt(currentCharacterApiRoots());
    if (initial !== null) return initial;
    if (options.profilePoll) throw lastError || new Error(currentCopy().loadError);
    const refreshed = await attempt(await refreshCharacterApiRoots(true));
    if (refreshed !== null) return refreshed;
    options.signal.throwIfAborted();
    const status = Number(lastError?.status);
    if ([429, 500, 502, 503, 504].includes(status)) {
      const recoveryRoot = currentCharacterApiRoots().find(Boolean);
      if (recoveryRoot) {
        await waitForCharacterRetry(lastError, options.signal);
        return fetchJson(`${recoveryRoot}${path}`, options);
      }
    }
    throw lastError || new Error(currentCopy().loadError);
  }

  function waitForCharacterRetry(error, signal) {
    const requestedDelay = Number(error?.retryAfterMs);
    const delay = Number.isFinite(requestedDelay) && requestedDelay > 0
      ? Math.min(MAX_RETRY_AFTER_MS, Math.max(TRANSIENT_RETRY_DELAY_MS, requestedDelay))
      : TRANSIENT_RETRY_DELAY_MS;
    return waitForCharacterDelay(delay, signal);
  }

  function waitForCharacterDelay(delay, signal) {
    let timer;
    return withCharacterAbort(new Promise(resolve => { timer = window.setTimeout(resolve, delay); }), signal)
      .finally(() => window.clearTimeout(timer));
  }

  function withCharacterAbort(operation, signal) {
    if (!signal) return operation;
    return new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason);
      if (signal.aborted) abort();
      else signal.addEventListener("abort", abort, { once: true });
      Promise.resolve(operation).then(
        value => { signal.removeEventListener("abort", abort); resolve(value); },
        error => { signal.removeEventListener("abort", abort); reject(error); },
      );
    });
  }

  async function fetchJson(url, options = {}) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (options.signal?.aborted) abort();
    else options.signal?.addEventListener("abort", abort, { once: true });
    const timer = window.setTimeout(abort, options.requestTimeoutMs || REQUEST_TIMEOUT_MS);
    try {
      controller.signal.throwIfAborted();
      const response = await fetch(url, {
        cache: options.cache || "default", headers: { Accept: "application/json" }, signal: controller.signal,
      });
      options.onHeaders?.(response.headers);
      if (!response.ok) {
        const error = new Error(response.status === 404 ? currentCopy().noResults : currentCopy().loadError);
        error.status = response.status;
        if (response.status === 400 && url.includes("/profile?") && url.includes("%2B")) {
          const issue = await response.json().catch(() => null);
          error.invalidCharacter = issue?.error === "invalid_character";
        }
        const retryAfterSeconds = Number(response.headers.get("Retry-After"));
        if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
          error.retryAfterMs = retryAfterSeconds * 1000;
        }
        throw error;
      }
      return await response.json();
    } finally {
      window.clearTimeout(timer);
      options.signal?.removeEventListener("abort", abort);
    }
  }

  void refreshCharacterApiRoots();

  function searchSessionKey(name, region, globalRegion = state.globalRegion) {
    const normalizedName = String(name || "").trim().normalize("NFC").toLocaleLowerCase();
    return `notmeter-character-search-session-v1:${characterRegionKey(region, globalRegion)}:${officialLanguage(region)}:${normalizedName}`;
  }

  function profileSessionKey(region, serverId, characterId, globalRegion = currentGlobalRegion()) {
    return `notmeter-character-profile-session-v1:${characterRegionKey(region, globalRegion)}:${officialLanguage(region)}:${Number(serverId) || 0}:${String(characterId || "")}`;
  }

  function readSessionPayload(key, ttlMs) {
    try {
      const entry = JSON.parse(sessionStorage.getItem(key) || "null");
      if (!entry || !entry.savedAt || Date.now() - Number(entry.savedAt) > ttlMs) {
        sessionStorage.removeItem(key);
        return null;
      }
      return entry.payload || null;
    } catch {
      return null;
    }
  }

  function writeSessionPayload(key, payload) {
    if (!key || !payload) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), payload }));
    } catch {
      // A full or disabled session store must not block character lookup.
    }
  }

  function keepProfile(existing, payload) {
    if (!existing) return false;
    const previous = Date.parse(existing.fetchedAt);
    const incoming = Date.parse(payload?.fetchedAt);
    if (incoming < previous) return true;
    return existing?.complete !== false && payload?.complete === false && !(incoming > previous);
  }

  function writeProfileSessionPayload(key, payload) {
    const existing = readSessionPayload(key, PROFILE_SESSION_TTL_MS);
    if (keepProfile(existing, payload)) return;
    writeSessionPayload(key, payload);
    try {
      const parsed = JSON.parse(sessionStorage.getItem(PROFILE_SESSION_INDEX_KEY) || "[]");
      const keys = Array.isArray(parsed) ? parsed.filter(item => item !== key) : [];
      keys.unshift(key);
      for (const staleKey of keys.slice(SESSION_PROFILE_LIMIT)) {
        sessionStorage.removeItem(staleKey);
        sessionStorage.removeItem(staleKey + ":revalidate");
        sessionStorage.removeItem(staleKey + ":clock");
      }
      sessionStorage.setItem(PROFILE_SESSION_INDEX_KEY, JSON.stringify(keys.slice(0, SESSION_PROFILE_LIMIT)));
    } catch {
      // The profile remains usable even when the optional session index cannot be saved.
    }
  }

  function profilePayloadSignature(data, fallbackCharacterId = "") {
    const profile = data?.info?.profile || {};
    const detailKeys = Object.keys(data?.itemDetails || {}).sort().join(",");
    const loadoutSignature = Object.entries(data?.loadouts || {})
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}:${value?.contentHash || value?.capturedAt || ""}`)
      .join(",");
    return [
      profile.characterId || fallbackCharacterId,
      data?.fetchedAt || "",
      data?.complete !== false ? "complete" : "partial",
      detailKeys,
      data?.currentLoadoutType || "",
      loadoutSignature,
    ].join("|");
  }

  function readRecent() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.slice(0, RECENT_LIMIT) : [];
    } catch { return []; }
  }

  function readFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAVORITE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.slice(0, FAVORITE_LIMIT) : [];
    } catch { return []; }
  }

  function characterKey(item) {
    return `${characterRegionKey(item?.region, item?.globalRegion)}:${Number(item?.serverId) || 0}:${String(item?.characterId || "")}`;
  }

  function savedCharacter(item) {
    return {
      characterId: String(item?.characterId || ""), name: String(item?.name || ""),
      serverId: Number(item?.serverId), serverName: String(item?.serverName || ""),
      className: String(item?.className || ""), raceName: String(item?.raceName || ""),
      level: number(item?.level), combatPower: number(item?.combatPower),
      profileImage: String(item?.profileImage || ""),
      region: normalizeOfficialRegion(item?.region),
      globalRegion: normalizeOfficialRegion(item?.region) === "ww" ? normalizeGlobalRegion(item?.globalRegion) : "",
    };
  }

  function writeFavorites(items) {
    try { localStorage.setItem(FAVORITE_KEY, JSON.stringify(items.slice(0, FAVORITE_LIMIT))); } catch { /* ignored */ }
  }

  function isFavorite(item) {
    const key = characterKey(item);
    return readFavorites().some(entry => characterKey(entry) === key);
  }

  function toggleFavorite(item) {
    if (!item?.characterId || !item?.serverId) return;
    const key = characterKey(item);
    const favorites = readFavorites();
    const existing = favorites.findIndex(entry => characterKey(entry) === key);
    if (existing >= 0) favorites.splice(existing, 1);
    else favorites.unshift(savedCharacter(item));
    writeFavorites(favorites);
  }

  function removeRecent(item) {
    const key = characterKey(item);
    const recent = readRecent();
    const position = recent.findIndex(entry => characterKey(entry) === key);
    if (position < 0) return -1;
    recent.splice(position, 1);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); } catch { return -1; }
    return position;
  }

  function showRecentUndo(item, position) {
    const bar = node("div", "character-search-undo");
    bar.setAttribute("role", "status");
    const labels = {
      ko: ["삭제됨", "실행 취소"], en: ["Removed", "Undo"], "zh-TW": ["已移除", "復原"],
      "ja-JP": ["削除済み", "元に戻す"], "de-DE": ["Entfernt", "Rückgängig"], "fr-FR": ["Supprimé", "Annuler"],
      "es-ES": ["Eliminado", "Deshacer"], "pt-BR": ["Removido", "Desfazer"], "ru-RU": ["Удалено", "Отменить"],
      vi: ["Đã xóa", "Hoàn tác"], "zh-CN": ["已移除", "撤销"],
    };
    const [removed, undo] = labels[state.locale] || labels.en;
    const restore = textNode("button", undo);
    restore.type = "button";
    restore.addEventListener("click", () => {
      const recent = readRecent();
      if (!recent.some(entry => characterKey(entry) === characterKey(item)) && recent.length < RECENT_LIMIT) {
        recent.splice(position, 0, savedCharacter(item));
        try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); } catch { return; }
      }
      renderRecent();
    });
    bar.append(textNode("span", `${item.name} · ${removed}`), restore);
    elements["character-search-results"].append(bar);
  }

  function saveRecent(item) {
    if (!item?.characterId || !item?.serverId) return;
    const saved = savedCharacter(item);
    const key = characterKey(saved);
    const recent = readRecent().filter(entry => characterKey(entry) !== key);
    recent.unshift(saved);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, RECENT_LIMIT))); } catch { /* ignored */ }
    const favorites = readFavorites();
    const favoriteIndex = favorites.findIndex(entry => characterKey(entry) === key);
    if (favoriteIndex >= 0) {
      favorites[favoriteIndex] = saved;
      writeFavorites(favorites);
    }
  }

  function setPopover(open) {
    elements["character-search-popover"].hidden = !open;
    elements["character-search-input"].setAttribute("aria-expanded", String(open));
  }

  function currentCopy() { return COPY[state.locale] || COPY.ko; }
  function officialLanguage(region = currentOfficialRegion()) {
    if (region === "ww") return "en-US";
    if (state.locale === "zh-TW") return "zh";
    if (state.locale === "ko") return "ko";
    return region === "tw" ? "zh" : "ko";
  }
  let profileTerms;
  async function loadProfileTerms() {
    const locale = state.locale;
    if (profileTerms?.locale === locale) return;
    try {
      const terms = await window.NotMeterCharacterQrGear.translations(locale === "vi" ? "vi-VN" : locale);
      if (locale === state.locale) profileTerms = { ...terms, locale };
    } catch { if (locale === state.locale) profileTerms = null; }
  }
  function localizedItem(item) {
    const name = profileTerms?.locale === state.locale && profileTerms.itemName(item.id ?? item.itemId, item.name);
    return name && name !== item.name ? name : localizeOfficialText(item.name);
  }
  function frontBackStatId(stat) {
    if (!stat) return "";
    let id = String(stat.id || "").trim();
    if (id !== "AmplifyFrontBackAttack" && id !== "DecreaseFrontBackAttack") id = String(stat.type || "").trim();
    if (id !== "AmplifyFrontBackAttack" && id !== "DecreaseFrontBackAttack") {
      const name = String(stat.name || "").replace(/\s+/g, "");
      if (/^(?:전후방피해증폭|前後方傷害增幅|Front\/BackAttackDamageBoost)$/i.test(name)) id = "AmplifyFrontBackAttack";
      else if (/^(?:전후방피해내성|前後方傷害耐性|Front\/BackAttackDamageTolerance)$/i.test(name)) id = "DecreaseFrontBackAttack";
      else return "";
    }
    return currentOfficialRegion() === "ww" ? "" : id;
  }
  function localizedStone(stone) {
    const combined = frontBackStatId(stone);
    if (combined) {
      const boost = combined === "AmplifyFrontBackAttack";
      const name = profileTerms?.locale === state.locale && profileTerms.stone({ StatId: combined }).name;
      if (name) return name;
      if (state.locale === "ko") return boost ? "전후방 피해 증폭" : "전후방 피해 내성";
      if (state.locale === "zh-TW") return boost ? "前後方傷害增幅" : "前後方傷害耐性";
      return boost ? "Front/Back Attack Damage Boost" : "Front/Back Attack Damage Tolerance";
    }
    const label = profileTerms?.locale === state.locale && profileTerms.stone({ StatId: stone?.id, Name: stone?.name }).name;
    return label && label !== stone?.name ? label : localizeOfficialText(stone?.name);
  }
  function localizeEffect(value) {
    const raw = String(value || "").replace(/<[^>]*>/g, "").trim();
    const translated = profileTerms?.locale === state.locale && profileTerms.description(raw);
    const text = translated && translated !== raw ? translated : localizeOfficialText(raw);
    return text.replace(/([+−])\s+\+\s*(?=\d)/g, "$1");
  }
  async function ensureOfficialNameCatalog() {
    await Promise.all([loadOfficialNames(), isCharacterView() ? loadProfileTerms() : null]);
  }
  async function loadOfficialNames() {
    if (state.locale === "vi") return ensureEnglishNameCatalog();
    if (state.locale !== "en" && (searchOfficialRegion() === "ww" || currentOfficialRegion() === "ww" || isCharacterView())) await ensureEnglishNameCatalog();
    if (globalThis.NotMeterI18n?.supported.indexOf(state.locale) > 2) return globalThis.NotMeterI18n.loadGame(state.locale);
    if (state.locale === "en") {
      if (!isCharacterView() && elements["character-search-popover"]?.hidden !== false) return null;
      return ensureEnglishNameCatalog();
    }
    if ((state.locale !== "ko" && state.locale !== "zh-TW") || state.officialNameCatalog) {
      return state.officialNameCatalog;
    }
    if (state.officialNameCatalogLoad) return state.officialNameCatalogLoad;
    state.officialNameCatalogLoad = globalThis.NotMeterI18n.loadOfficialNames().then(payload => {
      if (payload?.locale !== "zh-TW" || !payload.names || !payload.aliases) {
        throw new Error("Official name catalog format is invalid");
      }
      state.officialNameCatalog = payload;
      state.koreanNamesByTraditionalChinese = buildKoreanOfficialNameIndex(payload);
      return payload;
    }).catch(() => null).finally(() => {
      state.officialNameCatalogLoad = null;
    });
    return state.officialNameCatalogLoad;
  }
  async function ensureEnglishNameCatalog() {
    if (state.englishNameCatalog) return state.englishNameCatalog;
    if (state.englishNameCatalogLoad) return state.englishNameCatalogLoad;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    state.englishNameCatalogLoad = fetch(ENGLISH_NAME_CATALOG_URL, {
      cache: "force-cache", signal: controller.signal,
    }).then(response => {
      if (!response.ok) throw new Error(`English name catalog HTTP ${response.status}`);
      return response.json();
    }).then(payload => {
      if (payload?.locale !== "en" || !payload.names) throw new Error("Invalid English name catalog");
      state.englishNameCatalog = payload;
      state.koreanNamesByEnglish = buildKoreanGlobalNameIndex(payload);
      return payload;
    }).catch(() => null).finally(() => {
      window.clearTimeout(timeoutId);
      state.englishNameCatalogLoad = null;
    });
    return state.englishNameCatalogLoad;
  }
  function buildKoreanGlobalNameIndex(payload) {
    const guide = globalThis.NotMeterSetupGuideCatalog?.en;
    const candidates = new Map();
    for (const names of [guide?.stats, guide?.equipment, guide?.skills, guide?.arcana, payload?.names]) {
      for (const [korean, english] of Object.entries(names || {})) {
        if (!/[가-힣]/u.test(korean) || !english) continue;
        const key = normalizeOfficialName(english);
        if (!candidates.has(key)) candidates.set(key, new Set());
        candidates.get(key).add(korean);
      }
    }
    const result = new Map([...candidates]
      .filter(([, names]) => new Set([...names].map(name => name.replace(/\s+/gu, ""))).size === 1)
      .map(([english, names]) => [english, [...names].sort((a, b) => a.length - b.length)[0]]));
    for (const [korean, english] of Object.entries(guide?.stats || {})) {
      if (/[가-힣]/u.test(korean)) result.set(normalizeOfficialName(english), korean);
    }
    for (const [english, korean] of Object.entries({ Elyos: "천족", Asmodian: "마족", Asmodians: "마족",
      Gladiator: "검성", Templar: "수호성", Assassin: "살성", Ranger: "궁성", Sorcerer: "마도성",
      Spiritmaster: "정령성", Cleric: "치유성", Chanter: "호법성", Brawler: "권성", Fighter: "권성" })) result.set(english, korean);
    return result;
  }
  function buildKoreanOfficialNameIndex(payload) {
    const candidates = new Map();
    const add = (korean, traditionalChinese) => {
      const ko = normalizeOfficialName(korean);
      const zh = normalizeOfficialName(traditionalChinese);
      if (!ko || !zh) return;
      if (!candidates.has(zh)) candidates.set(zh, new Set());
      candidates.get(zh).add(ko);
    };
    for (const [korean, traditionalChinese] of Object.entries(payload?.names || {})) {
      add(korean, traditionalChinese);
    }
    const index = new Map([...candidates]
      .filter(([, koreanNames]) => koreanNames.size === 1)
      .map(([traditionalChinese, koreanNames]) => [traditionalChinese, [...koreanNames][0]]));
    for (const [korean, traditionalChinese] of Object.entries(payload?.aliases || {})) {
      index.set(normalizeOfficialName(traditionalChinese), normalizeOfficialName(korean));
    }
    for (const [korean, traditionalChinese] of Object.entries(OFFICIAL_TERMS_KO_TO_ZH_TW)) {
      index.set(normalizeOfficialName(traditionalChinese), normalizeOfficialName(korean));
    }
    return index;
  }
  function normalizeOfficialName(value) {
    return String(value || "").normalize("NFC").replace(/\s+/g, " ").trim();
  }
  function translateOfficialName(value) {
    const locale = globalThis.NotMeterI18n?.gameLocale(state.locale) || state.locale;
    let original = normalizeOfficialName(value);
    if (profileTerms?.locale === state.locale) {
      const translated = profileTerms.translate(original, "stat", "skill", "set", "type", "title", "arcana", "item", "companion");
      if (translated !== original) return translated;
    }
    if (globalThis.NotMeterI18n?.supported.indexOf(locale) > 2) {
      const direct = globalThis.NotMeterI18n.game(original, locale);
      const korean = state.koreanNamesByEnglish?.get(original);
      if (direct !== original || !korean) return direct;
      const translated = globalThis.NotMeterI18n.game(korean, locale);
      return translated !== korean ? translated : original;
    }
    if (!original) return original;
    const source = original;
    if (locale !== "en") original = state.koreanNamesByEnglish?.get(original) || original;
    if (locale === "en") {
      const guide = globalThis.NotMeterSetupGuideCatalog?.en;
      for (const names of [guide?.stats, guide?.equipment, guide?.skills, guide?.arcana, state.englishNameCatalog?.names]) {
        if (names && Object.hasOwn(names, original)) return names[original];
      }
      return original;
    }
    if (locale === "ko") {
      return state.koreanNamesByTraditionalChinese?.get(original) || original;
    }
    return String(OFFICIAL_TERMS_KO_TO_ZH_TW[original] ||
      state.officialNameCatalog?.aliases?.[original] ||
      state.officialNameCatalog?.names?.[original] ||
      (/[가-힣]/u.test(source) && state.englishNameCatalog?.names?.[original]) || source);
  }
  function localizeOfficialText(value, skillId = 0) {
    let code = Math.trunc(Number(skillId) || 0);
    while (code > 99999999) code = Math.trunc(code / 10);
    const catalog = state.englishNameCatalog;
    const skill = catalog?.skillNames?.[catalog?.skillReports?.[code] || code];
    const gameLocale = globalThis.NotMeterI18n?.gameLocale(state.locale) || state.locale;
    if (skill?.[gameLocale] && currentOfficialRegion() === "ww") return skill[gameLocale];
    const original = normalizeOfficialName(value);
    if (!original) return "";
    const direct = translateOfficialName(original);
    if (direct !== original) return direct;
    const match = original.match(/^(.+?)(\s+[+\-]?\s*\d[\d,.]*(?:\.\d+)?%?(?:\s*[~–]\s*[+\-]?\d[\d,.]*%?)?(?:\s*\([^)]*\))?)$/u);
    if (!match) return original;
    const translatedPrefix = translateOfficialName(match[1]);
    return translatedPrefix === match[1] ? original : `${translatedPrefix}${match[2]}`;
  }
  function characterServerName(character) {
    if (normalizeOfficialRegion(character?.region) === "ww") {
      const region = globalRegionName(character?.globalRegion);
      return [region, globalServerName(character)].filter(Boolean).join(" · ");
    }
    return globalThis.NotMeterServerName?.(character?.serverId, state.locale)
      || localizeOfficialText(character?.serverName);
  }
  function refreshLocalizedContent() {
    if (state.profile) renderProfile(state.profile);
    if (elements["character-search-popover"]?.hidden) return;
    if (elements["character-search-input"]?.value.trim() && state.searchResults.length) {
      renderSearchRows(state.searchResults, false);
    } else if (!state.searchKey) {
      renderRecent();
    }
  }
  function normalizeGlobalRegion(value) {
    const code = String(value || "").trim().toLowerCase();
    return ["as", "naw", "nae", "eu", "la"].includes(code) ? code : "";
  }
  function currentGlobalRegion(params = new URLSearchParams(window.location.search)) {
    return normalizeGlobalRegion(params.get("globalRegion"));
  }
  function readGlobalRegion() {
    const linked = currentGlobalRegion();
    if (linked) return linked;
    const saved = readRegionPreference("notmeter-character-global-region-v1", ["as", "naw", "nae", "eu", "la"]);
    if (saved) return saved;
    return readLocale() === "en" ? "naw" : "as";
  }
  function readRegionPreference(key, validValues) {
    for (const storageName of ["localStorage", "sessionStorage"]) {
      try {
        const saved = globalThis[storageName].getItem(key);
        if (!validValues.includes(saved)) continue;
        if (storageName === "sessionStorage") {
          try { localStorage.setItem(key, saved); } catch {}
        }
        return saved;
      } catch {}
    }
    return "";
  }
  function saveRegionPreference(key, value) {
    for (const storageName of ["localStorage", "sessionStorage"]) {
      try { globalThis[storageName].setItem(key, value); } catch {}
    }
  }
  function characterRegionKey(region, globalRegion) {
    return normalizeOfficialRegion(region) === "ww"
      ? `ww-${normalizeGlobalRegion(globalRegion)}` : normalizeOfficialRegion(region);
  }
  function globalRegionQuery(region, globalRegion) {
    return region === "ww" ? `&globalRegion=${encodeURIComponent(normalizeGlobalRegion(globalRegion))}` : "";
  }
  function globalRegionName(region) {
    const names = globalThis.NotMeterGlobalFieldBossCatalog?.serviceRegions
      .find(item => item.key === normalizeGlobalRegion(region))?.names;
    return names?.[state.locale] || names?.en || "";
  }
  function globalServerName(character) {
    const serverId = Number(character?.serverId);
    const names = globalThis.NotMeterGlobalFieldBossCatalog?.serviceRegions
      .flatMap(region => region.servers).find(server => server.id === serverId)?.names;
    if (names) return names[state.locale] || names.en;
    const localizedId = Math.floor(serverId / 1000) * 1000 + serverId % 100;
    const officialName = String(character?.serverName || "");
    const catalogName = globalThis.NotMeterServerName?.(localizedId, "en");
    return catalogName === officialName
      ? globalThis.NotMeterServerName(localizedId, state.locale) : officialName;
  }
  function matchesSearchScope(item, region) {
    return normalizeOfficialRegion(item.region) === region && (!homepageServerId || Number(item.serverId) === Number(homepageServerId)) && (region !== "ww" ||
      (normalizeGlobalRegion(item.globalRegion) === state.globalRegion &&
       (!state.globalServerId || Number(item.serverId) === Number(state.globalServerId))));
  }
  function selectGlobalSearchRegion(value, repeatSearch = true) {
    const region = normalizeGlobalRegion(value);
    if (!region || (region === state.globalRegion && searchOfficialRegion() === "ww")) return;
    const name = repeatSearch && state.searchKey ? elements["character-search-input"].value.trim() : "";
    resetSearchRegion("ww");
    state.globalRegion = region;
    state.globalServerId = "";
    state.globalServers = [];
    state.globalServersLoaded = "";
    state.globalServersError = false;
    saveRegionPreference("notmeter-character-global-region-v1", region);
    selectSearchRegion("ww");
    if (name) void search(name);
  }
  function selectGlobalServer(value) {
    if (value && !state.globalServers.some(server => String(server.serverId) === String(value))) return;
    state.globalServerId = String(value || "");
    setServerPickerOpen(false, true);
    renderSearchRegion();
    if (state.searchKey) {
      renderSearchRows(state.searchResults, false);
      setPopover(true);
    }
  }
  function setServerPickerOpen(open, restoreFocus = false) {
    const popup = elements["character-server-picker"];
    if (!popup) return;
    popup.hidden = !open;
    elements["character-global-server"].setAttribute("aria-expanded", String(open));
    if (open) {
      setPopover(false);
      state.globalServerQuery = "";
      state.globalServerRace = "all";
      elements["character-server-query"].value = "";
      renderServerOptions();
      elements["character-server-query"].focus();
    } else if (restoreFocus) elements["character-global-server"].focus();
  }
  function positionServerPicker() {
    const popup = elements["character-server-picker"];
    if (!popup || popup.hidden) return;
    const rect = elements["character-global-filters"].getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop || 0, height = viewport?.height || window.innerHeight;
    const below = top + height - rect.bottom - 16, above = rect.top - top - 16;
    const openAbove = below < 260 && above > below;
    const available = Math.max(120, openAbove ? above : below);
    popup.classList.toggle("is-above", openAbove);
    popup.style.maxHeight = `${available}px`;
    elements["character-server-options"].style.maxHeight = `${Math.max(70, Math.min(270, available - 225))}px`;
  }
  function handleServerPickerKey(event) {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setServerPickerOpen(false, true);
      return;
    }
    const options = Array.from(elements["character-server-options"].querySelectorAll("[data-character-server]"));
    const index = options.indexOf(event.target);
    const query = event.target === elements["character-server-query"];
    if ((query || index >= 0) && ["ArrowDown", "ArrowUp"].includes(event.key) && options.length) {
      event.preventDefault();
      const next = index < 0 ? (event.key === "ArrowDown" ? 0 : options.length - 1)
        : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      options[next].focus();
    } else if (query && event.key === "Enter" && options.length === 1) {
      event.preventDefault();
      options[0].click();
    }
  }
  function serverNameMatches(names, query) {
    const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/\s+/g, "");
    const initials = value => Array.from(String(value || ""), character => {
      const code = character.charCodeAt(0) - 0xac00;
      return code >= 0 && code <= 11171 ? "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"[Math.floor(code / 588)] : character;
    }).join("");
    const needle = normalize(query);
    return names.some(name => normalize(name).includes(needle) || normalize(initials(name)).includes(needle));
  }
  function globalServerMatches(server, query) {
    const globalNames = globalThis.NotMeterGlobalFieldBossCatalog?.serviceRegions
      .flatMap(region => region.servers).find(item => item.id === Number(server.serverId))?.names;
    const names = [server.serverName, globalServerName(server), ...Object.values(globalNames || {})];
    const serverId = Number(server.serverId), localizedId = Math.floor(serverId / 1000) * 1000 + serverId % 100;
    if (globalThis.NotMeterServerName?.(localizedId, "en") === server.serverName) {
      for (const locale of Object.keys(COPY)) names.push(globalThis.NotMeterServerName(localizedId, locale));
    }
    return serverNameMatches(names, query);
  }
  function renderServerOptions() {
    const container = elements["character-server-options"];
    if (!container) return;
    const copy = currentCopy();
    const race = state.globalServerRace || "all";
    const labels = { all: copy.searchAll, 1: copy.searchElyos, 2: copy.searchAsmodian };
    for (const button of elements["character-server-races"].querySelectorAll("[data-server-race]")) {
      button.textContent = labels[button.dataset.serverRace];
      button.setAttribute("aria-pressed", String(button.dataset.serverRace === race));
    }
    const all = elements["character-server-all"];
    all.textContent = copy.serverReset;
    all.setAttribute("aria-pressed", String(!state.globalServerId));
    const matches = state.globalServers.filter(server => (race === "all" || String(server.raceId) === race)
      && globalServerMatches(server, state.globalServerQuery));
    container.replaceChildren();
    for (const raceId of [1, 2]) {
      const servers = matches.filter(server => Number(server.raceId) === raceId);
      if (!servers.length) continue;
      const group = node("section", "character-server-group");
      const heading = textNode("h3", labels[raceId]);
      heading.append(textNode("span", formatNumber(servers.length)));
      group.append(heading);
      const grid = node("div", "character-server-grid");
      for (const server of servers) {
        const option = textNode("button", globalServerName(server));
        option.type = "button";
        option.dataset.characterServer = String(server.serverId);
        option.setAttribute("aria-pressed", String(String(server.serverId) === state.globalServerId));
        option.addEventListener("click", () => selectGlobalServer(String(server.serverId)));
        grid.append(option);
      }
      group.append(grid);
      container.append(group);
    }
    const loading = state.globalServersLoading === state.globalRegion;
    const message = loading ? copy.globalServersLoading : state.globalServersError ? copy.globalServersError : copy.serverNoMatch;
    if (!matches.length) container.append(textNode("p", message, "character-server-empty"));
    elements["character-server-status"].textContent = loading ? copy.globalServersLoading
      : copy.serverCount.replace("{count}", formatNumber(matches.length));
    positionServerPicker();
  }
  function renderGlobalFilters() {
    const controls = elements["character-global-filters"];
    if (!controls) return;
    controls.hidden = searchOfficialRegion() !== "ww";
    const copy = currentCopy();
    elements["character-global-region-label"].textContent = copy.searchGlobalLabel;
    elements["character-global-server-label"].textContent = copy.serverFilter;
    const selected = state.globalServers.find(server => String(server.serverId) === state.globalServerId);
    const selectedName = selected ? `${globalServerName(selected)} · ${Number(selected.raceId) === 1 ? copy.searchElyos : copy.searchAsmodian}` : copy.globalAllServers;
    elements["character-global-server-value"].textContent = selectedName;
    elements["character-global-server"].title = selectedName;
    elements["character-global-server"].classList.toggle("is-filtered", !!selected);
    const reset = elements["character-global-server-reset"];
    reset.hidden = !selected;
    reset.setAttribute("aria-label", copy.serverReset);
    reset.title = copy.serverReset;
    const query = elements["character-server-query"];
    query.placeholder = copy.serverSearch;
    query.setAttribute("aria-label", copy.serverSearch);
    elements["character-server-close"].setAttribute("aria-label", copy.serverClose);
    elements["character-server-races"].setAttribute("aria-label", copy.searchRaceFilter);
    renderServerOptions();
    const retry = elements["character-global-retry"];
    retry.textContent = copy.retry;
    retry.hidden = !state.globalServersError;
  }
  async function loadGlobalServers(force = false) {
    const region = state.globalRegion;
    if (!region || (!force && (state.globalServersLoaded === region || state.globalServersError)) ||
        state.globalServersLoading === region) return;
    const requestId = ++state.globalServersRequest;
    state.globalServersLoading = region;
    state.globalServersError = false;
    renderGlobalFilters();
    try {
      const data = await fetchCharacterJson(`/servers?region=ww&globalRegion=${encodeURIComponent(region)}`);
      if (state.globalRegion !== region || requestId !== state.globalServersRequest) return;
      if (!Array.isArray(data?.serverList) || !data.serverList.length) throw new Error("empty server list");
      state.globalServers = data.serverList;
      state.globalServersLoaded = region;
    } catch {
      if (state.globalRegion === region && requestId === state.globalServersRequest) state.globalServersError = true;
    } finally {
      if (requestId === state.globalServersRequest) {
        state.globalServersLoading = "";
        if (state.globalRegion === region) renderSearchRegion();
      }
    }
  }
  function normalizeOfficialRegion(value) {
    if (/^(ww|global)$/i.test(String(value || "").trim())) return "ww";
    return /^(tw|taiwan|zh-tw)$/i.test(String(value || "").trim()) ? "tw" : "kr";
  }
  function currentOfficialRegion(params = new URLSearchParams(window.location.search)) {
    return normalizeOfficialRegion(params.get("region"));
  }
  function searchOfficialRegion() { return state.searchRegion || defaultSearchRegion(state.locale); }
  function defaultSearchRegion(locale) {
    return locale === "ko" ? "kr" : locale === "zh-TW" ? "tw" : "ww";
  }
  function readSearchRegion(locale) {
    return readRegionPreference(`notmeter-character-search-region-v1:${locale}`, ["kr", "tw", "ww"])
      || defaultSearchRegion(locale);
  }
  function resetSearchRegion(region) {
    cancelSearch();
    setServerPickerOpen(false);
    state.searchRegion = region;
    state.searchKey = "";
    state.searchResults = [];
    state.searchComplete = true;
    state.searchRace = "all";
    setPopover(false);
  }
  function selectSearchRegion(region) {
    if (!["kr", "tw", "ww"].includes(region)) return;
    if (region !== searchOfficialRegion()) resetSearchRegion(region);
    saveRegionPreference(`notmeter-character-search-region-v1:${state.locale}`, region);
    renderSearchRegion();
    if (region === "ww") void ensureOfficialNameCatalog().then(refreshLocalizedContent);
  }
  function renderSearchRegion() {
    const copy = currentCopy();
    const region = searchOfficialRegion();
    const global = region === "ww";
    elements["character-search-form"]?.closest?.(".global-character-search")?.classList.toggle("has-global-region", global);
    const group = elements["character-search-regions"];
    if (elements["character-search-region-label"]) elements["character-search-region-label"].textContent = copy.searchScopeLabel;
    const names = { kr: copy.regionKr, tw: copy.regionTw, ww: copy.regionGlobal };
    for (const input of group?.querySelectorAll("[data-character-region]") || []) {
      const geography = input.dataset.characterGlobalRegion;
      input.checked = input.dataset.characterRegion === region && (!geography || geography === state.globalRegion);
      input.closest("label").querySelector("[data-region-name]").textContent = geography
        ? globalRegionName(geography) : names[input.dataset.characterRegion];
    }
    const input = elements["character-search-input"];
    if (input) {
      input.disabled = false;
      input.setAttribute("placeholder", copy.placeholder);
    }
    if (elements["character-search-submit"]) elements["character-search-submit"].disabled = false;
    elements["character-search-form"]?.classList.toggle("is-unavailable", false);
    const note = elements["character-search-region-note"];
    if (note) {
      note.hidden = !global;
      const guide = state.globalServerId ? copy.globalSearchGuide : copy.globalAllServersGuide;
      note.textContent = state.globalServersError ? `${guide} ${copy.globalServersError}` : guide;
    }
    if (elements["character-search-description"]) elements["character-search-description"].textContent = global ? copy.globalDescription : copy.searchDescription;
    renderGlobalFilters();
    if (global) void loadGlobalServers();
    window.NotMeterCouponNotice?.refreshVisibility?.();
  }
  function readLocale() {
    if (globalThis.NotMeterI18n) return globalThis.NotMeterI18n.read();
    try {
      const saved = localStorage.getItem("notmeter-stats-locale");
      if (COPY[saved]) return saved;
    } catch { /* ignored */ }
    const languages = [
      ...(Array.isArray(navigator.languages) ? navigator.languages : []),
      navigator.language,
    ].map(value => String(value || "").trim().toLowerCase()).filter(Boolean);
    for (const language of languages) {
      if (language.startsWith("zh-tw") || language.startsWith("zh-hant") ||
          language.startsWith("zh-hk") || language.startsWith("zh-mo") || language === "zh") return "zh-TW";
      if (language.startsWith("ko")) return "ko";
      if (language.startsWith("en")) return "en";
      if (language.startsWith("zh")) return "zh-TW";
    }
    return "en";
  }
  function titleCategoryLabel(category) {
    if (globalThis.NotMeterI18n?.supported.indexOf(state.locale) > 2) return globalThis.NotMeterI18n.text(({Attack:"Attack type",Defense:"Defense type",Etc:"Utility type"})[category] || "Utility type", state.locale);
    const key = String(category || "Etc");
    const labels = state.locale === "zh-TW"
      ? { Attack: "攻擊系列", Defense: "防禦系列", Etc: "其他系列" }
      : state.locale === "en"
        ? { Attack: "Attack type", Defense: "Defense type", Etc: "Utility type" }
        : { Attack: "공격계열", Defense: "방어계열", Etc: "기타계열" };
    return labels[key] || labels.Etc;
  }
  function isCharacterView() { return new URLSearchParams(window.location.search).get("view") === "character"; }
  function number(value) { return Number.isFinite(Number(value)) ? Number(value) : 0; }
  function formatNumber(value, digits) {
    return new Intl.NumberFormat(state.locale === "zh-TW" ? "zh-TW" : state.locale,
      digits === undefined ? undefined : { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(number(value));
  }
  function formatDateTime(value) {
    const date = new Date(value || 0);
    if (!Number.isFinite(date.getTime())) return "—";
    return new Intl.DateTimeFormat(state.locale === "zh-TW" ? "zh-TW" : state.locale, {
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).format(date);
  }
  function formatCompactCombatPower(value) {
    const combatPower = Math.max(0, number(value));
    if (combatPower >= 1_000_000) return `${Math.floor(combatPower / 1_000)}M`;
    if (combatPower >= 1_000) return `${(combatPower / 1_000).toFixed(1).replace(/\.?0+$/, "")}K`;
    return formatNumber(Math.round(combatPower));
  }
  function canonicalJobName(job) {
    const value = String(job || "").trim();
    const aliases = {
      "劍星": "검성", "殺星": "살성", "弓星": "궁성", "魔道星": "마도성",
      "精靈星": "정령성", "守護星": "수호성", "治癒星": "치유성",
      "護法星": "호법성", "拳星": "권성",
      "Gladiator": "검성", "Templar": "수호성", "Assassin": "살성",
      "Ranger": "궁성", "Sorcerer": "마도성", "Spiritmaster": "정령성",
      "Cleric": "치유성", "Chanter": "호법성", "Brawler": "권성", "Fighter": "권성",
    };
    return aliases[value] || value;
  }
  function jobIcon(job) {
    const canonical = canonicalJobName(job);
    return canonical ? `./assets/jobs/${encodeURIComponent(canonical)}.png` : "./assets/notmeter-icon.png?v=20260927-split";
  }
  function formatCopy(key, values = {}) {
    let value = currentCopy()[key] || COPY.ko[key] || key;
    for (const [name, replacement] of Object.entries(values)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
    return value;
  }
  function localizeGameName(value, type = "") {
    return globalThis.NotMeterStatsLocalization?.gameName?.(value, type) || String(value || "");
  }

  function characterSkillIcon(skill) {
    switch (Number(skill?.id)) {
      case 18780000:
        return "./assets/daevanion/icons/73e35384868211ac71eacef4c99a3d95af9b8e680a79c0409fa39ea688dab87a.webp";
      case 18800000:
        return "./assets/daevanion/icons/ed578489387cd40f4e8571c2a1fac59f842565b0a2a473c70727a0615d5d2012.webp";
      default:
        return skill?.icon || "";
    }
  }

  function safeImageUrl(value) {
    try {
      const url = new URL(String(value || ""), window.location.href);
      if (url.origin === window.location.origin ||
          (url.protocol === "https:" && ["plaync.com", "playnccdn.com", "ncsoft.com"].some(domain =>
            url.hostname === domain || url.hostname.endsWith(`.${domain}`)))) return url.href;
    } catch { /* ignored */ }
    return "./assets/notmeter-icon.png?v=20260927-split";
  }

  function createImage(src, alt) {
    const image = document.createElement("img");
    image.src = safeImageUrl(src);
    image.alt = alt || "";
    image.loading = "lazy";
    image.decoding = "async";
    return image;
  }
  function node(tag, className = "") {
    const element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  }
  function textNode(tag, text, className = "") {
    const element = node(tag, className);
    element.textContent = text == null ? "" : String(text);
    return element;
  }

  window.NotMeterCharacter = {
    activate,
    rankingPortrait,
    characterServerName,
    globalServerName,
    globalRegionName,
    rankingLabel: key => currentCopy()[key] || COPY.en[key],
    rankingServerMatches(server, region, query) {
      if (!query) return true;
      if (region === "ww") return globalServerMatches(server, query);
      const names = Object.keys(COPY).map(locale => globalThis.NotMeterServerName?.(server.serverId, locale));
      return serverNameMatches([server.serverName, ...names], query);
    },
    profileRankings(params, signal) {
      return fetchCharacterJson("/rankings?" + params, { signal, timeoutMs: 16000, cache: "no-store" });
    },
    gameText: localizeOfficialText,
    homepageSearch(name) {
      elements["character-search-input"].value = name;
      return search(name);
    },
    homepageRecent(query = "") {
      cancelSearch();
      state.searchKey = "";
      state.searchResults = [];
      elements["character-search-input"].value = query;
      const matched = renderRecent();
      setPopover(!query || matched);
    },
    homepageWorld: () => state.globalRegion,
    setHomepageScope(region, serverId) {
      const server = String(serverId || "");
      const officialRegion = ["kr", "tw"].includes(region) ? region : "ww";
      if (searchOfficialRegion() === officialRegion && (officialRegion !== "ww" || state.globalRegion === region) &&
          (homepageServerId !== server || state.globalServerId)) resetSearchRegion(officialRegion);
      homepageServerId = server;
      if (officialRegion === "ww") {
        state.globalServerId = "";
        selectGlobalSearchRegion(region, false);
      } else selectSearchRegion(region);
    },
    clearHomepageScope() { homepageServerId = ""; },
    getSearchRegion: searchOfficialRegion,
    setLocale(locale) {
      if (!COPY[locale]) return;
      const changed = state.locale !== locale;
      state.locale = locale;
      if (changed) {
        homepageServerId = "";
        resetSearchRegion(readSearchRegion(locale));
      }
      applyCopy();
      void ensureOfficialNameCatalog().then(refreshLocalizedContent);
      if (changed && isCharacterView() && (state.profile || state.profileLoad)) void loadProfile(true, false);
    },
  };
})();
