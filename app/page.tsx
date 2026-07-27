import rawData from "./data/programs.json";
import { ProgramFinder } from "./program-finder";
import type { ProgramData } from "./types";

export default function Home() {
  return <ProgramFinder data={rawData as unknown as ProgramData} />;
}
