import type { ChordPlacement } from "@/context/songs-context";

export function parseSongNotation(
  chords: readonly ChordPlacement[] | undefined,
): number[] {
  return [...(chords ?? [])]
    .sort((first, second) => first.position - second.position)
    .flatMap(({ name }) =>
      Array.from(name.matchAll(/\d/g), ([digit]) => Number(digit)),
    );
}
