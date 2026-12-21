import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const youtubeId = /^UC[\w-]{22}$/;
const twitchId = /^\d+$/;
const clean = text => String(text || "").replace(/[\p{Cc}\p{Cf}]+/gu, " ").trim().slice(0, 220);

export function channels(registry) {
  const entries = [];
  for (const [region, group] of Object.entries(registry)) {
    if (!["KR/TW", "Global"].includes(region)) throw Error("Invalid service");
    const ids = new Set(), handles = new Set();
    for (const { platform, id, name, handle, avatar } of group) {
      const yt = platform === "youtube";
      if (!(yt ? youtubeId.test(id) : platform === "twitch" && twitchId.test(id)) ||
          !(yt ? /^[\p{L}\p{N}._-]+$/u : /^\w{1,25}$/).test(handle) || !clean(name)) throw Error("Invalid channel");
      const key = platform + ":" + id, normalized = platform + ":" + handle.normalize("NFC").toLowerCase();
      if (ids.has(key) || handles.has(normalized)) throw Error("Duplicate channel in " + region);
      ids.add(key);
      handles.add(normalized);
      entries.push({ region, platform, id, handle, name: clean(name), avatar });
    }
  }
  return entries;
}

export function youtubeStatus(channel, html) {
  const canonical = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/([^"]+)"/)?.[1];
  if (canonical === "channel/" + channel.id || canonical === "@" + encodeURIComponent(channel.handle)) return null;
  const video = canonical?.match(/^watch\?v=([\w-]{11})$/)?.[1];
  if (!video) throw Error("Unrecognized YouTube channel response");
  const serialized = html.match(/(?:var )?ytInitialPlayerResponse\s*=\s*(\{.*?\});\s*<\/script>/s)?.[1];
  if (!serialized) throw Error("Missing YouTube player data");
  const player = JSON.parse(serialized);
  const details = player.videoDetails;
  const broadcast = player.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
  if (!details || details.channelId !== channel.id || details.videoId !== video) throw Error("Unverified video owner");
  if (broadcast?.endTimestamp || broadcast?.isLiveNow === false || details.isUpcoming ||
      !(details.isLive === true || broadcast?.isLiveNow === true)) return null;
  return { video, title: clean(details.title) };
}

export function listedStream(channel, html) {
  const raw = html.match(/var ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s)?.[1];
  if (!raw) throw Error("Missing public channel data");
  const page = JSON.parse(raw);
  if (page.metadata?.channelMetadataRenderer?.externalId !== channel.id) throw Error("Unverified channel");
  const tabs = page.contents?.twoColumnBrowseResultsRenderer?.tabs;
  const tab = tabs?.find(item => item.tabRenderer?.selected)?.tabRenderer;
  if (!tab?.endpoint?.commandMetadata?.webCommandMetadata?.url?.endsWith("/streams")) throw Error("Missing broadcast tab");
  const items = tab.content?.richGridRenderer?.contents;
  if (!Array.isArray(items)) throw Error("Unknown broadcast list");
  for (const item of items) {
    const row = item.richItemRenderer?.content?.lockupViewModel;
    const video = row?.contentId;
    if (!/^[\w-]{11}$/.test(video)) continue;
    const overlays = row.contentImage?.thumbnailViewModel?.overlays || [];
    const live = overlays.some(overlay => overlay.thumbnailBottomOverlayViewModel?.badges?.some(entry => {
      const badge = entry.thumbnailBadgeViewModel;
      return badge?.badgeStyle === "THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE" && badge.animationActivationTargetId === video;
    }));
    if (!live) continue;
    const meta = row.metadata?.lockupMetadataViewModel;
    const label = meta?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content;
    const number = /^([\d,]+)(?:명 시청 중| watching)$/.exec(label)?.[1];
    return { video, title: clean(meta?.title?.content), ...(number ? { viewers: Number(number.replaceAll(",", "")) } : {}) };
  }
  return null;
}



async function youtube(channel) {
  const response = await fetch("https://www.youtube.com/channel/" + channel.id + "/live", {
    headers: { "Accept-Language": "ko-KR,ko;q=0.9" }, signal: AbortSignal.timeout(12000),
  });
  if (!response.ok || !response.body) throw Error("YouTube HTTP " + response.status);
  const decoder = new TextDecoder();
  let html = "";
  for await (const part of response.body) {
    html += decoder.decode(part, { stream: true });
    if (html.length > 4000000) throw Error("Unexpected response size");
    if (html.includes('<link rel="canonical" href="https://www.youtube.com/channel/' + channel.id + '"')) return null;
    const player = html.indexOf("ytInitialPlayerResponse = ");
    if (player >= 0 && html.indexOf("</script>", player) >= 0 && html.includes('<link rel="canonical"')) break;
  }
  let primary;
  try {
    primary = youtubeStatus(channel, html);
    if (!primary) return null;
  } catch {
    primary = null;
  }
  try {
    const listed = await fetch("https://www.youtube.com/channel/" + channel.id + "/streams", {
      headers: { "Accept-Language": "ko-KR,ko;q=0.9" }, signal: AbortSignal.timeout(12000),
    });
    if (!listed.ok) throw Error("YouTube list HTTP " + listed.status);
    return listedStream(channel, await listed.text());
  } catch (error) {
    if (primary) return primary;
    throw error;
  }
}

async function decapi(method, channel) {
  const url = "https://decapi.me/twitch/" + method + "/" + channel.handle + (method === "uptime" ? "?offline_msg=offline" : "");
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("text/plain")) throw Error("Twitch status HTTP " + response.status);
  return clean(await response.text());
}

export async function twitch(channel, get = decapi) {
  const uptime = await get("uptime", channel);
  if (uptime === "offline") return null;
  if (!/^\d+ (?:days?|hours?|minutes?|seconds?)(?:, \d+ (?:days?|hours?|minutes?|seconds?))*$/i.test(uptime)) throw Error("Unknown Twitch state");
  const [id, title, viewers] = await Promise.all([get("id", channel), get("title", channel).catch(() => ""), get("viewercount", channel).catch(() => "")]);
  if (channel.id !== id) throw Error("Unverified Twitch owner");
  return { title: /^(?:error|failed|user not found|rate limit)/i.test(title) ? "" : title,
    ...(/^\d{1,8}$/.test(viewers) ? { viewers: Number(viewers) } : {}) };
}

export async function collect(registry, lookup = row => row.platform === "youtube" ? youtube(row) : twitch(row)) {
  const rows = channels(registry);
  const indexed = new Map(rows.map(row => [row.platform + ":" + row.id, row]));
  const pending = [...indexed.entries()], results = new Map();
  let failures = 0;
  async function worker() {
    while (pending.length) {
      const [key, channel] = pending.shift();
      try {
        results.set(key, await lookup(channel));
      } catch (error) {
        failures++;
        console.warn(key, error.name, error.message.slice(0, 95));
      }
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker));
  if (indexed.size && failures === indexed.size) throw Error("No source responded");
  const streams = [];
  for (const row of rows) {
    const status = results.get(row.platform + ":" + row.id);
    if (status) streams.push({ ...row, ...status });
  }
  console.log("Registered", rows.length, "verified", results.size, "unavailable", failures, "live", streams.length);
  return { updatedAt: new Date().toISOString(), streams };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const registry = JSON.parse(await readFile(new URL("./channels.json", import.meta.url), "utf8"));
  await writeFile(process.argv[2] || "streams.json", JSON.stringify(await collect(registry)) + "\n");
}
