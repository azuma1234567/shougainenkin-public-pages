// 原稿のうち、公開の場所(GitHub)に置かないものは、作業の写し(worktree)には入らない。その置き場をさがす(2026-12-28)。
// 1 この写しの docs、2 おおもとの写しの docs、3 となりの shougainenkin の docs、の順。どこにも無ければ止まる(黙って合格にしない)。
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

export function genkou(folder) {
  const oomoto = dirname(resolve(execFileSync("git", ["rev-parse", "--git-common-dir"], { encoding: "utf8" }).trim()));
  const places = ["docs", resolve(oomoto, "docs"), resolve(oomoto, "../shougainenkin/docs")].map((place) => resolve(place, folder));
  const found = places.find((place) => existsSync(place));
  if (!found) throw new Error(`原稿が見つからない: ${places.join(" / ")}`);
  return found;
}
