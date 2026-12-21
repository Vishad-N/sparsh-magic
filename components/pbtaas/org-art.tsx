/* Artwork for the hero org chart. Icons are 40x40: "s" is the line work, "f" a tinted fill,
   "t" a solid accent. Classes such as "spin" or "rise" are the parts that move. */

export const ICONS = {
  /* bars that grow, and the line that beats them */
  sales: (
    <>
      <rect className="f rise" x="8" y="24" width="6" height="9" rx="1.5" />
      <rect className="f rise r2" x="17" y="19" width="6" height="14" rx="1.5" />
      <rect className="t rise r3" x="26" y="14" width="6" height="19" rx="1.5" />
      <path className="s draw" d="M8 18l8-6 5 3 10-8M26 7h5v5" />
      <path className="s" d="M6 33.500h28" />
    </>
  ),
  /* megaphone with sound waves */
  marketing: (
    <>
      <path className="f" d="M9 16h6l13-8v22l-13-8H9a2 2 0 01-2-2v-2a2 2 0 012-2z" />
      <path className="s" d="M9 16h6l13-8v22l-13-8H9a2 2 0 01-2-2v-2a2 2 0 012-2zM15 16v6M12 22l2.500 10h4L17 23" />
      <path className="s wave" d="M31.500 15q3 4 0 8" />
      <path className="s wave r2" d="M34 12q5 7 0 14" />
    </>
  ),
  /* two meshing gears */
  ops: (
    <>
      <g className="spin">
        <path
          className="f s"
          d="M14.300 7h3.400l.6 3 2 .8 2.600-1.700 2.400 2.400-1.700 2.600.8 2 3 .6v3.400l-3 .6-.8 2 1.700 2.600-2.400 2.400-2.600-1.700-2 .8-.6 3h-3.400l-.6-3-2-.8-2.600 1.700-2.400-2.400 1.700-2.600-.8-2-3-.6v-3.400l3-.6.8-2-1.700-2.600 2.400-2.400 2.600 1.700 2-.8z"
        />
        <circle className="t" cx="16" cy="18.400" r="3.500" />
      </g>
      <g className="spin back">
        <circle className="s dashed" cx="29" cy="29" r="6.500" />
        <circle className="t" cx="29" cy="29" r="2.200" />
      </g>
    </>
  ),
  /* rosette with ribbons and a tick */
  success: (
    <>
      <path className="f s" d="M14 23l-4 11 5-1.500 3 4 3-9M26 23l4 11-5-1.500-3 4-3-9" />
      <circle className="f s" cx="20" cy="16" r="11" />
      <circle className="t" cx="20" cy="16" r="7.500" />
      <path className="w draw" d="M16.500 16l2.500 2.500 4.500-5" />
    </>
  ),
  /* a team of three */
  people: (
    <>
      <circle className="f s bob r2" cx="10" cy="17" r="3.800" />
      <path className="f s" d="M4 32c0-9 11-9 12-2" />
      <circle className="f s bob r3" cx="30" cy="17" r="3.800" />
      <path className="f s" d="M36 32c0-9-11-9-12-2" />
      <circle className="t bob" cx="20" cy="13" r="5.500" />
      <path className="t" d="M11.500 33c0-14 17-14 17 0z" />
    </>
  ),
  /* laptop with a running console */
  it: (
    <>
      <rect className="f s" x="8" y="9" width="24" height="18" rx="2.500" />
      <path className="s type" d="M13 15h7" />
      <path className="s type r2" d="M13 19h12" />
      <path className="s type r3" d="M13 23h5" />
      <path className="t" d="M4 29h32l-2 3.500H6z" />
    </>
  ),
  /* cart being loaded */
  cart: (
    <>
      <path className="f" d="M11 13h23l-3.500 12h-16z" />
      <rect className="t drop" x="18" y="7" width="9" height="9" rx="2" />
      <path className="s" d="M5 8h4l5.500 18.500h16L34 13H11" />
      <circle className="s" cx="17" cy="32" r="2.500" />
      <circle className="s" cx="28" cy="32" r="2.500" />
    </>
  ),
  /* scales that settle */
  legal: (
    <>
      <path className="s" d="M20 8v24M13 33h14" />
      <g className="tilt">
        <path className="s" d="M8 13h24M11 13l-5 10M11 13l5 10M29 13l-5 10M29 13l5 10" />
        <path className="f s" d="M6 23h10c-1 5-9 5-10 0zM24 23h10c-1 5-9 5-10 0z" />
      </g>
      <circle className="t" cx="20" cy="9" r="3" />
    </>
  ),
};

