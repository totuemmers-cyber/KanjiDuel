/* Builds the sound bank (music/bank/*.js) from two free libraries of recorded instruments, both CC0:
     https://github.com/sgossner/VCSL          Versilian Community Sample Library
     https://github.com/sgossner/VSCO-2-CE     VSCO 2 Community Edition

     npm i @breezystack/lamejs      (in any folder)
     node tools/build-samples.js <folder for downloads> <that folder>/node_modules/@breezystack/lamejs [instrument …]

   Each recording is cut to its attack, shortened, faded out, tuned (its true pitch is measured and
   stored) and packed as MP3. The bank files are scripts, so the game also runs from a plain folder.
   The game needs none of this: music/bank is checked in. */
"use strict";
const fs = require("fs"), path = require("path"), url = require("url");
const [cache, lame, ...only] = process.argv.slice(2);
if (!cache || !lame) { console.error("usage: see the top of this file"); process.exit(1); }
fs.mkdirSync(cache, { recursive: true });
const V = "VCSL", O = "VSCO-2-CE";
const zither = "Chordophones/Zithers/Dan Tranh/", struck = "Membranophones/Struck Membranophones/", idio = "Idiophones/Struck Idiophones/", ethnic = "VSCO 1 Percussion/drums/other/ethnic/giant/";
const list = (s) => s.split(" ");

/* name: { lib, dir, files, pitch: true = tuned instrument (the note is in the file name), len: seconds, rate: kbit/s,
           vel: loudness layer 0-1 by file name, sus: may be prolonged, notes: (file) => pitch, measured by hand:
           bells and tongues have no harmonic overtones, and pitch() mishears them } */
