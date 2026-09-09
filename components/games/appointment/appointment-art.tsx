export function FoodArt({ name }: { name: string }) {
  const noodles = ["우동", "스파게티", "짬뽕"].includes(name);
  const soup = ["떡볶이", "찌개", "짬뽕"].includes(name);
  return <svg viewBox="0 0 100 100" role="img" aria-label={name}>
    <circle cx="50" cy="51" r="46" fill="#292b2b" /><circle cx="50" cy="50" r="40" fill={soup ? "#b94721" : name === "피자" ? "#e9b75c" : "#383937"} />
    {noodles ? <>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${24 + i * 2} 28 C${78 - i} ${18 + i * 3},${13 + i * 2} ${65 - i},70 ${66 + i} C${82 - i} 86,18 79,${25 + i * 2} 44`} fill="none" stroke={name === "스파게티" ? "#e7a64c" : "#f4d994"} strokeWidth="2.6" />)}<ellipse cx="61" cy="34" rx="11" ry="14" fill="#faf1d2" /><circle cx="62" cy="34" r="6" fill="#e9ae25" /></> : null}
    {name === "비빔밥" ? <><circle cx="50" cy="50" r="33" fill="#f2e0b9" />{["#65904b", "#ca6038", "#9f7648", "#e1b24e"].map((fill, i) => <path key={fill} d="M22 28 Q42 16 49 32 L44 45 L27 44Z" fill={fill} transform={`rotate(${i * 90} 50 50)`} />)}<ellipse cx="50" cy="50" rx="17" ry="14" fill="#fff7dc" /><circle cx="50" cy="50" r="8" fill="#e7a51f" /></> : null}
    {name === "김밥" || name === "초밥" ? <>{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${29 + i % 2 * 37} ${25 + Math.floor(i / 2) * 24})`}><ellipse rx="15" ry="10" fill="#faf1d8" />{name === "김밥" ? <><ellipse rx="10" ry="7" fill="#30462d" /><path d="M-6 -4H1V2H-6Z" fill="#d98637" /><path d="M1 -3H6V4H1Z" fill="#ecc761" /></> : <path d="M-13 -5Q0 -13 13 -5L12 3Q0 -2 -12 3Z" fill="#ed9977" />}</g>)}</> : null}
    {name === "생선구이" ? <>{[0, 1].map((i) => <g key={i} transform={`translate(${35 + i * 28} 50) rotate(-25)`}><path d="M0 -31Q25 0 0 27Q-19 0 0 -31 M0 25L-10 36H12Z" fill="#d2b575" /><path d="M-8 -10L9 -7M-9 0L11 3M-7 11L8 14" stroke="#937445" strokeWidth="3" /><circle cy="-20" r="2" fill="#38352c" /></g>)}</> : null}
    {name === "돈가스" ? <><path d="M24 24Q66 12 76 38L66 76Q26 83 19 61Z" fill="#d59a47" /><path d="M27 31L69 45M24 43L66 57M25 56L61 68" stroke="#713c23" strokeWidth="5" /><path d="M70 66L86 64L80 81L65 84Z" fill="#78a653" /></> : null}
    {name === "만두" ? <>{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`rotate(${i * 72} 50 50)`}><path d="M28 28Q45 9 66 29Q50 52 28 28Z" fill="#e9d5aa" stroke="#c2a276" /><path d="M37 26L43 33M45 23L48 35M53 23L53 34M60 26L57 32" stroke="#b79a6d" /></g>)}</> : null}
    {name === "피자" ? <><circle cx="50" cy="50" r="34" fill="#f5d880" />{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`rotate(${i * 60} 50 50)`}><circle cx="50" cy="26" r="6" fill="#c34e2d" /><path d="M61 27L67 33L61 39Z" fill="#668d48" /><path d="M50 50V15" stroke="#c49148" /></g>)}</> : null}
    {soup ? <>{Array.from({ length: 7 }, (_, i) => <g key={i} transform={`rotate(${i * 51} 50 50)`}><rect x="39" y="20" width="9" height="20" rx="3" fill={name === "떡볶이" ? "#efc091" : "#e7c68a"} /><ellipse cx="59" cy="24" rx="3" ry="7" fill="#68883d" /></g>)}</> : null}
    {noodles ? <path d="M22 43L35 37L39 46L26 52Z M63 66L78 59L79 69L68 75Z" fill="#6b9448" /> : null}
  </svg>;
}

export function MapBuilding({ index }: { index: number }) {
  return <svg viewBox="0 0 100 72" aria-hidden="true">
    <rect width="100" height="72" rx="6" fill="#cfdedb" />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${index % 2 ? 12 : 86} ${16 + i * 20})`}><circle r="6" fill="#83ad72" /><circle cx="-3" cy="-3" r="4" fill="#a3c28a" /></g>)}
    <g transform={`translate(50 36) rotate(${index % 4 * 90}) translate(-50 -36)`}>
      <rect x="25" y="13" width="49" height="46" rx="2" fill={index % 3 === 0 ? "#e5b697" : index % 3 === 1 ? "#e5d4b4" : "#acbabe"} />
      <path d="M28 16H71V55H28Z" fill={index % 3 === 2 ? "#bfcacb" : "#d47a53"} />
      {index % 3 === 2 ? <><path d="M35 24H44V34H35ZM55 24H64V34H55ZM35 41H44V49H35ZM55 41H64V49H55Z" fill="#e7eddf" /></> : <><path d="M28 16L39 25H62L71 16 M28 55L39 45H62L71 55" fill="#ed9768" /><path d="M39 25H62V45H39Z" fill="#e1875d" /></>}
    </g>
  </svg>;
}

export function BusArt({ numbers }: { numbers: string[] }) {
  return <svg viewBox="0 0 640 230" role="img" aria-label={`탑승한 버스 ${numbers.join(", ")}`}>
    <path d="M20 180H620" stroke="#bdc6c4" strokeWidth="14" /><path d="M20 194H620" stroke="#5f6566" strokeWidth="18" /><path d="M20 194H620" stroke="#a2a8a7" strokeWidth="2" strokeDasharray="12 8" />
    <path d="M435 177V113H525V177" fill="#e5b155" /><path d="M428 113L438 90H523L532 113Z" fill="#e28e55" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${442 + i * 18} 92l-5 20h9l3-20`} fill="#ffedb9" />)}
    <path d="M446 126H477V155H446ZM492 126H512V177H492Z" fill="#629ab4" />
    {numbers.map((number, index) => <g key={number} transform={`translate(${index * 210 - 120} 0)`}>
    <path d="M360 178V119" stroke="#727b7b" strokeWidth="3" /><circle cx="360" cy="116" r="10" fill="white" stroke="#727b7b" strokeWidth="2" />
    <rect x="178" y="139" width="156" height="42" rx="5" fill="#91bb51" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={185 + i * 28} y="145" width="23" height="18" fill="#648fac" stroke="#669347" strokeWidth="2" />)}
    <circle cx="206" cy="181" r="10" fill="#39434a" /><circle cx="306" cy="181" r="10" fill="#39434a" /><circle cx="206" cy="181" r="5" fill="#d4d9d6" /><circle cx="306" cy="181" r="5" fill="#d4d9d6" />
    <rect x="160" y="36" width="192" height="79" rx="8" fill="#494c50" /><path d="M240 114L251 127L260 114" fill="#494c50" />
    <text x="256" y="88" textAnchor="middle" fill="white" fontSize="40" fontWeight="700">{number}</text>
    </g>)}
  </svg>;
}