export type IconName = keyof typeof ICONS;

/* original illustration: an owner weighing up the numbers on a phone (96x96) */
export const FACE = (
  <g className="face">
    <clipPath id="org-face-clip">
      <rect width="96" height="96" rx="20" />
    </clipPath>
    <g clipPath="url(#org-face-clip)">
      <rect className="face-bg" width="96" height="96" />
      <circle className="face-sun" cx="72" cy="22" r="26" />
      {/* jacket, shirt, lapels */}
      <path className="face-coat" d="M12 98c1-24 11-32 27-36h18c16 4 26 12 27 36z" />
      <path className="face-shirt" d="M39 61l9 24 9-24z" />
      <path className="face-lapel" d="M39 61l-6 7 6 4-3 4 12 16 1-7zM57 61l6 7-6 4 3 4-12 16-1-7z" />
      {/* neck, ears, head */}
      <path className="face-neck" d="M41 49h14v13c-3 7-11 7-14 0z" />
      <ellipse className="face-skin" cx="31.500" cy="38" rx="3.500" ry="5" />
      <ellipse className="face-skin" cx="64.500" cy="38" rx="3.500" ry="5" />
      <path className="face-skin" d="M32 33c0-22 32-22 32 0 0 17-8 26-16 26s-16-9-16-26z" />
      <path className="face-beard" d="M33 39c1 14 8 20 15 20s14-6 15-20c-2 9-6 11-9 10-2-2-10-2-12 0-3 1-7-1-9-10z" />
      {/* hair */}
      <path className="face-hair" d="M31 37c-5-18 3-28 17-29 5-5 19-3 18 7 5 4 3 14-1 22 0-9-1-13-5-16-8 4-18 5-24 1-3 3-4 8-5 15z" />
      <path className="face-shine" d="M40 14q10-7 21-2M38 19q8-3 17-3" />
      {/* features */}
      <path className="face-line" d="M37 32.500q4-2.500 8-.5M51 32q4-2 8 .5M48 37l-1.500 7h3.500M43.500 50q4.500 2.500 9 0" />
      <ellipse className="face-white" cx="41" cy="37.500" rx="3" ry="2" />
      <ellipse className="face-white" cx="55" cy="37.500" rx="3" ry="2" />
      <g className="face-eyes">
        <circle className="face-pupil" cx="40.500" cy="37.800" r="1.600" />
        <circle className="face-pupil" cx="54.500" cy="37.800" r="1.600" />
      </g>
      {/* hand to chin, with a watch */}
      <path className="face-coat" d="M84 96c-1-13-8-20-17-24l-8 11 8 13z" />
      <path className="face-watch" d="M59 70l10 6-4 6-10-7z" />
      <path className="face-skin" d="M49 60c3-3 7-2 7 1 4 0 6 3 5 5 2 1 3 4 1 6l-4 6-9-7c-2-4-2-8 0-11z" />
      {/* the other hand, holding the phone */}
      <g className="face-phone">
        <path className="face-coat" d="M6 96l8-19 17 3 3 16z" />
        <g transform="rotate(-11 22 66)">
          <rect className="face-device" x="12" y="48" width="20" height="36" rx="4.500" />
          <rect className="face-screen" x="14.500" y="51.500" width="15" height="28" rx="2.500" />
          <path className="face-chart" d="M17 72l4-6 3 3 4-9" />
          <path className="face-bars" d="M17 56h10M17 60h6" />
        </g>
        <path className="face-skin" d="M13 72c5-3 12-2 17 1 3 2 1 6-3 5-1 3-1 6-3 7-5 4-12 1-13-4z" />
      </g>
    </g>
  </g>
);
