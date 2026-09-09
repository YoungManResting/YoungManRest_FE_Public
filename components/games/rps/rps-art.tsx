import type { Hand } from "@/lib/games/rps/rps-types";

export function RpsHand({ hand }: { hand: Hand }) {
  return <svg viewBox="0 0 100 120" aria-hidden="true" fill="white" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    {hand === "SCISSORS" ? <><path d="M35 63L23 24Q21 11 31 11Q38 10 41 23L48 50L50 18Q50 6 59 8Q67 9 65 22L62 58Q78 50 83 63L79 84Q75 103 54 107Q27 105 25 84L26 70Q27 62 35 63Z" /><path d="M35 63Q50 58 59 69Q62 80 48 82L39 79M62 58L60 72Q66 80 72 70L74 60M34 99V112Q53 121 70 109V99" /></> : hand === "ROCK" ? <><path d="M24 53V40Q27 30 38 35Q44 23 54 32Q66 24 72 37Q85 34 87 48V77Q87 96 72 105V112H35V103Q20 94 17 79L13 63Q13 51 24 53Z" /><path d="M24 53L30 71Q42 81 56 70Q66 62 56 56L35 52M38 35V49M54 32V49M72 37V54M35 103Q55 110 72 105" /></> : <><path d="M27 64L17 48Q10 39 17 34Q24 29 31 42L36 51L30 22Q28 10 37 10Q46 10 46 22L48 43V14Q48 4 57 6Q64 7 63 17L63 45L68 22Q70 12 78 15Q85 18 81 28L76 55L83 43Q88 35 95 40Q100 45 94 53L80 86Q77 99 68 104V112H38V104Q24 94 24 79Z" /><path d="M38 104Q52 109 68 104M36 65Q55 57 65 70" /></>}
  </svg>;
}

export function RpsPlayer({ opponent }: { opponent: boolean }) {
  return <svg viewBox="0 0 160 160" aria-hidden="true">
    <path d="M42 160Q39 110 80 106Q121 110 118 160" fill={opponent ? "#95695c" : "#8e9187"} />
    <path d="M61 160L64 119H96L100 160" fill="#eee6d4" />
    <circle cx="43" cy="53" r="16" fill={opponent ? "#96695d" : "#777c72"} /><circle cx="118" cy="53" r="16" fill={opponent ? "#96695d" : "#777c72"} />
    <ellipse cx="80" cy="75" rx="48" ry="45" fill={opponent ? "#a87966" : "#a5a69a"} />
    <ellipse cx="80" cy="96" rx="36" ry="23" fill="#eee6d4" />
    {!opponent ? <path d="M37 78Q52 56 68 76L57 99L37 94ZM92 76Q107 56 124 79L122 94L102 99Z" fill="#65685f" /> : null}
    <circle cx="60" cy="79" r="4" fill="#30352f" /><circle cx="100" cy="79" r="4" fill="#30352f" />
    <ellipse cx="80" cy="91" rx="7" ry="5" fill="#30352f" /><path d="M80 94V99Q69 108 65 98M80 99Q90 108 96 98" fill="none" stroke="#30352f" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}
