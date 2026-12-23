import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const youtubeId = /^UC[\w-]{22}$/;
const twitchId = /^\d+$/;
const videoId = /^[\w-]{11}$/;
const maxCarryAge = 12 * 60 * 1000;
class OwnerMismatch extends Error {}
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

function playerStatus(channel, html, expected) {
  const canonical = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/([^"]+)"/)?.[1];
  if (expected && canonical !== "watch?v=" + expected) throw Error("Unexpected YouTube video");
  if (canonical === "channel/" + channel.id || canonical === "@" + encodeURIComponent(channel.handle)) return {};
  const video = canonical?.match(/^watch\?v=([\w-]{11})$/)?.[1];
  if (!video) throw Error("Unrecognized YouTube channel response");
  const serialized = html.match(/(?:var )?ytInitialPlayerResponse\s*=\s*(\{.*?\});\s*<\/script>/s)?.[1];
  if (!serialized) throw Error("Missing YouTube player data");
  const player = JSON.parse(serialized);
  const details = player.videoDetails;
  const broadcast = player.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
  if (!details) throw Error("Missing YouTube video details");
  if (details.channelId !== channel.id || details.videoId !== video) throw new OwnerMismatch("Unverified video owner");
  if (broadcast?.endTimestamp || broadcast?.isLiveNow === false || details.isUpcoming) return { offline: video };
  if (details.isLive === true || broadcast?.isLiveNow === true) return { live: { video, title: clean(details.title) } };
  return details.isLive === false ? { offline: video } : { unknown: true };
}

export function youtubeStatus(channel, html) {
  return playerStatus(channel, html).live ?? null;
}

export function listedStream(channel, html) {
  const raw = html.match(/var ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s)?.[1];
  if (!raw) throw Error("Missing public channel data");
  const page = JSON.parse(raw);
  if (page.metadata?.channelMetadataRenderer?.externalId !== channel.id) throw Error("Unverified channel");
  const avatar = page.header?.pageHeaderRenderer?.content?.pageHeaderViewModel?.image?.decoratedAvatarViewModel;
  const linked = avatar?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint?.videoId;
  const header = ["라이브", "LIVE"].includes(avatar?.liveData?.liveBadgeText) && videoId.test(linked)
    ? { video: linked, title: "" } : null;
  const tabs = page.contents?.twoColumnBrowseResultsRenderer?.tabs;
  const tab = tabs?.find(item => item.tabRenderer?.selected)?.tabRenderer;
  if (!tab?.endpoint?.commandMetadata?.webCommandMetadata?.url?.endsWith("/streams")) {
    if (header) return header;
    throw Error("Missing broadcast tab");
  }
  const items = tab.content?.richGridRenderer?.contents;
  if (!Array.isArray(items)) {
    if (header) return header;
    throw Error("Unknown broadcast list");
  }
  for (const item of items) {
    const row = item.richItemRenderer?.content?.lockupViewModel;
    const video = row?.contentId;
    if (!videoId.test(video)) continue;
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
  return header;
}

async function youtubePage(path, channel) {
  const response = await fetch("https://www.youtube.com/" + path, {
    headers: { "Accept-Language": "ko-KR,ko;q=0.9" }, signal: AbortSignal.timeout(6000),
  });
  if (!response.ok || !response.body) throw Error("YouTube HTTP " + response.status);
  if (path.endsWith("/streams")) return response.text();
  const decoder = new TextDecoder();
  let html = "";
  for await (const part of response.body) {
    html += decoder.decode(part, { stream: true });
    if (html.length > 4000000) throw Error("Unexpected response size");
    if (html.includes('<link rel="canonical" href="https://www.youtube.com/channel/' + channel.id + '"')) break;
    const player = html.indexOf("ytInitialPlayerResponse = ");
    if (player >= 0 && html.indexOf("</script>", player) >= 0 && html.includes('<link rel="canonical"')) break;
  }
  return html;
}

async function youtube(channel, previous) {
  const errors = [], offline = new Set();
  const probe = async (path, expected) => {
    try {
      const html = await youtubePage(path, channel);
      if (path.endsWith("/streams")) return listedStream(channel, html);
      const status = playerStatus(channel, html, expected);
      if (status.unknown) throw Error("Missing YouTube live state");
      if (status.offline) offline.add(status.offline);
      return status.live ?? null;
    } catch (error) {
      if (expected && error instanceof OwnerMismatch) throw error;
      errors.push(path.split("/").pop() + " " + error.message);
    }
  };
  const base = "channel/" + channel.id;
  const [player, listed] = await Promise.all([probe(base + "/live"), probe(base + "/streams")]);
  if (player) {
    return listed?.video === player.video ? { ...listed, title: listed.title || player.title } : player;
  }
  if (listed && !offline.has(listed.video)) return listed;
  if (previous && !offline.has(previous.video)) {
    const watch = await probe("watch?v=" + previous.video, previous.video);
    if (watch) return watch;
  }
  if (!errors.length) return null;
  const alternate = await probe("@" + encodeURIComponent(channel.handle) + "/live");
  if (alternate && !offline.has(alternate.video)) return alternate;
  if (previous ? offline.has(previous.video) : alternate !== undefined) return null;
  throw Error(errors.join(", "));
}

async function decapi(method, channel) {
  const url = "https://decapi.me/twitch/" + method + "/" + channel.handle + (method === "uptime" ? "?offline_msg=offline" : "");
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("text/plain")) throw Error("Twitch status HTTP " + response.status);
  return clean(await response.text());
}

export async function twitch(channel, get = decapi) {
  const uptime = await get("uptime", channel);
  if (uptime === "offline") return null;
  if (!/^\d+ (?:days?|hours?|minutes?|seconds?)(?:, \d+ (?:days?|hours?|minutes?|seconds?))*$/i.test(uptime)) throw Error("Unknown Twitch state");
  const [id, title, viewers] = await Promise.all([get("id", channel), get("title", channel).catch(() => ""), get("viewercount", channel).catch(() => "")]);
  if (!twitchId.test(id)) throw Error("Invalid Twitch ID response");
  if (channel.id !== id) throw new OwnerMismatch("Unverified Twitch owner");
  return { title: /^(?:error|failed|user not found|rate limit)/i.test(title) ? "" : title,
    ...(/^\d{1,8}$/.test(viewers) ? { viewers: Number(viewers) } : {}) };
}

async function lookupChannel(channel, previous) {
  if (channel.platform === "youtube") return youtube(channel, previous);
  try {
    return await twitch(channel);
  } catch (error) {
    if (error instanceof OwnerMismatch) throw error;
    return twitch(channel);
  }
}

function recentStream(channel, snapshot) {
  if (!Array.isArray(snapshot?.streams)) return;
  const row = snapshot.streams.find(item => item?.platform === channel.platform && item.id === channel.id && item.handle === channel.handle);
  if (!row || (channel.platform === "youtube" && !videoId.test(row.video))) return;
  const verifiedAt = row.verifiedAt ?? snapshot.updatedAt;
  const age = Date.now() - Date.parse(verifiedAt);
  if (!(age >= 0 && age < maxCarryAge)) return;
  return { title: clean(row.title), verifiedAt, ...(channel.platform === "youtube" ? { video: row.video } : {}) };
}

export async function collect(registry, lookup = lookupChannel, previous) {
  const rows = channels(registry);
  const indexed = new Map(rows.map(row => [row.platform + ":" + row.id, row]));
  const pending = [...indexed.entries()], results = new Map();
  let failures = 0, retained = 0;
  async function worker() {
    while (pending.length) {
      const [key, channel] = pending.shift();
      const last = recentStream(channel, previous);
      try {
        results.set(key, await lookup(channel, last));
      } catch (error) {
        failures++;
        const keep = last && !(error instanceof OwnerMismatch);
        if (keep) {
          results.set(key, last);
          retained++;
        }
        console.warn(key, keep ? "retained" : "unavailable", error.message.slice(0, 200));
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
  console.log("Registered", rows.length, "verified", indexed.size - failures, "unavailable", failures, "retained", retained, "live", streams.length);
  return { updatedAt: new Date().toISOString(), streams };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const registry = JSON.parse(await readFile(new URL("./channels.json", import.meta.url), "utf8"));
  const previous = process.argv[3] ? JSON.parse(await readFile(process.argv[3], "utf8")) : undefined;
  await writeFile(process.argv[2] || "streams.json", JSON.stringify(await collect(registry, lookupChannel, previous)) + "\n");
}