const measured = (table) => (f) => { const k = Object.keys(table).find((n) => f.includes(n)); if (!k) throw new Error("no pitch for " + f); return table[k]; };
// the five kettledrums, measured: fifth and octave above the main tone agree within a quarter of a semitone
const TIMPANI = (f) => [42.1, 46.65, 49.35, 52.1, 54.35][Number(/Timpani(\d)/.exec(f)[1]) - 1];
const BANK = {
  koto: { lib: V, dir: zither + "Normal/", files: [..."B1 C#2 D#2 F#2 G#2 B2 C#3 D#3 F#3 G#3 B3 C#4 D#4 F#4 G#4 B4".split(" ").map((n) => n + "_mf_1"), ...list("B1 D#2 G#2 C#3 F#3 B3 D#4 G#4").map((n) => n + "_ff_1")].map((f) => (f === "B2_mf_1" ? "b2_mf_1" : f)),
    pitch: true, len: 3, rate: 80, vel: (f) => (/_ff/.test(f) ? 1 : 0.6) },
  kototrem: { lib: V, dir: zither + "Tremolo/", files: list("D#2 G#2 C#3 F#3 B3 D#4 G#4").map((n) => n + "_Trem_1"), pitch: true, len: 3.4, rate: 64, vel: () => 0.8, sus: true },
  kotogliss: { lib: V, dir: zither + "Gliss/", files: list("Gliss_Dwn_Med_ff_1 Gliss_Dwn_Slw_mf_2 Gliss_Up_Med_ff_1 Gliss_Up_Slw_mf_1"), len: 3.6, rate: 64, keys: list("down downslow up upslow") },
  shamisen: { lib: V, dir: "Chordophones/Composite Chordophones/Strumstick/Finger/", files: list("Str1_Main_D2_vl3_rr1 Str1_Main_G2_vl3_rr1 Str2_Main_B2_vl3_rr1 Str2_Main_D3_vl3_rr1 Str3_Main_F#3_vl3_rr1 Str3_Main_A3_vl3_rr1 Str3_Main_C#4_vl3_rr1 Str3_Main_E4_vl3_rr1 Str3_Main_G4_vl3_rr1").map((f) => "Strumstick_Finger_" + f), pitch: true, len: 1.6, rate: 64, vel: () => 0.9 },
  flute: { lib: O, dir: "Woodwinds/Flute/expvib/", files: list("C3_v1_1 E3_v1_1 A3_v1_1 C4_v1_1 E4_v1_1 A4_v1_1 C5_v1_1 E5_v1_1").map((f) => "LDFlute_expvib_" + f), pitch: true, len: 4.6, rate: 64, vel: () => 0.8, sus: true },
  shinobue: { lib: O, dir: "Woodwinds/Piccolo/Sus/", files: list("G4 C5 G5 C6 G6").map((n) => "piccolo_" + n + "_sustain1"), pitch: true, len: 3.6, rate: 64, vel: () => 0.8, sus: true },
  ocarina: { lib: V, dir: "Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib/", files: list("A3 C4 D#4 F#4 A4 C5").map((n) => "StdOcarina_SusVib_" + n), pitch: true, len: 4, rate: 64, vel: () => 0.8, sus: true },
  harp: { lib: O, dir: "Strings/Harp/", files: list("G1 D2 A2 E3 B3 F4 C5 G5 D6 A6").map((n) => "KSHarp_" + n + (n === "G1" ? "_mp" : "_mf")), pitch: true, len: 3.2, rate: 64, vel: () => 0.8 },
  pizz: { lib: O, dir: "Strings/", files: [...list("C1 G1 D2 A2 E3").flatMap((n) => [1, 2].map((k) => `Cello Section/pizzT/pizzT_${n}_v2_RR${k}`)), ...list("B2 F#3 A3 C4 E4 G4 B4").flatMap((n) => [1, 2].map((k) => `Violin Section/Pizz/VlnEns_Pizz_${n}_v2_rr${k}`))], pitch: true, len: 1, rate: 64, vel: () => 0.8 },
  violin: { lib: O, dir: "Strings/Solo Violin/Arco Vib/", files: list("G3 C4 E4 A4 C5 E5 G5 C6").map((n) => "LLVln_ArcoVib_" + n + "_f"), pitch: true, len: 4, rate: 64, vel: () => 0.9, sus: true },
  strings: { lib: O, dir: "Strings/Violin Section/susVib/", files: list("G2 B2 D3 F#3 A3 C4 E4 G4 B4").map((n) => "VlnEns_susVib_" + n + "_v2"), pitch: true, len: 4.2, rate: 64, vel: () => 0.8, sus: true },
  stringtrem: { lib: O, dir: "Strings/Violin Section/Trem/", files: list("G2 B2 D3 A3 C4 E4 G4").map((n) => "VlnEns_Trem_" + n + "_v2"), pitch: true, len: 3.2, rate: 64, vel: () => 0.8, sus: true },
  stringspic: { lib: O, dir: "Strings/Violin Section/Spic/", files: list("A2 D3 F#3 A3 C4 E4 B4").flatMap((n) => ["VlnEns_Spic_" + n + "_v2_rr1", "VlnEns_Spic_" + n + "_v2_rr2"]), pitch: true, len: 0.8, rate: 64, vel: () => 0.9 },
  cello: { lib: O, dir: "Strings/Cello Section/susvib/", files: list("C1 E1 G1 B1 D2 F2 A2 C3 E3 G3").map((n) => "susvib_" + n + "_v3_1"), pitch: true, len: 4.4, rate: 64, vel: () => 0.8, sus: true },
  cellospic: { lib: O, dir: "Strings/Cello Section/spic/", files: list("C1 E1 G1 B1 D2 F2 A2 C3").flatMap((n) => ["spic_" + n + "_v2_RR1", "spic_" + n + "_v2_RR2"]), pitch: true, len: 0.9, rate: 64, vel: () => 0.9 },
  bass: { lib: O, dir: "Strings/Solo Contrabass/SusVib/", files: list("G0 A#0 D1 F#1 A1").map((n) => "BKCtbss_SusVib_" + n + "_v3_rr1"), pitch: true, len: 4, rate: 64, vel: () => 0.8, sus: true },
  horn: { lib: O, dir: "Brass/F Horn/sus/", files: list("G1_v3 D2_v3 F2_v3 A2_v3 C3_v3 D4_v1").map((f) => "MOHorn_sus_" + f + "_1"), pitch: true, len: 3.8, rate: 64, vel: () => 0.9, sus: true },
  trombone: { lib: O, dir: "Brass/Tenor Trombone/sus/", files: list("F1_v3 A#1_v3 D2_v3 F2_v3 C3_v3 F3_v3").map((f) => "tenortbn_sus_" + f + "_1"), pitch: true, len: 3, rate: 64, vel: () => 1, sus: true },
  brass: { lib: O, dir: "Brass/Tenor Trombone/stac/", files: list("A#0 F1 A#1 F2 A#2 D3 F3").map((n) => "tenortbn_stac_" + n + "_v4_rr1"), pitch: true, len: 0.8, rate: 64, vel: () => 1 },
  // the great drum: concert bass drum for the depth, a large ethnic drum for the skin
  odaiko: { lib: V, dir: struck + "Bass Drum 2/", files: list("bassdrum_hit_ff bassdrum_hit_f bassdrum_hit_mf1 bassdrum_hit_mp1"), len: 2.6, rate: 64, vel: (f) => ({ ff: 1, f: 0.8 })[f.split("_").pop()] || (/mf/.test(f) ? 0.55 : 0.3) },
  taiko: { lib: O, dir: ethnic + "mallet/", files: list("EthnicLargeMallet_hit_ff_1 EthnicLargeMallet_hit_ff_2 EthnicLargeMallet_hit_f_1 EthnicLargeMallet_hit_mf_1 EthnicLargeMallet_hit_pp_1"), len: 1.4, rate: 64, vel: (f) => (/_ff/.test(f) ? 1 : /_f_/.test(f) ? 0.75 : /_mf/.test(f) ? 0.5 : 0.25) },
  taikostick: { lib: O, dir: ethnic + "sticks/", files: list("EthnicLargeSticks_hit_fff_1 EthnicLargeSticks_hit_f_1 EthnicLargeSticks_hit_f_2 EthnicLargeSticks_hit_mf_1 EthnicLargeSticks_hit_mp_1"), len: 1.2, rate: 64, vel: (f) => (/_fff/.test(f) ? 1 : /_f_/.test(f) ? 0.75 : /_mf/.test(f) ? 0.5 : 0.3) },
  nagado: { lib: V, dir: struck + "Legacy Toms/tenor_lower/", files: list("tenor_fff_rr1 tenor_fff_rr3 tenor_f_rr2 tenor_mf_rr3 tenor_mp_rr1"), len: 1.1, rate: 64, vel: (f) => (/fff/.test(f) ? 1 : /_f_/.test(f) ? 0.75 : /_mf/.test(f) ? 0.5 : 0.3) },
  shime: { lib: V, dir: struck + "Tom 1/Stick/", files: list("TomH_HitS_v4_rr1_Mid TomH_HitS_v4_rr2_Mid TomH_HitS_v3_rr1_Mid TomH_HitS_v3_rr2_Mid TomH_HitS_v2_rr1_Mid TomH_HitS_v2_rr2_Mid"), len: 0.5, rate: 64, vel: (f) => (/v4/.test(f) ? 1 : /v3/.test(f) ? 0.65 : 0.35) },
  rim: { lib: O, dir: ethnic, files: list("EthnicLargeStick_rimshot_1 EthnicLargeStick_rimshot_2 EthnicLargeStick_rimshot_3"), len: 0.5, rate: 64, vel: () => 0.8 },
  wood: { lib: V, dir: idio + "Woodblock/", files: list("wood_click_ff wood_click_f_rr1 wood_click_f_rr2 wood_click_mp"), len: 0.5, rate: 64, vel: (f) => (/_ff/.test(f) ? 1 : /_f_/.test(f) ? 0.7 : 0.4) },
  hyoshigi: { lib: V, dir: idio + "Claves/", files: list("Claves1_Hit_v3_rr1_Mid Claves1_Hit_v2_rr1_Mid"), len: 0.5, rate: 64, vel: (f) => (/v3/.test(f) ? 1 : 0.5) },
  gong: { lib: O, dir: "VSCO 1 Percussion/varMetal/Gong/", files: list("gong_hit_ff gong_hit_mf gong_hit_p"), len: 8, rate: 64, vel: (f) => (/_ff/.test(f) ? 1 : /_mf/.test(f) ? 0.6 : 0.3) },
  bell: { lib: V, dir: idio + "Hand Bells, Nepalese/", files: list("HB_1 HB_3"), len: 4, rate: 64, vel: () => 0.7, keys: ["low", "high"] },
  kane: { lib: V, dir: idio + "Agogo Bells/", files: list("Agogo_High_v3_rr1_Mid Agogo_High_v2_rr1_Mid Agogo_High_v1_rr1_Mid"), len: 0.6, rate: 64, vel: (f) => (/v3/.test(f) ? 1 : /v2/.test(f) ? 0.65 : 0.35) },
  chime: { lib: V, dir: idio + "Finger Cymbals/", files: ["Fing_Cymb"], len: 4, rate: 64, vel: () => 0.7 },
  cymbal: { lib: V, dir: idio + "Suspended Cymbal 1/", files: list("susCymb1_hit_fff1 susCymb1_hit_mp1 susCymb1_cresc_2s susCymb1_cresc_4s"), len: 5, rate: 64, vel: (f) => (/fff/.test(f) ? 1 : 0.5), keys: ["crash", "soft", "swell", "longswell"] },
  // the second set: colours the first eight songs do not have
  marimba: { lib: V, dir: idio + "Marimba/", files: list("F1 C2 G2 B2 F3 C4 G4 B4 F5 C6").map((n) => "Marimba_hit_Outrigger_" + n + "_med_01"), pitch: true, len: 1.6, rate: 64, vel: () => 0.8 },
  vibes: { lib: V, dir: idio + "Vibraphone/Soft Mallets/", files: list("F2 A2 C3 E3 G3 B3 D4 F4 A4 C5 E5").map((n) => "Vibes_soft_" + n + "_v2_rr1_Main"), pitch: true, len: 3.2, rate: 64, vel: () => 0.8 },
  glock: { lib: V, dir: idio + "Glockenspiel/", files: list("G4 C5 G5 C6 G6 C7").map((n) => "glock_medium_" + n + "_01"), pitch: true, notes: measured({ _G4_: 79.08, _C5_: 84.12, _G5_: 91.12, _C6_: 96.15, _G6_: 103.16, _C7_: 108.24 }), len: 2.4, rate: 64, vel: () => 0.8 },
  sho: { lib: V, dir: "Aerophones/Edge-blown Aerophones/Renaissance Organ/8'/", files: list("C2 G#2 C3 E3 G#3 C4 E4 G#4 D5").map((n) => "RenOrgan_8foot_Room_" + n + "_rr1"), pitch: true, len: 4, rate: 64, vel: () => 0.8, sus: true },
  oboe: { lib: O, dir: "Woodwinds/Oboe/Vib/", files: list("A#2 D3 F3 A#3 D4 F4 A#4 D5").map((n) => "Oboe_Vib_" + n + "_v3_Main"), pitch: true, len: 3.8, rate: 64, vel: () => 0.8, sus: true },
  bassoon: { lib: O, dir: "Woodwinds/Bassoon/vib/", files: list("G1 A1 C2 G2 A2 C3 E3 G3 C4").map((n) => "PSBassoon_" + n + "_v2_1"), pitch: true, len: 3.2, rate: 64, vel: () => 0.8, sus: true },
  clarinet: { lib: O, dir: "Woodwinds/Clarinet/susLong/", files: list("D2 F2 A#2 D3 F3 A#3 D4 F4 A#4 D5").map((n) => "DCClar_susLong_" + n + "_v2_rr1_sum"), pitch: true, len: 3.8, rate: 64, vel: () => 0.8, sus: true },
  trumpet: { lib: O, dir: "Brass/Trumpet/susvib/", files: list("F2 A2 C3 D#3 G3 A#3 D4 F4 A4 C5").map((n) => "Sum_SHTrumpet_susvib_" + n + "_v2_rr1"), pitch: true, len: 3.2, rate: 64, vel: () => 0.9, sus: true },
  tubular: { lib: V, dir: idio + "Tubular Bells 1/", files: list("C3_f_rr1 E3_ff_rr2 G#3_ff_rr1 C4_ff_rr2 E4_ff_rr2").map((n) => "chimes_" + n), pitch: true, notes: measured({ _C3_: 60.03, _E3_: 64.03, "_G#3_": 68.05, _C4_: 72.07, _E4_: 76.11 }), len: 5, rate: 64, vel: () => 0.8 },
  kalimba: { lib: V, dir: "Idiophones/Plucked Idiophones/Kalimba, Kenya/", files: list("B2_k8 D#3_k6 F#3_k5 G#3_k4 B3_k3 C#4_k2 D#4_k13 F#4_k14 A4_k1").map((n) => "Mbira6_Normal_MainSpirit_" + n + "_vl3_rr2"), pitch: true, notes: measured({ _B2_: 58.92, "_D#3_": 63.09, "_F#3_": 66.16, "_G#3_": 68.44, _B3_: 71.18, "_C#4_": 73.2, "_D#4_": 75.27, "_F#4_": 78.36, _A4_: 80.64 }), len: 1.8, rate: 64, vel: () => 0.8 },
  kokyu: { lib: V, dir: "Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow/", files: list("A#3_rr2 C4_rr1 D4_rr1 E4_rr2 F#4_rr1 G#4_rr1 A#4_rr2 C5_rr1 E5_rr2").map((n) => "BowedPsaltery_" + n.replace("_", "_Main_LongBow_")), pitch: true, len: 3.4, rate: 64, vel: () => 0.8, sus: true },
  glass: { lib: V, dir: "Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/", files: list("glass1_D#4_Slow_1_Main glass2_F#4_Slow_1_Main glass3_A#4_Slow_1_Main glass4_D5_Slow_2_Main"), pitch: true, len: 6, rate: 64, vel: () => 0.8, sus: true },
  timpani: { lib: V, dir: struck + "Timpani 1/Hit/", files: [1, 2, 3, 4, 5].flatMap((n) => [`Timpani${n}_Hit_v4_rr1_Sum`, `Timpani${n}_Hit_v2_rr1_Sum`]), pitch: true, notes: TIMPANI, len: 2.4, rate: 64, vel: (f) => (/_v4/.test(f) ? 1 : 0.5) },
  suzu: { lib: V, dir: idio + "Sleigh Bells/", files: list("Sleighbells_Hit_rr1_Mid Sleighbells_Hit_rr2_Mid sleighbell1_shake1"), len: 1.6, rate: 64, vel: () => 0.7, keys: list("hit hit2 shake") },
  framedrum: { lib: V, dir: struck + "Frame Drum/", files: list("HDrumL_Hit_v3_rr1_Sum HDrumL_Hit_v3_rr2_Sum HDrumL_Hit_v2_rr1_Sum HDrumL_Hit_v2_rr2_Sum HDrumS_Hit_v2_rr1_Sum"), len: 1.2, rate: 64, vel: (f) => (/L_Hit_v3/.test(f) ? 1 : /L_Hit_v2/.test(f) ? 0.6 : 0.3) },
  // the third set: keyboards, bones, wood and breath for the songs of the third cast
  harpsi: { lib: V, dir: "Chordophones/Zithers/Harpsichord, English/Sustains/Normal/", files: list("C1 G#1 C2 G#2 C3 G#3 C4 G#4 C5 E5").map((n) => "ZuckermannKitHarpsi_Normal_Sus_" + n + "_rr1"), pitch: true, len: 2.4, rate: 64, vel: () => 0.8 },
  piano: { lib: V, dir: "Chordophones/Zithers/Upright Piano, Knight/Sustains/", files: list("A0 F1 C#2 A2 F3 C#4 A4 F5 C#6").map((n) => "Player_vl2_rr1_" + n), pitch: true, len: 3.6, rate: 64, vel: () => 0.8 },
  psaltery: { lib: V, dir: "Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck/", files: list("A#3_Main_Pluck_rr1 D4_Main_Pluck_rr1 F#4_Main_Pluck_rr1 A#4_Main_Pluck_rr1 D5_Main_Pluck_rr1 F#5_Main_Pluck_rr3").map((n) => "BowedPsaltery_" + n), pitch: true, len: 2.6, rate: 64, vel: () => 0.8 },
  organ: { lib: V, dir: "Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet/", files: list("C1 F#1 C2 F#2 C3 F#3 C4 F#4 C5").map((n) => "NT5_Man3Quiet_" + n + "_rr1"), pitch: true, len: 4, rate: 64, vel: () => 0.8, sus: true },
  recorder: { lib: V, dir: "Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/", files: list("C3 E3 G3 B3 D4 F#4 A4").map((n) => "TenRecorder_SusVib_" + n + "_rr1_Main"), pitch: true, len: 3.6, rate: 64, vel: () => 0.8, sus: true },
  harmonica: { lib: V, dir: "Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/", files: list("C2 G2 C3 E3 G3 C4 E4 G4 C5").map((n) => "Hohner-Super64_Normal _" + n), pitch: true, len: 3.4, rate: 64, vel: () => 0.8, sus: true },
  xylo: { lib: V, dir: idio + "Xylophone/Medium Mallets/", files: list("G3 C4 G4 C5 G5 C6 G6 C7").map((n) => "Xylo_Medium_" + n + "_ff_01_far"), pitch: true, len: 1, rate: 64, vel: () => 0.8 },
  balafon: { lib: V, dir: idio + "Balafon/Traditional Mallet/", files: list("C#3 F3 C4 F4 C5 F5").map((n) => "EthnicXylo_tradM_" + n + "_vl3_rr1_Mid"), pitch: true, notes: measured({ "_C#3_": 61.1, _F3_: 65.17, _C4_: 71.95, _F4_: 77.01, _C5_: 83.96, _F5_: 88.84 }), len: 0.9, rate: 64, vel: () => 0.8 },
  handchime: { lib: V, dir: idio + "Hand Chimes/", files: list("C3 F#3 C4 F#4 C5 F#5").map((n) => "sus_" + n + "_r01_main"), pitch: true, len: 4, rate: 64, vel: () => 0.8 },
  bowvibes: { lib: V, dir: idio + "Vibraphone/Bowed/", files: list("A2 E3 G3 D4 A4 E5").map((n) => "Vibes_bowed_" + n + "_rr1_Main"), pitch: true, len: 5, rate: 64, vel: () => 0.8, sus: true },
  viola: { lib: O, dir: "Strings/Viola Section/susvib/", files: list("C2 E2 G2 B2 D3 F3 A3 C4 E4 G4").map((n) => "ViolaEns_susvib_" + n + "_v2_1"), pitch: true, len: 3.8, rate: 64, vel: () => 0.8, sus: true },
  tuba: { lib: O, dir: "Brass/Tuba/sus/", files: list("A#0_v2 D#1_v2 A#1_v2 D2_v2 F2_v2").map((n) => "Tuba3_sus_" + n + "_rr1_Mid"), pitch: true, len: 2.8, rate: 64, vel: () => 0.8, sus: true },
  mutetrumpet: { lib: O, dir: "Brass/Trumpet/harmonM-sus/", files: list("A#2 D#3 G#3 D4 F4 A4").map((n) => "Sum_SHTrumpet_harmonM-sus_" + n + "_v3_rr1"), pitch: true, len: 3.2, rate: 64, vel: () => 0.8, sus: true },
  didge: { lib: V, dir: "Aerophones/Lip Aerophones/Didgeridoo/", files: list("Didgeridoo1_Sus2_Main Didgeridoo1_Phrase1_Main Didgeridoo1_Bark1_Main_rr3 Didgeridoo1_Short1_Main_rr2"), len: 7, rate: 64, vel: () => 0.8, keys: list("drone phrase bark short") },
  darbuka: { lib: V, dir: struck + "Darbuka/", files: list("Darbuka_1_hit_vl2_rr1 Darbuka_1_hit_vl2_rr2 Darbuka_2_hit_vl2_rr1 Darbuka_3_hit_vl2_rr1 Darbuka_3_hit_vl2_rr2"), len: 0.8, rate: 64, vel: (f) => (/_1_/.test(f) ? 1 : /_2_/.test(f) ? 0.65 : 0.35) },
  conga: { lib: V, dir: struck + "Conga/", files: list("Tumba_HitN_v3_rr1_Sum Tumba_HitN_v3_rr2_Sum Quinto_HitN_v3_rr1_Sum Quinto_HitN_v3_rr2_Sum Conga_HitFM_v2_rr1_Sum Conga_HitFM_v2_rr2_Sum"), len: 0.9, rate: 64, vel: (f) => (/Tumba/.test(f) ? 1 : /Quinto/.test(f) ? 0.65 : 0.35) },
  snare: { lib: V, dir: struck + "Snare Drum, Rope Tension/Low/", files: list("RopeSnare_low_sn_Main_vl3_rr1 RopeSnare_low_sn_Main_vl3_rr3 RopeSnare_low_sn_Main_vl2_rr1 RopeSnare_low_sn_Main_vl2_rr2 RopeSnare_low_sn_Main_vl1_rr1 RopeSnare_low_sn_Main_vl1_rr2"), len: 0.8, rate: 64, vel: (f) => (/vl3/.test(f) ? 1 : /vl2/.test(f) ? 0.65 : 0.35) },
  anvil: { lib: V, dir: idio + "Anvil/", files: list("Anvil_Hit1_v3_rr1_Mid Anvil_Hit2_v3_rr1_Mid Anvil_Hit3_v2_rr1_Mid"), len: 1.6, rate: 64, vel: (f) => (/Hit1/.test(f) ? 1 : /Hit2/.test(f) ? 0.65 : 0.35) },
  claps: { lib: V, dir: idio + "Claps/", files: list("Clap_rr1 Clap_rr2 Clap_rr3 Clap_rr4"), len: 0.5, rate: 64, vel: () => 0.7 },
  logdrum: { lib: V, dir: idio + "Slit Drum/", files: list("LogDrumLo_MedM_v3_rr1_Sum LogDrumHi_MedM_v3_rr1_Sum LogDrumHi_MedM_v1_rr1_Sum"), len: 0.8, rate: 64, vel: (f) => (/Lo_/.test(f) ? 1 : /v3/.test(f) ? 0.65 : 0.35) },
  triangle: { lib: V, dir: idio + "Triangles/", files: list("Triangle1_Hit_v2_rr1_Mid Triangle1_HitM_v1_rr2_Mid Triangle1_Roll_rr1_Mid"), len: 2.6, rate: 64, vel: () => 0.7, keys: list("open mute roll") },
  sea: { lib: V, dir: "Membranophones/Other Membranophones/Ocean Drum/", files: list("OceanDrum_Sus_1_Mid OceanDrum_Sus_2_Mid"), len: 8, rate: 64, vel: () => 0.7, keys: list("wave wave2") },
  marktree: { lib: V, dir: idio + "Mark Trees/Legacy/", files: list("windchimes_fastAsc1 windchimes_desc1"), len: 4, rate: 64, vel: () => 0.7, keys: list("up down") },
  ratchet: { lib: V, dir: idio + "Ratchet/", files: list("Ratchet1_Crank_rr1_Mid Ratchet1_Fast_rr1_Mid"), len: 1.4, rate: 64, vel: () => 0.7, keys: list("crank fast") },
  guiro: { lib: V, dir: idio + "Guiro/", files: list("Guiro_Hit_rr1_Mid Guiro_Hit_rr2_Mid Guiro_Med_rr1_Mid"), len: 0.8, rate: 64, vel: () => 0.7, keys: list("hit hit2 long") },
};

