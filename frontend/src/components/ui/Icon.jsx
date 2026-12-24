// A shared viewBox and stroke keep small symbols aligned across both scripts.
const paths = {
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20Z",
  menu: "M3 5h18M3 12h18M3 19h18",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2",
  down: "m6 9 6 6 6-6",
  prev: "m15 5-7 7 7 7",
  next: "m9 5 7 7-7 7",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  plus: "M4 12h16M12 4v16",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  map: "m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM17 7l-3 7-7 3 3-7Z",
  bed: "M2 5v15m20-6v6M2 17h20v-5a3 3 0 0 0-3-3h-8v5H2m7-4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  heart:
    "M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 13-10 13Z",
  star: "m12 2 3.1 6.4 7 1-5.1 5 1.2 7L12 18l-6.2 3.4 1.2-7-5.1-5 7-1Z",
  phone:
    "M5 3h3l2 5-3 2a15 15 0 0 0 7 7l2-3 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 2 10 8L22 6",
  dining: "M4 2v6a3 3 0 0 0 6 0V2M7 2v20M20 22V2c-4 1-5 6-5 11h5",
  smile: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 10V9m8 1V9m-8 5q4 5 8 0",
  suitcase:
    "M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm4 0V2h6v4M8 10v6m8-6v6M7 20v2m10-2v2",
};
export default function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={"icon-svg icon-" + name}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={name === "star" ? "currentColor" : "none"}
    >
      <path d={paths[name]} />
    </svg>
  );
}
