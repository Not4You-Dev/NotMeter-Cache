(() => {
  "use strict";
  const shell = document.getElementById("homepage-redesign")?.shadowRoot;
  const header = shell?.querySelector(".hd");
  if (!header || shell.querySelector(".account-protection-notice")) return;

  const messages = {
    "ko": {
      "badge": "중요 공지",
      "details": "자세히 보기",
      "emphasis": "기능 삭제",
      "strip": "히든큐브 추적기 및 주변 펫 성장 대상 감지 기능 삭제 안내",
      "short": "히든큐브 추적기·펫 감지 기능 삭제 안내",
      "dismiss": "이번 화면에서 공지 닫기",
      "notice": "공지사항",
      "title": "계정 보호를 위한\n일부 기능 삭제 안내",
      "intro": "최근 게임 내 공지에서 일반 플레이로 얻을 수 없는 위치 정보와 알림을 제공하는 프로그램에 대한 제재 가능성을 안내했습니다. 이에 따라 NotMeter는 다음 두 기능을 삭제했습니다.",
      "cube": "히든큐브 추적기",
      "cubeOff": "주변 히든큐브 발견 알림과 개봉 상태 표시를 종료했습니다.",
      "cubeOn": "인벤토리의 히든큐브 열쇠 수량 표시",
      "pet": "주변 펫 성장 대상 감지",
      "petOff": "주변 성장 대상 출현 알림과 지역별 감지 설정을 종료했습니다.",
      "petOn": "펫 영혼 획득 알림, 상점 펫 알림, 펫 이해도 지도",
      "kept": "유지",
      "sorry": "이용에 불편을 드려 죄송합니다.",
      "more": "공지 전문 보기",
      "back": "요약으로 돌아가기",
      "close": "공지 닫기",
      "never": "더 이상 보지 않기",
      "today": "오늘 하루 닫기",
      "ok": "확인",
      "fullTitle": "게임 운영정책 관련 안내에 따른 일부 기능 삭제",
      "reason": "최근 인게임 공지를 통해 정상적인 플레이로 확인할 수 없는 위치 정보 및 위치 알림 등을 제공하는 프로그램을 포함하여, 비인가 프로그램 이용이 확인될 경우 운영정책에 따라 제재될 수 있다는 안내가 있었습니다.",
      "review": "이에 따라 NotMeter의 기능 중 해당 안내와 관련해 오해의 소지가 있거나 이용자에게 불이익이 발생할 가능성이 있는 기능을 검토했습니다.",
      "decision": "이용자 여러분의 계정 보호를 최우선으로 고려하여 다음 두 기능을 선제적으로 삭제했습니다.",
      "cubeTitle": "히든큐브 추적기 삭제",
      "cubeDetail": "주변 히든큐브 발견 알림 및 개봉 상태 표시 기능이 삭제되었습니다.",
      "cubeRemain": "인벤토리에 보유한 히든큐브 열쇠 수량 표시는 기존과 동일하게 유지됩니다.",
      "petTitle": "주변 펫 성장 대상 감지 기능 삭제",
      "petDetail": "주변에 성장 가능한 펫 대상이 출현했을 때 표시되던 알림과 지역별 감지 설정이 삭제되었습니다.",
      "petRemain": "펫 영혼 획득 알림, 상점 펫 알림, 펫 이해도 지도는 기존과 동일하게 이용할 수 있습니다.",
      "apology": "해당 기능을 유용하게 사용하시던 분들께 불편을 드리게 되어 죄송합니다.",
      "promise": "편의성이 높은 기능이라도 이용자분들의 계정에 불이익이 발생할 가능성이 있다면 신중하게 판단해야 한다고 생각합니다.",
      "closing": "이번 조치는 잠재적인 위험을 줄이기 위한 예방적 결정이며, 앞으로도 게임 운영정책과 공지 사항을 지속적으로 확인하여 신중하게 개발하겠습니다. 너른 양해 부탁드립니다."
    },
    "en": {
      "badge": "Important notice",
      "details": "View details",
      "emphasis": "removed",
      "briefEmphasis": "changes",
      "strip": "We’ve removed the Hidden Cube Tracker and nearby target alerts for pet growth",
      "short": "Cube and pet alert changes",
      "dismiss": "Dismiss this notice for now",
      "notice": "Announcement",
      "title": "Two features removed\nto protect your account",
      "intro": "A recent in-game notice warned that using software to get location details or alerts unavailable through normal gameplay may lead to penalties. As a precaution, we’ve removed two features from NotMeter.",
      "cube": "Hidden Cube Tracker",
      "cubeOff": "NotMeter no longer alerts you to nearby Hidden Cubes or shows whether they’ve been opened.",
      "cubeOn": "Hidden Cube Key count in your inventory",
      "pet": "Detection of nearby targets for pet growth",
      "petOff": "We’ve removed alerts for nearby targets and the detection settings for each region.",
      "petOn": "Pet Soul acquisition alerts, shop pet alerts, and the Pet Insight Map",
      "kept": "Still available",
      "sorry": "We’re sorry for the inconvenience.",
      "more": "Read full notice",
      "back": "Back to summary",
      "close": "Close notice",
      "never": "Don’t show again",
      "today": "Hide for today",
      "ok": "OK",
      "fullTitle": "Two features removed after the in-game policy notice",
      "reason": "A recent in-game notice warned that players found using unauthorized software may face penalties under the game’s policies. This includes software that provides location information or alerts that players cannot obtain through normal gameplay.",
      "review": "We reviewed NotMeter for features that could cause confusion in light of the notice or put players’ accounts at risk.",
      "decision": "Protecting your account is our top priority. As a precaution, we removed the following two features.",
      "cubeTitle": "Hidden Cube Tracker removed",
      "cubeDetail": "NotMeter no longer alerts you to nearby Hidden Cubes or shows whether they have been opened.",
      "cubeRemain": "You can still see how many Hidden Cube Keys you have in your inventory.",
      "petTitle": "Detection of nearby targets for pet growth removed",
      "petDetail": "NotMeter no longer alerts you when a target that can help your pets grow appears nearby. We also removed the detection settings for each region.",
      "petRemain": "Pet Soul acquisition alerts, shop pet alerts, and the Pet Insight Map are still available as before.",
      "apology": "We apologize for the inconvenience to everyone who relied on these features.",
      "promise": "However useful a feature may be, we believe any potential risk to your account deserves careful consideration.",
      "closing": "We made this change as a precaution to reduce potential risks. We’ll continue to review the game’s policies and notices and take them into account as we develop NotMeter. Thank you for your understanding."
    },
    "zh-TW": {
      "badge": "重要公告",
      "details": "查看詳情",
      "emphasis": "移除",
      "strip": "移除隱藏背包追蹤及附近寵物成長目標偵測功能",
      "short": "移除隱藏背包追蹤與寵物偵測",
      "dismiss": "在此頁面關閉公告",
      "notice": "公告",
      "title": "為保障帳號安全\n移除部分功能",
      "intro": "近期的遊戲內公告指出，使用未經授權的程式取得正常遊玩時無法得知的位置資訊或位置提醒，可能會受到處分。為保障各位的帳號安全，NotMeter 已移除以下兩項功能。",
      "cube": "隱藏背包追蹤",
      "cubeOff": "不再提醒您附近有隱藏背包，也不再顯示是否已開啟。",
      "cubeOn": "顯示背包內的隱藏背包鑰匙數量",
      "pet": "附近寵物成長目標偵測",
      "petOff": "已移除附近出現成長目標時的通知及各地區的偵測設定。",
      "petOn": "寵物靈魂獲得通知、商店寵物通知、寵物理解度地圖",
      "kept": "保留",
      "sorry": "造成不便，敬請見諒。",
      "more": "查看公告全文",
      "back": "返回摘要",
      "close": "關閉公告",
      "never": "不再顯示",
      "today": "今天不再顯示",
      "ok": "確定",
      "fullTitle": "配合遊戲營運政策公告移除部分功能",
      "reason": "近期的遊戲內公告指出，若經確認使用未經授權的程式，可能會依營運政策受到處分。這也包括提供正常遊玩時無法得知的位置資訊或位置提醒等功能的程式。",
      "review": "我們因此檢視了 NotMeter 的各項功能，確認哪些功能可能因公告內容而引起誤解，或讓玩家的帳號面臨風險。",
      "decision": "為優先保障各位玩家的帳號安全，我們主動移除了以下兩項功能。",
      "cubeTitle": "移除隱藏背包追蹤功能",
      "cubeDetail": "已移除發現附近隱藏背包時的提醒，以及顯示背包是否已開啟的功能。",
      "cubeRemain": "背包內持有的隱藏背包鑰匙數量仍會照常顯示。",
      "petTitle": "移除附近寵物成長目標偵測功能",
      "petDetail": "已移除附近出現可讓寵物成長的目標時發出的通知，以及各地區的偵測設定。",
      "petRemain": "「寵物靈魂獲得通知」、「商店寵物通知」和「寵物理解度地圖」仍可照常使用。",
      "apology": "對於這次調整為平時使用這些功能的玩家帶來的不便，我們深感抱歉。",
      "promise": "我們認為，即使功能再方便，只要可能影響玩家的帳號權益，就必須審慎評估。",
      "closing": "這次調整是為了預先降低潛在風險。今後我們會持續留意遊戲營運政策與公告，審慎開發各項功能。敬請各位諒解。"
    },
    "ja-JP": {
      "badge": "重要なお知らせ",
      "details": "詳細を見る",
      "emphasis": "削除",
      "briefEmphasis": "終了",
      "strip": "ヒドゥン キューブの追跡機能と周辺のペット成長対象の検知機能を削除しました",
      "short": "キューブ追跡・ペット検知の終了",
      "dismiss": "この画面でお知らせを閉じる",
      "notice": "お知らせ",
      "title": "アカウント保護に伴う\n一部機能削除のお知らせ",
      "intro": "先日のゲーム内のお知らせでは、通常のプレイでは得られない位置情報を表示・通知するプログラムの使用は、処分の対象になる可能性があると案内されました。これを受け、NotMeter では以下の二つの機能を削除しました。",
      "cube": "ヒドゥン キューブの追跡",
      "cubeOff": "周辺での発見通知と、開封済みかどうかの表示を終了しました。",
      "cubeOn": "ヒドゥン キューブの鍵の所持数表示",
      "pet": "周辺のペット成長対象の検知",
      "petOff": "周辺に成長対象が出現した際の通知と、地域ごとの検知設定を削除しました。",
      "petOn": "ペットの魂獲得通知、ショップのペット通知、ペット理解度マップ",
      "kept": "継続",
      "sorry": "ご不便をおかけして申し訳ございません。",
      "more": "お知らせの全文を読む",
      "back": "概要に戻る",
      "close": "お知らせを閉じる",
      "never": "今後表示しない",
      "today": "今日は表示しない",
      "ok": "確認",
      "fullTitle": "ゲームの運営ポリシーに関するお知らせを受け、一部機能を削除",
      "reason": "先日のゲーム内のお知らせでは、未承認のプログラムの使用が確認された場合、運営ポリシーに基づいて処分を受ける可能性があると案内されました。通常のプレイでは確認できない位置情報の表示や位置の通知を行うプログラムも対象に含まれます。",
      "review": "このお知らせを受け、NotMeter の機能のうち、誤解を招くおそれがあるものや、ご利用の皆さまに不利益が生じる可能性があるものを見直しました。",
      "decision": "皆さまのアカウントの保護を最優先に考え、予防措置として以下の二つの機能を削除しました。",
      "cubeTitle": "ヒドゥン キューブの追跡機能を削除",
      "cubeDetail": "周辺のヒドゥン キューブを発見した際の通知と、開封済みかどうかの表示を削除しました。",
      "cubeRemain": "所持品にあるヒドゥン キューブの鍵の数は、これまでどおり表示されます。",
      "petTitle": "周辺のペット成長対象の検知機能を削除",
      "petDetail": "ペットの成長に役立つ対象が周辺に出現した際の通知と、地域ごとの検知設定を削除しました。",
      "petRemain": "「ペットの魂獲得通知」「ショップのペット通知」「ペット理解度マップ」は、引き続きご利用いただけます。",
      "apology": "これらの機能をご活用くださっていた皆さまには、ご不便をおかけして申し訳ございません。",
      "promise": "どれほど便利な機能であっても、皆さまのアカウントに不利益が生じる可能性があれば、慎重に判断すべきだと考えています。",
      "closing": "今回の対応は、想定されるリスクをあらかじめ減らすためのものです。今後もゲームの運営ポリシーやお知らせを随時確認し、慎重に開発を進めてまいります。何卒ご理解のほどよろしくお願いいたします。"
    },
    "de-DE": {
      "badge": "Wichtiger Hinweis",
      "details": "Details ansehen",
      "emphasis": "entfernt",
      "strip": "Kubus-Tracker und Erkennung von Zielen für das Haustierwachstum in der Nähe entfernt",
      "short": "Kuben und Pets · Ortung entfernt",
      "dismiss": "Hinweis auf dieser Seite ausblenden",
      "notice": "Mitteilung",
      "title": "Zum Schutz deines Kontos\nentfallen zwei Funktionen",
      "intro": "Laut einer Mitteilung im Spiel drohen Sanktionen, wenn du Programme nutzt, die dir Positionsdaten oder Hinweise liefern, die du beim normalen Spielen nicht erhältst. Deshalb haben wir zwei Funktionen aus NotMeter entfernt.",
      "cube": "Kubus-Tracker",
      "cubeOff": "NotMeter meldet keine versteckten Kuben in der Nähe mehr und zeigt nicht mehr an, ob sie geöffnet wurden.",
      "cubeOn": "Anzahl der Kubusschlüssel im Inventar",
      "pet": "Erkennung naher Ziele für das Haustierwachstum",
      "petOff": "Hinweise auf neu erschienene Ziele in der Nähe und die Einstellungen zur Erkennung pro Gebiet entfallen.",
      "petOn": "Meldungen zu erhaltenen Haustierseelen und Haustieren im Shop sowie die Karte zur Pet-Kenntnis",
      "kept": "Wie bisher",
      "sorry": "Wir entschuldigen uns für die Unannehmlichkeiten.",
      "more": "Ganze Mitteilung lesen",
      "back": "Zurück zur Übersicht",
      "close": "Mitteilung schließen",
      "never": "Nicht mehr anzeigen",
      "today": "Für heute ausblenden",
      "ok": "OK",
      "fullTitle": "Zwei Funktionen nach einem Hinweis zu den Spielregeln entfernt",
      "reason": "In einer aktuellen Mitteilung im Spiel wurde darauf hingewiesen, dass der nachgewiesene Einsatz nicht zugelassener Programme gemäß den Spielregeln zu Sanktionen führen kann. Dazu zählen auch Programme, die im normalen Spiel nicht verfügbare Positionsdaten oder entsprechende Hinweise liefern.",
      "review": "Daraufhin haben wir geprüft, welche Funktionen von NotMeter im Zusammenhang mit dieser Mitteilung zu Missverständnissen führen oder für dich Nachteile haben könnten.",
      "decision": "Der Schutz deines Kontos hat für uns Vorrang. Deshalb haben wir vorsorglich die folgenden beiden Funktionen entfernt.",
      "cubeTitle": "Kubus-Tracker entfernt",
      "cubeDetail": "NotMeter meldet keine versteckten Kuben in der Nähe mehr und zeigt nicht mehr an, ob sie bereits geöffnet wurden.",
      "cubeRemain": "Die Anzahl der Kubusschlüssel in deinem Inventar wird weiterhin angezeigt.",
      "petTitle": "Erkennung naher Ziele für das Haustierwachstum entfernt",
      "petDetail": "Die Hinweise auf neu erschienene Monster in der Nähe, mit denen du deine Haustiere weiterentwickeln kannst, und die zugehörigen Gebietseinstellungen entfallen.",
      "petRemain": "Die Meldungen zum Erhalt von Haustierseelen und zu Haustieren im Shop sowie die Karte zur Pet-Kenntnis bleiben unverändert verfügbar.",
      "apology": "Falls du diese Funktionen genutzt hast, entschuldigen wir uns für die Unannehmlichkeiten.",
      "promise": "Auch bei besonders nützlichen Funktionen müssen wir sorgfältig abwägen, ob sie dein Konto gefährden könnten.",
      "closing": "Mit dieser Vorsichtsmaßnahme möchten wir mögliche Risiken verringern. Wir werden die Spielregeln und Ankündigungen auch künftig im Blick behalten und bei der Weiterentwicklung von NotMeter berücksichtigen. Vielen Dank für dein Verständnis."
    },
    "fr-FR": {
      "badge": "Annonce importante",
      "details": "Voir les détails",
      "emphasis": "Fin du suivi",
      "briefEmphasis": "fin du suivi",
      "strip": "Fin du suivi des cubes cachés et de la détection des cibles proches pour la progression des familiers",
      "short": "Cubes et familiers · fin du suivi",
      "dismiss": "Masquer l’annonce sur cette page",
      "notice": "Annonce",
      "title": "Deux fonctions retirées\npour protéger votre compte",
      "intro": "Une annonce en jeu a rappelé que l’utilisation de programmes donnant accès à des données ou alertes de localisation normalement indisponibles peut entraîner des sanctions. Nous avons donc retiré deux fonctions de NotMeter.",
      "cube": "Suivi des cubes cachés",
      "cubeOff": "NotMeter ne signale plus les cubes cachés à proximité et n’indique plus s’ils ont été ouverts.",
      "cubeOn": "Nombre de clés de cube caché dans l’inventaire",
      "pet": "Détection des cibles de progression des familiers",
      "petOff": "Les alertes d’apparition de cibles à proximité et les réglages de détection par zone ont été supprimés.",
      "petOn": "Alertes d’obtention d’âmes de familier, alertes de familiers en boutique et carte de perception de familier",
      "kept": "Maintien",
      "sorry": "Nous vous prions de nous excuser pour la gêne occasionnée.",
      "more": "Lire l’annonce complète",
      "back": "Retour au résumé",
      "close": "Fermer l’annonce",
      "never": "Ne plus afficher",
      "today": "Masquer pour aujourd’hui",
      "ok": "OK",
      "fullTitle": "Retrait de deux fonctionnalités à la suite d’une annonce sur les règles du jeu",
      "reason": "Une annonce récente en jeu a rappelé que toute utilisation avérée de programmes non autorisés peut entraîner des sanctions au titre des règles du jeu. Sont notamment concernés les programmes qui fournissent des informations ou des alertes de localisation auxquelles les joueurs n’ont normalement pas accès.",
      "review": "Nous avons donc examiné les fonctionnalités de NotMeter susceptibles de prêter à confusion au regard de cette annonce ou de vous porter préjudice.",
      "decision": "La protection de votre compte est notre priorité. Par précaution, nous avons retiré les deux fonctionnalités suivantes.",
      "cubeTitle": "Retrait du suivi des cubes cachés",
      "cubeDetail": "NotMeter ne signale plus les cubes cachés à proximité et n’indique plus s’ils ont déjà été ouverts.",
      "cubeRemain": "Le nombre de clés de cube caché dans votre inventaire reste affiché.",
      "petTitle": "Retrait de la détection des cibles de progression des familiers à proximité",
      "petDetail": "Nous avons supprimé les alertes qui signalaient l’apparition à proximité de monstres permettant de faire progresser vos familiers, ainsi que les réglages de détection par zone.",
      "petRemain": "Les alertes d’obtention d’âmes de familier, les alertes de familiers en boutique et la carte de perception de familier restent disponibles sans changement.",
      "apology": "Nous présentons nos excuses à toutes les personnes qui utilisaient ces fonctionnalités pour la gêne occasionnée.",
      "promise": "Quelle que soit l’utilité d’une fonctionnalité, nous devons en évaluer soigneusement les conséquences possibles pour votre compte.",
      "closing": "Cette mesure de précaution vise à limiter les risques. Nous continuerons à suivre les règles du jeu et les annonces officielles et à en tenir compte lors du développement de NotMeter. Merci de votre compréhension."
    },
    "es-ES": {
      "badge": "Aviso importante",
      "details": "Ver detalles",
      "emphasis": "retirado",
      "briefEmphasis": "Cambios",
      "strip": "Hemos retirado el rastreador de cubos ocultos y la detección de objetivos cercanos para mejorar mascotas",
      "short": "Cambios en cubos y mascotas",
      "dismiss": "Ocultar este aviso por ahora",
      "notice": "Aviso",
      "title": "Retiramos dos funciones\npara proteger tu cuenta",
      "intro": "Un aviso reciente del juego advierte de posibles sanciones por usar programas que ofrecen datos o alertas de ubicación que no puedes obtener jugando con normalidad. Por precaución, hemos retirado dos funciones de NotMeter.",
      "cube": "Rastreador de cubos ocultos",
      "cubeOff": "NotMeter ya no avisa de la presencia de cubos ocultos cercanos ni indica si se han abierto.",
      "cubeOn": "Cantidad de llaves de cubo oculto en el inventario",
      "pet": "Detección de objetivos cercanos para mejorar mascotas",
      "petOff": "Hemos retirado los avisos de aparición de objetivos cercanos y los ajustes de detección por zona.",
      "petOn": "Avisos de obtención de almas de mascota, avisos de mascotas de la tienda y Mapa de Comprensión de mascota",
      "kept": "Sin cambios",
      "sorry": "Disculpa las molestias.",
      "more": "Leer el aviso completo",
      "back": "Volver al resumen",
      "close": "Cerrar el aviso",
      "never": "No volver a mostrar",
      "today": "Ocultar hoy",
      "ok": "Aceptar",
      "fullTitle": "Retirada de dos funciones tras el aviso sobre las normas del juego",
      "reason": "En un aviso reciente dentro del juego se recordó que, si se confirma el uso de programas no autorizados, pueden aplicarse sanciones según las normas del juego. Esto incluye los programas que ofrecen información o alertas de ubicación que no se pueden obtener jugando con normalidad.",
      "review": "Por ello, hemos revisado las funciones de NotMeter que podrían dar lugar a malentendidos a raíz del aviso o perjudicar a quienes las usan.",
      "decision": "Proteger tu cuenta es nuestra prioridad. Por precaución, hemos retirado las dos funciones siguientes.",
      "cubeTitle": "Retirada del rastreador de cubos ocultos",
      "cubeDetail": "NotMeter ya no avisa de la presencia de cubos ocultos cercanos ni indica si ya se han abierto.",
      "cubeRemain": "Seguirás viendo cuántas llaves de cubo oculto tienes en el inventario.",
      "petTitle": "Retirada de la detección de objetivos cercanos para mejorar mascotas",
      "petDetail": "Hemos eliminado los avisos que recibías cuando aparecía cerca un monstruo que te permitía mejorar a tus mascotas, así como los ajustes de detección por zona.",
      "petRemain": "Los avisos de obtención de almas de mascota, los avisos de mascotas de la tienda y el Mapa de Comprensión de mascota siguen disponibles sin cambios.",
      "apology": "Si usabas estas funciones, te pedimos disculpas por las molestias.",
      "promise": "Por muy útil que sea una función, debemos valorar con cuidado cualquier riesgo que pueda suponer para tu cuenta.",
      "closing": "Hemos tomado esta medida por precaución para reducir los posibles riesgos. Seguiremos revisando las normas y los avisos del juego y los tendremos en cuenta al desarrollar NotMeter. Gracias por tu comprensión."
    },
    "pt-BR": {
      "badge": "Aviso importante",
      "details": "Ver detalhes",
      "emphasis": "Removemos",
      "briefEmphasis": "Mudanças",
      "strip": "Removemos o rastreador de cubos ocultos e a detecção de alvos próximos para a evolução de pets",
      "short": "Mudanças em cubos e pets",
      "dismiss": "Ocultar este aviso por enquanto",
      "notice": "Comunicado",
      "title": "Removemos dois recursos\npara proteger sua conta",
      "intro": "Segundo um aviso recente no jogo, usar programas que fornecem dados ou alertas de localização que você não conseguiria obter jogando normalmente pode resultar em penalidades. Por precaução, removemos dois recursos do NotMeter.",
      "cube": "Rastreador de cubos ocultos",
      "cubeOff": "O NotMeter não avisa mais quando há cubos ocultos por perto nem mostra se eles já foram abertos.",
      "cubeOn": "Quantidade de chaves de cubo oculto no inventário",
      "pet": "Detecção de alvos próximos para a evolução de pets",
      "petOff": "Removemos os alertas de alvos que surgem por perto e as configurações de detecção por região.",
      "petOn": "Avisos de obtenção de almas de pet, avisos de pets na loja e Mapa de Compreensão do mascote",
      "kept": "Sem alterações",
      "sorry": "Pedimos desculpas pelo transtorno.",
      "more": "Ler o aviso completo",
      "back": "Voltar ao resumo",
      "close": "Fechar o aviso",
      "never": "Não mostrar mais",
      "today": "Ocultar hoje",
      "ok": "OK",
      "fullTitle": "Remoção de dois recursos após o aviso sobre as regras do jogo",
      "reason": "Um aviso recente no jogo informou que o uso comprovado de programas não autorizados pode resultar em penalidades previstas nas regras do jogo. Isso inclui programas que fornecem informações ou alertas de localização que o jogador não teria como obter jogando normalmente.",
      "review": "Por isso, analisamos quais recursos do NotMeter poderiam gerar mal-entendidos diante desse aviso ou prejudicar quem os utiliza.",
      "decision": "Proteger sua conta é nossa prioridade. Por precaução, removemos os dois recursos a seguir.",
      "cubeTitle": "Remoção do rastreador de cubos ocultos",
      "cubeDetail": "O NotMeter não avisa mais quando há cubos ocultos por perto nem mostra se eles já foram abertos.",
      "cubeRemain": "A quantidade de chaves de cubo oculto no seu inventário continua visível.",
      "petTitle": "Remoção da detecção de alvos próximos para a evolução de pets",
      "petDetail": "Removemos os alertas que apareciam quando surgia por perto um monstro que permitia evoluir seus pets, além das configurações de detecção por região.",
      "petRemain": "Os avisos de obtenção de almas de pet, os avisos de pets na loja e o Mapa de Compreensão do mascote continuam disponíveis sem alterações.",
      "apology": "Pedimos desculpas pelo transtorno a quem usava esses recursos.",
      "promise": "Por mais útil que seja um recurso, precisamos avaliar com cuidado qualquer risco que ele possa representar para sua conta.",
      "closing": "Tomamos essa medida preventiva para reduzir possíveis riscos. Continuaremos acompanhando as regras e os avisos do jogo e levando essas informações em conta no desenvolvimento do NotMeter. Agradecemos a compreensão."
    },
    "vi": {
      "badge": "Thông báo quan trọng",
      "details": "Xem chi tiết",
      "emphasis": "Gỡ",
      "briefEmphasis": "Ngừng",
      "strip": "Gỡ tính năng theo dõi khối ẩn và phát hiện mục tiêu tăng cấp thú cưng ở gần",
      "short": "Ngừng dò khối ẩn và thú cưng",
      "dismiss": "Đóng thông báo trên trang này",
      "notice": "Thông báo",
      "title": "Gỡ hai tính năng để\nbảo vệ tài khoản",
      "intro": "Theo thông báo gần đây trong trò chơi, người chơi có thể bị xử lý nếu dùng phần mềm cung cấp thông tin hoặc cảnh báo về những vị trí mà họ không thể xác định khi chơi bình thường. Để bảo vệ tài khoản của bạn, NotMeter đã gỡ hai tính năng sau.",
      "cube": "Theo dõi khối ẩn",
      "cubeOff": "Đã gỡ thông báo khi có khối ẩn ở gần và phần hiển thị khối ẩn đã mở hay chưa.",
      "cubeOn": "Số chìa khóa khối ẩn trong túi",
      "pet": "Phát hiện mục tiêu tăng cấp thú cưng ở gần",
      "petOff": "Đã gỡ thông báo khi mục tiêu xuất hiện ở gần và tùy chọn phát hiện theo từng khu vực.",
      "petOn": "Thông báo nhận linh hồn thú cưng, thông báo thú cưng trong cửa hàng và bản đồ hiểu biết thú cưng",
      "kept": "Giữ lại",
      "sorry": "Chúng tôi xin lỗi vì sự bất tiện này.",
      "more": "Xem toàn bộ thông báo",
      "back": "Quay lại phần tóm tắt",
      "close": "Đóng thông báo",
      "never": "Không hiện lại",
      "today": "Ẩn đến hết hôm nay",
      "ok": "Xác nhận",
      "fullTitle": "Gỡ bỏ một số tính năng sau thông báo về chính sách vận hành trò chơi",
      "reason": "Theo thông báo gần đây trong trò chơi, nếu bị phát hiện sử dụng phần mềm không được phép, người chơi có thể bị xử lý theo chính sách vận hành. Quy định này áp dụng cả với phần mềm cung cấp thông tin hoặc cảnh báo về những vị trí mà người chơi không thể xác định khi chơi bình thường.",
      "review": "Vì vậy, chúng tôi đã rà soát các tính năng của NotMeter có thể gây hiểu lầm liên quan đến thông báo này hoặc gây bất lợi cho người chơi.",
      "decision": "Để ưu tiên bảo vệ tài khoản của người chơi, chúng tôi đã chủ động gỡ bỏ hai tính năng sau.",
      "cubeTitle": "Gỡ bỏ tính năng theo dõi khối ẩn",
      "cubeDetail": "Đã gỡ bỏ thông báo khi phát hiện khối ẩn ở gần và phần hiển thị trạng thái đã mở hay chưa của khối ẩn.",
      "cubeRemain": "Số lượng chìa khóa khối ẩn trong túi vẫn hiển thị như trước.",
      "petTitle": "Gỡ bỏ tính năng phát hiện mục tiêu tăng cấp thú cưng ở gần",
      "petDetail": "Đã gỡ bỏ thông báo khi mục tiêu giúp tăng cấp thú cưng xuất hiện ở gần, cùng với các tùy chọn phát hiện theo từng khu vực.",
      "petRemain": "Bạn vẫn có thể sử dụng thông báo nhận linh hồn thú cưng, thông báo thú cưng trong cửa hàng và bản đồ hiểu biết thú cưng như trước.",
      "apology": "Chúng tôi xin lỗi vì những bất tiện mà thay đổi này gây ra cho những người chơi thường dùng các tính năng trên.",
      "promise": "Chúng tôi cho rằng dù một tính năng có tiện lợi đến đâu, nếu có khả năng gây bất lợi cho tài khoản của người chơi thì chúng tôi vẫn cần cân nhắc kỹ.",
      "closing": "Đây là biện pháp phòng ngừa nhằm giảm thiểu rủi ro. Chúng tôi sẽ tiếp tục theo dõi chính sách vận hành và các thông báo của trò chơi để thận trọng hơn khi phát triển các tính năng. Mong các bạn thông cảm."
    },
    "ru-RU": {
      "badge": "Важное объявление",
      "details": "Подробнее",
      "emphasis": "Удалены",
      "briefEmphasis": "поиск убран",
      "strip": "Удалены отслеживание скрытых кубов и поиск ближайших целей для развития питомцев",
      "short": "Кубы и питомцы · поиск убран",
      "dismiss": "Скрыть объявление на этой странице",
      "notice": "Объявление",
      "title": "Для защиты аккаунтов\nудалены две функции",
      "intro": "В игре предупредили о возможных санкциях за использование программ, которые показывают недоступные в обычной игре данные о местоположении или присылают о нём уведомления. Поэтому мы убрали две функции NotMeter.",
      "cube": "Отслеживание скрытых кубов",
      "cubeOff": "NotMeter больше не сообщает о скрытых кубах поблизости и не показывает, открыты ли они.",
      "cubeOn": "Количество ключей скрытого куба в инвентаре",
      "pet": "Поиск ближайших целей для развития питомцев",
      "petOff": "Мы убрали уведомления о появлении целей поблизости и настройки обнаружения по регионам.",
      "petOn": "Уведомления о получении душ питомцев и о питомцах в магазине, а также карта «Знание питомцев»",
      "kept": "Как прежде",
      "sorry": "Приносим извинения за неудобства.",
      "more": "Читать объявление целиком",
      "back": "Кратко об изменениях",
      "close": "Закрыть объявление",
      "never": "Больше не показывать",
      "today": "Скрыть до завтра",
      "ok": "ОК",
      "fullTitle": "Две функции удалены после объявления о правилах игры",
      "reason": "В недавнем игровом объявлении предупредили, что за подтверждённое использование неразрешённых программ возможны санкции в соответствии с правилами игры. Это касается в том числе программ, которые показывают сведения о местоположении или присылают уведомления о нём, если эти данные недоступны в ходе обычной игры.",
      "review": "Мы проверили, какие функции NotMeter в свете этого объявления могут вызвать недоразумения или привести к нежелательным последствиям для игроков.",
      "decision": "Безопасность ваших учётных записей для нас важнее всего. В качестве меры предосторожности мы удалили две функции.",
      "cubeTitle": "Удалено отслеживание скрытых кубов",
      "cubeDetail": "NotMeter больше не сообщает о скрытых кубах поблизости и не показывает, открыты ли они.",
      "cubeRemain": "Количество ключей скрытого куба в инвентаре по-прежнему отображается.",
      "petTitle": "Удалён поиск ближайших целей для развития питомцев",
      "petDetail": "Мы убрали уведомления о появлении поблизости монстров, с помощью которых можно развивать питомцев, а также настройки обнаружения по регионам.",
      "petRemain": "Уведомления о получении душ питомцев и о питомцах в магазине, а также карта «Знание питомцев» по-прежнему доступны без изменений.",
      "apology": "Приносим извинения за неудобства всем, кто пользовался этими функциями.",
      "promise": "Какой бы полезной ни была функция, мы должны тщательно оценивать все возможные риски для вашей учётной записи.",
      "closing": "Мы приняли эту меру предосторожности, чтобы снизить возможные риски. Мы продолжим следить за правилами игры и объявлениями и учитывать их при дальнейшей разработке NotMeter. Благодарим за понимание."
    }
  };
  const key = "notmeter.notice.cube-pet-removal";
  const block = document.createElement("div");
  block.className = "account-protection-notice";
  block.hidden = true;
  const root = block.attachShadow({ mode: "open" });
  const $ = selector => root.querySelector(selector);
  const icons = {
    "cube": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"></path><path d=\"m3.3 7 8.7 5 8.7-5\"></path><path d=\"M12 22V12\"></path>",
    "pet": "<circle cx=\"11\" cy=\"4\" r=\"2\"></circle><circle cx=\"18\" cy=\"8\" r=\"2\"></circle><circle cx=\"20\" cy=\"16\" r=\"2\"></circle><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z\"></path>",
    "file": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"></path><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"></path><path d=\"M10 9H8\"></path><path d=\"M16 13H8\"></path><path d=\"M16 17H8\"></path>",
    "back": "<path d=\"m12 19-7-7 7-7\"></path><path d=\"M19 12H5\"></path>",
    "next": "<path d=\"m9 18 6-6-6-6\"></path>",
    "x": "<path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path>",
    "check": "<path d=\"M20 6 9 17l-5-5\"></path>"
  };
  const icon = (name, size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  const pair = (type, symbol) => `
    <section>
      <div class="np-glyph">${icon(symbol, 22)}</div>
      <div>
        <h2 data-copy="${type}"></h2>
        <p data-copy="${type}Off"></p>
        <div class="np-keep"><b data-copy="kept"></b><span data-copy="${type}On"></span></div>
      </div>
    </section>`;
  const details = type => `
    <section>
      <h2 data-copy="${type}Title"></h2>
      <p data-copy="${type}Detail"></p>
      <p data-copy="${type}Remain"></p>
    </section>`;
  const back = (sticky = "") => `<button type="button" class="np-back ${sticky}">${icon("back", 16)}<span data-copy="back"></span></button>`;

  root.innerHTML = `
    <div class="np-topline">
      <div class="np-signal" aria-hidden="true"><i></i><i></i></div>
      <div class="np-row">
        <button type="button" class="np-trigger" aria-haspopup="dialog">
          <b class="np-flag">
            <svg aria-hidden="true" viewBox="2 0 28 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
              <g class="np-horn"><path stroke-width="1.6" d="M12 7c3 0 5-1 8-3v15c-3-2-5-3-8-3H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm-5 9 2 5h3l-1-5M10 7v9"/><path d="M12 8v7q4 0 7 2V6q-3 2-7 2" stroke="none" fill="currentColor"/></g>
              <path class="np-wave" stroke-width="1.9" d="M23 8q2 3 0 6"/>
              <path class="np-wave" stroke-width="1.9" d="M26 5q4.5 6 0 12"/>
            </svg>
            <span data-copy="badge"></span>
          </b>
          <span class="np-words"><span class="np-wide-words" data-copy="strip"></span><span class="np-short-words" data-copy="short"></span></span>
          <span class="np-details"><span data-copy="details"></span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></span>
        </button>
        <button type="button" class="np-skip">${icon("x", 16)}</button>
      </div>
    </div>
    <dialog class="np-modal" aria-labelledby="np-title">
      <button type="button" class="np-x">${icon("x", 19)}</button>
      <div class="np-scroll" tabindex="0">
        <div class="np-banner">
          <div class="np-hero">
            <div class="np-publisher">
              <span class="np-logo"><img src="./assets/notmeter-mark.svg" width="22" height="22" alt=""><b>NotMeter</b></span>
              <span data-copy="notice"></span>
            </div>
            <h1 id="np-title" tabindex="-1" data-copy="title"></h1>
          </div>
          <div class="np-article">
            <p data-copy="intro"></p>
            <div class="np-pair">${pair("cube", "cube")}${pair("pet", "pet")}</div>
            <div class="np-note">
              <p data-copy="sorry"></p>
              <button type="button" class="np-more">${icon("file", 15)}<span data-copy="more"></span>${icon("next", 15)}</button>
            </div>
          </div>
        </div>
        <div class="np-full" hidden>
          ${back("np-sticky")}
          <h1 id="np-full-title" tabindex="-1" data-copy="fullTitle"></h1>
          <p data-copy="reason"></p>
          <p data-copy="review"></p>
          <p data-copy="decision"></p>
          ${details("cube")}${details("pet")}
          <div class="np-end"><p data-copy="apology"></p><p data-copy="promise"></p><p data-copy="closing"></p></div>
          ${back()}
        </div>
      </div>
      <footer class="np-foot">
        <label class="np-permanent">
          <input type="checkbox"><span>${icon("check", 13)}</span><span data-copy="never"></span>
        </label>
        <div class="np-actions">
          <button type="button" class="np-sub" data-copy="today"></button>
          <button type="button" class="np-main" data-copy="ok"></button>
        </div>
      </footer>
    </dialog>`;

  const dialog = $("dialog");
  const check = $("input");
  const today = $(".np-sub");
  const trigger = $(".np-trigger");
  const scrollLock = document.createElement("style");
  scrollLock.textContent = "html { overflow: hidden !important; scrollbar-gutter: stable; }";
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = document.getElementById("account-notice-style").href;
  let loaded = false;
  let skipped = false;
  let timer;
  let saved = "";
  try { saved = localStorage.getItem(key) || ""; } catch {}

  function update() {
    clearTimeout(timer);
    const until = Number(saved);
    const remaining = until - Date.now();
    const active = header.parentElement.classList.contains("rank-home");
    const visible = loaded && active && !skipped && saved !== "forever" && !(remaining > 0);
    if (remaining > 0) timer = setTimeout(update, Math.min(remaining + 10, 86400000));
    if (!visible && dialog.open) dialog.close();
    block.hidden = !visible;
    if (!visible) return;
    const locale = globalThis.NotMeterI18n.normalize(document.documentElement.lang) || "en";
    if (block.lang === locale) return;
    const copy = messages[locale] || messages.en;
    block.lang = locale;
    root.querySelectorAll("[data-copy]").forEach(node => { node.textContent = copy[node.dataset.copy]; });
    for (const name of ["strip", "short"]) {
      const phrase = name === "short" && copy.briefEmphasis || copy.emphasis;
      const text = copy[name];
      const start = text.indexOf(phrase);
      if (start < 0) continue;
      const mark = document.createElement("em");
      mark.textContent = phrase;
      $(`[data-copy="${name}"]`).replaceChildren(text.slice(0, start), mark, text.slice(start + phrase.length));
    }
    trigger.setAttribute("aria-label", copy.badge + " · " + copy.strip + " · " + copy.details);
    for (const [button, label] of [[$(".np-skip"), copy.dismiss], [$(".np-x"), copy.close]]) {
      button.setAttribute("aria-label", label);
      button.title = label;
    }
  }

  function dismiss(value) {
    saved = value;
    try { localStorage.setItem(key, saved); } catch {}
    update();
  }

  function read(full) {
    (full ? dialog : $(".np-scroll")).prepend($(".np-x"));
    $(".np-banner").hidden = full;
    $(".np-full").hidden = !full;
    const id = full ? "np-full-title" : "np-title";
    dialog.setAttribute("aria-labelledby", id);
    dialog.classList.toggle("np-reading", full);
    $(".np-scroll").scrollTop = 0;
    if (dialog.open) $("#" + id).focus({ preventScroll: true });
  }

  trigger.addEventListener("click", () => {
    check.checked = today.disabled = false;
    read(false);
    dialog.showModal();
    document.head.append(scrollLock);
    $(".np-scroll").scrollTop = 0;
    $("#np-title").focus({ preventScroll: true });
  });
  $(".np-skip").addEventListener("click", () => {
    skipped = true;
    update();
  });
  $(".np-more").addEventListener("click", () => read(true));
  root.querySelectorAll(".np-back").forEach(button => button.addEventListener("click", () => read(false)));
  check.addEventListener("change", () => { today.disabled = check.checked; });
  $(".np-main").addEventListener("click", () => {
    if (check.checked) dismiss("forever");
    else dialog.close();
  });
  today.addEventListener("click", () => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    dismiss(String(midnight.getTime()));
  });
  $(".np-x").addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", event => event.stopPropagation());
  dialog.addEventListener("close", () => { if (!dialog.open) scrollLock.remove(); });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });

  style.addEventListener("load", () => { loaded = true; update(); });
  root.prepend(style);
  header.after(block);
  const observer = new MutationObserver(update);
  observer.observe(header.parentElement, { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    saved = event.newValue || "";
    update();
  });
  window.addEventListener("pageshow", update);
})();