async function wav(lib, file) {
  const local = path.join(cache, (lib + "_" + file).replace(/[^\w#.-]+/g, "_"));
  if (!fs.existsSync(local)) {
    const r = await fetch(`https://raw.githubusercontent.com/sgossner/${lib}/master/${file.split("/").map(encodeURIComponent).join("/")}`);
    if (!r.ok) throw new Error(`${file}: ${r.status}`);
    fs.writeFileSync(local, Buffer.from(await r.arrayBuffer()));
  }
  const b = fs.readFileSync(local); let p = 12, fmt = null, data = null;
  while (p + 8 <= b.length) { const id = b.toString("latin1", p, p + 4), n = b.readUInt32LE(p + 4); if (id === "fmt ") fmt = b.subarray(p + 8, p + 8 + n); if (id === "data") { data = b.subarray(p + 8, Math.min(b.length, p + 8 + n)); break; } p += 8 + n + (n & 1); }
  const ch = fmt.readUInt16LE(2), rate = fmt.readUInt32LE(4), bits = fmt.readUInt16LE(14), kind = fmt.readUInt16LE(0), by = bits / 8, n = Math.floor(data.length / by / ch), x = new Float32Array(n);
  const get = kind === 3 && bits === 32 ? (o) => data.readFloatLE(o) : bits === 16 ? (o) => data.readInt16LE(o) / 32768 : bits === 24 ? (o) => data.readIntLE(o, 3) / 8388608 : (o) => data.readInt32LE(o) / 2147483648;
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < ch; c++) s += get((i * ch + c) * by); x[i] = s / ch; }
  return { x: x.subarray(0, 13 * rate), rate };
}
const HZ = 44100;
function resample({ x, rate }) {
  if (rate === HZ) return x;
  const r = rate / HZ, y = new Float32Array(Math.floor(x.length / r)), W = 16, fc = Math.min(1, 1 / r) * 0.96;      // windowed sinc
  for (let i = 0; i < y.length; i++) { const c = i * r, a = Math.ceil(c - W), b = Math.floor(c + W); let s = 0; for (let k = Math.max(0, a); k <= Math.min(x.length - 1, b); k++) { const d = c - k, t = Math.PI * d * fc; s += x[k] * (d === 0 ? fc : Math.sin(t) / (Math.PI * d)) * (0.5 + 0.5 * Math.cos(Math.PI * d / W)); } y[i] = s; }
  return y;
}
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/* true pitch: the note's name is known, its octave and its cents are measured */
function pitch(x, file, octaves = [-12, 0, 12, 24]) {
  const m = file.match(/(?:^|_)([A-Ga-g])(#?)(\d)(?:_|$)/), pc = NOTE[m[1].toUpperCase()] + (m[2] ? 1 : 0), named = 12 * (Number(m[3]) + 1) + pc;
  const from = Math.floor(HZ * 0.25), N = 8192, seg = x.subarray(Math.min(from, Math.max(0, x.length - 2 * N)));
  const nsdf = (lag) => { let ac = 0, e = 0; for (let i = 0; i < N && i + lag + 1 < seg.length; i++) { const a = seg[i], k = Math.floor(lag), f = lag - k, b = seg[i + k] * (1 - f) + seg[i + k + 1] * f; ac += a * b; e += a * a + b * b; } return 2 * ac / (e || 1); };
  const best = octaves.map((o) => { const mid = named + o; let b = [-2, 0]; for (let c = -70; c <= 70; c += 2) { const v = nsdf(HZ / (440 * 2 ** ((mid + c / 100 - 69) / 12))); if (v > b[0]) b = [v, mid + c / 100]; } return [...b, o]; });
  const top = Math.max(...best.map((b) => b[0]));
  return best.filter((b) => b[0] > top - 0.06).pop();      // the highest octave that fits as well: its multiples always fit too
}
async function main() {
  const { Mp3Encoder } = await import(url.pathToFileURL(path.join(path.resolve(lame), "dist", fs.readdirSync(path.join(lame, "dist")).find((f) => /^lamejs\.m?js$/.test(f)))).href);
  const names = only.length ? only : Object.keys(BANK); let total = 0;
  const jobs = names.flatMap((n) => BANK[n].files.map((f) => [BANK[n].lib, BANK[n].dir + f + ".wav"]));
  await Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) { const j = jobs.pop(); await wav(...j); } }));
  for (const name of names) {
    const I = BANK[name], out = []; const cut = [];
    for (const f of I.files) {
      let x = resample(await wav(I.lib, I.dir + f + ".wav"));
      let q = 0, y1 = 0; const a = Math.exp(-2 * Math.PI * 24 / HZ); x = x.map((v) => { const y = a * (y1 + v - q); q = v; y1 = y; return y; });      // no rumble below 24 Hz
      let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
      let s = 0; while (Math.abs(x[s]) < peak * 0.03) s++;
      s = Math.max(0, s - Math.round(HZ * 0.002));
      const n = Math.min(x.length - s, Math.round(I.len * HZ)), y = x.slice(s, s + n), fade = Math.round(Math.min(0.35 * n, HZ * (I.len > 1 ? 0.7 : 0.15)));
      for (let i = 0; i < fade; i++) y[n - 1 - i] *= Math.sin(i / fade * Math.PI / 2) ** 2;
      let rms = 0; const m = Math.min(n, HZ); for (let i = 0; i < m; i++) rms += y[i] * y[i];
      cut.push({ f, y, peak, rms: Math.sqrt(rms / m), p: I.notes ? [1, I.notes(f), 0] : I.pitch ? pitch(x.subarray(s), f) : null, x: x.subarray(s) });
    }
    // a library names its octaves the same way throughout: outvote a single misheard one
    if (I.pitch && !I.notes) { const votes = {}; for (const c of cut) votes[c.p[2]] = (votes[c.p[2]] || 0) + 1; const o = Number(Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0]); for (const c of cut) if (c.p[2] !== o) c.p = pitch(c.x, c.f, [o]); }
    // tuned: every note equally loud within its layer; drums: as recorded, the loudest at full level
    const top = Math.max(...cut.map((c) => c.peak));
    for (const [i, c] of cut.entries()) {
      const vel = I.vel ? I.vel(c.f) : 1, layer = cut.filter((d) => (I.vel ? I.vel(d.f) : 1) === vel), mean = layer.reduce((t, d) => t + d.rms, 0) / layer.length;
      const g = I.pitch ? Math.min(0.9 / c.peak, 0.13 / c.rms) : 0.9 / (I.vel && new Set(I.files.map(I.vel)).size > 1 ? Math.max(c.peak, top * 0.0) : c.peak);
      const pcm = Int16Array.from(c.y, (v) => Math.max(-32767, Math.min(32767, Math.round(v * g * 32767))));
      const enc = new Mp3Encoder(1, HZ, I.rate), parts = []; for (let k = 0; k < pcm.length; k += 1152) parts.push(Buffer.from(enc.encodeBuffer(pcm.subarray(k, k + 1152)))); parts.push(Buffer.from(enc.flush()));
      const mp3 = Buffer.concat(parts); total += mp3.length;
      out.push({ ...(c.p ? { m: +c.p[1].toFixed(2) } : {}), v: vel, ...(I.keys ? { k: I.keys[i] } : {}), d: mp3.toString("base64") });
      if (c.p && (c.p[0] < 0.85 || process.env.VERBOSE)) console.log(`   ${name} ${c.f}: pitch ${c.p[1].toFixed(2)}, certainty ${c.p[0].toFixed(2)}`);
    }
    fs.writeFileSync(path.join(__dirname, "..", "music", "bank", name + ".js"), `/* ${name}: recordings from ${I.lib} by Versilian Studios, CC0. Built by tools/build-samples.js. */\nSoundBank.${name} = ${JSON.stringify({ sus: !!I.sus, notes: out })};\n`);
    console.log(name.padEnd(11), String(out.length).padStart(3), "sounds", (fs.statSync(path.join(__dirname, "..", "music", "bank", name + ".js")).size / 1024).toFixed(0) + " KB", I.pitch ? out.map((o) => o.m).join(" ") : "");
  }
  console.log("MP3 in all", (total / 1e6).toFixed(2), "MB");
}
main().catch((e) => { console.error(e); process.exit(1); });
