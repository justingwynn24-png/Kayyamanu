/* Kayyamanu — Nested Cosmic Helices ("Google Earth with Motion")
 * Zero-build standalone 7-tier continuous-zoom 3D observatory.
 */
(function () {
  "use strict";

const TIERS = [
    {
        index: 0,
        shortName: "0 · City",
        name: "Tier 0 — Continent to City",
        spanLabel: "~40 km – 1,800 km",
        primaryMotion: "Surface Rotation Helix + 5-Level Velocity Compass"
    },
    {
        index: 1,
        shortName: "1 · Earth",
        name: "Tier 1 — Rotating Earth & Continents",
        spanLabel: "~1,800 km – 15,000 km",
        primaryMotion: "23.44° Axial Spin + Day/Night Terminator"
    },
    {
        index: 2,
        shortName: "2 · Earth–Moon",
        name: "Tier 2 — Earth–Moon Braided Helix",
        spanLabel: "~25,000 km – 500,000 km",
        primaryMotion: "Moon Double-Helix (5.14° Tilt) Around Moving Earth"
    },
    {
        index: 3,
        shortName: "3 · Solar System",
        name: "Tier 3 — Helical Solar System (8 Planets)",
        spanLabel: "~0.5 AU – 35 AU",
        primaryMotion: "8 Planetary Helices (60.2° Tilt) + 1-Yr Earth Ribbon"
    },
    {
        index: 4,
        shortName: "4 · Nearby Stars",
        name: "Tier 4 — Local Stellar Neighborhood",
        spanLabel: "~1 ly – 50 ly",
        primaryMotion: "Moving Nearby Stars in 3D Space"
    },
    {
        index: 5,
        shortName: "5 · Milky Way",
        name: "Tier 5 — Milky Way Galaxy",
        spanLabel: "~1,500 ly – 100,000 ly",
        primaryMotion: "240+ Moving Stars + Galactic Helix (~230 km/s)"
    },
    {
        index: 6,
        shortName: "6 · Local Cluster",
        name: "Tier 6 — Local Group & Expanding Cosmos",
        spanLabel: "~2 Mpc – 15 Mpc",
        primaryMotion: "Moving Galaxies (MW, M31, M33, Virgo) + Hubble Flow"
    }
];
const CITY_PRESETS = [
    {
        id: "cathedral-city",
        name: "Cathedral City / Palm Springs, CA",
        region: "Coachella Valley · North America",
        latDeg: 33.78,
        lonDeg: -116.47
    },
    {
        id: "quito",
        name: "Quito (Equator)",
        region: "Andes · South America",
        latDeg: -0.18,
        lonDeg: -78.47
    },
    {
        id: "new-york",
        name: "New York, NY",
        region: "East Coast · North America",
        latDeg: 40.71,
        lonDeg: -74.01
    },
    {
        id: "london",
        name: "London, UK",
        region: "British Isles · Europe",
        latDeg: 51.51,
        lonDeg: -0.13
    },
    {
        id: "tokyo",
        name: "Tokyo, Japan",
        region: "Honshu · East Asia",
        latDeg: 35.68,
        lonDeg: 139.69
    }
];
const SPEED_MULTIPLIERS = [
    {
        value: "0.25",
        label: "0.25×"
    },
    {
        value: "0.5",
        label: "0.5×"
    },
    {
        value: "1",
        label: "1× (Default)"
    },
    {
        value: "2",
        label: "2×"
    },
    {
        value: "4",
        label: "4×"
    }
];
const SECONDS_PER_YEAR = 365.25636 * 86400;
const KM_PER_AU = 149_597_870.7;
const KM_S_TO_MPH = 2236.93629;
const GALACTIC_ORBIT_YEARS = 230_000_000;
const LOCAL_GROUP_TRANSIT_YEARS = 4_500_000_000;
const ASTRO = {
    earthEqSpinKmS: 0.4651,
    moonOrbitKmS: 1.022,
    earthOrbitKmS: 29.78,
    sunGalacticKmS: 230.0,
    mwLocalGroupKmS: 110.0,
    lgCmbKmS: 620.0,
    sunCmbKmS: 369.82,
    hubbleRange: "67.4–73.0 km/s/Mpc"
};
const CONTINENTS = [
    {
        name: "North America",
        coords: [
            [
                70,
                -162
            ],
            [
                65,
                -140
            ],
            [
                58,
                -135
            ],
            [
                49,
                -125
            ],
            [
                40,
                -124
            ],
            [
                34,
                -120
            ],
            [
                32,
                -117
            ],
            [
                24,
                -110
            ],
            [
                18,
                -103
            ],
            [
                14,
                -92
            ],
            [
                9,
                -79
            ],
            [
                16,
                -86
            ],
            [
                21,
                -87
            ],
            [
                26,
                -97
            ],
            [
                30,
                -89
            ],
            [
                25,
                -80
            ],
            [
                35,
                -75
            ],
            [
                42,
                -70
            ],
            [
                47,
                -60
            ],
            [
                54,
                -56
            ],
            [
                62,
                -65
            ],
            [
                68,
                -82
            ],
            [
                72,
                -125
            ],
            [
                70,
                -162
            ]
        ]
    },
    {
        name: "South America",
        coords: [
            [
                10,
                -75
            ],
            [
                11,
                -62
            ],
            [
                5,
                -52
            ],
            [
                -5,
                -35
            ],
            [
                -15,
                -39
            ],
            [
                -23,
                -43
            ],
            [
                -35,
                -53
            ],
            [
                -48,
                -66
            ],
            [
                -55,
                -68
            ],
            [
                -45,
                -74
            ],
            [
                -30,
                -71
            ],
            [
                -18,
                -71
            ],
            [
                -5,
                -81
            ],
            [
                4,
                -77
            ],
            [
                10,
                -75
            ]
        ]
    },
    {
        name: "Europe",
        coords: [
            [
                36,
                -9
            ],
            [
                43,
                -9
            ],
            [
                48,
                -4
            ],
            [
                52,
                4
            ],
            [
                58,
                8
            ],
            [
                66,
                14
            ],
            [
                70,
                26
            ],
            [
                66,
                40
            ],
            [
                55,
                38
            ],
            [
                47,
                38
            ],
            [
                41,
                29
            ],
            [
                38,
                23
            ],
            [
                41,
                16
            ],
            [
                44,
                8
            ],
            [
                37,
                -1
            ],
            [
                36,
                -9
            ]
        ]
    },
    {
        name: "Africa",
        coords: [
            [
                35,
                -6
            ],
            [
                37,
                10
            ],
            [
                32,
                24
            ],
            [
                31,
                32
            ],
            [
                22,
                37
            ],
            [
                12,
                44
            ],
            [
                4,
                48
            ],
            [
                -4,
                40
            ],
            [
                -15,
                40
            ],
            [
                -26,
                33
            ],
            [
                -34,
                26
            ],
            [
                -34,
                18
            ],
            [
                -22,
                14
            ],
            [
                -6,
                12
            ],
            [
                4,
                9
            ],
            [
                5,
                -4
            ],
            [
                14,
                -17
            ],
            [
                24,
                -16
            ],
            [
                35,
                -6
            ]
        ]
    },
    {
        name: "Asia",
        coords: [
            [
                42,
                28
            ],
            [
                48,
                42
            ],
            [
                58,
                56
            ],
            [
                68,
                72
            ],
            [
                72,
                110
            ],
            [
                67,
                145
            ],
            [
                64,
                175
            ],
            [
                54,
                158
            ],
            [
                45,
                142
            ],
            [
                38,
                129
            ],
            [
                30,
                122
            ],
            [
                22,
                114
            ],
            [
                12,
                109
            ],
            [
                2,
                103
            ],
            [
                16,
                97
            ],
            [
                22,
                88
            ],
            [
                8,
                77
            ],
            [
                22,
                69
            ],
            [
                26,
                56
            ],
            [
                14,
                48
            ],
            [
                28,
                35
            ],
            [
                37,
                36
            ],
            [
                42,
                28
            ]
        ]
    },
    {
        name: "Australia",
        coords: [
            [
                -12,
                131
            ],
            [
                -12,
                142
            ],
            [
                -20,
                149
            ],
            [
                -28,
                153
            ],
            [
                -38,
                148
            ],
            [
                -35,
                137
            ],
            [
                -32,
                128
            ],
            [
                -34,
                115
            ],
            [
                -22,
                114
            ],
            [
                -15,
                124
            ],
            [
                -12,
                131
            ]
        ]
    },
    {
        name: "Greenland",
        coords: [
            [
                60,
                -44
            ],
            [
                66,
                -35
            ],
            [
                75,
                -20
            ],
            [
                82,
                -32
            ],
            [
                78,
                -68
            ],
            [
                68,
                -53
            ],
            [
                60,
                -44
            ]
        ]
    },
    {
        name: "Antarctica",
        coords: [
            [
                -70,
                -60
            ],
            [
                -72,
                -10
            ],
            [
                -70,
                40
            ],
            [
                -68,
                95
            ],
            [
                -72,
                150
            ],
            [
                -75,
                -145
            ],
            [
                -70,
                -60
            ]
        ]
    }
];
const SOUTHWEST_COAST = [
    [
        42.0,
        -124.2
    ],
    [
        40.4,
        -124.4
    ],
    [
        38.9,
        -123.7
    ],
    [
        37.8,
        -122.5
    ],
    [
        36.6,
        -121.9
    ],
    [
        35.2,
        -120.8
    ],
    [
        34.4,
        -120.4
    ],
    [
        34.0,
        -118.5
    ],
    [
        33.4,
        -117.6
    ],
    [
        32.5,
        -117.1
    ],
    [
        31.0,
        -116.3
    ],
    [
        29.0,
        -114.6
    ],
    [
        26.8,
        -113.5
    ],
    [
        24.0,
        -110.9
    ],
    [
        22.9,
        -109.9
    ]
];
const PLANETS = [
    {
        name: "Mercury",
        orbitR: 13,
        periodYr: 0.241,
        color: "#cbd5e1",
        rgb: "203,213,225",
        size: 2.3,
        phase0: 0.4
    },
    {
        name: "Venus",
        orbitR: 20,
        periodYr: 0.615,
        color: "#fde68a",
        rgb: "253,230,138",
        size: 3.1,
        phase0: 1.9
    },
    {
        name: "Earth",
        orbitR: 29,
        periodYr: 1.0,
        color: "#38bdf8",
        rgb: "56,189,248",
        size: 3.6,
        phase0: 0.0
    },
    {
        name: "Mars",
        orbitR: 38,
        periodYr: 1.881,
        color: "#f87171",
        rgb: "248,113,113",
        size: 2.8,
        phase0: 3.2
    },
    {
        name: "Jupiter",
        orbitR: 54,
        periodYr: 11.86,
        color: "#fdba74",
        rgb: "253,186,116",
        size: 5.8,
        phase0: 4.4
    },
    {
        name: "Saturn",
        orbitR: 72,
        periodYr: 29.46,
        color: "#fcd34d",
        rgb: "252,211,77",
        size: 5.0,
        phase0: 1.1,
        hasRings: true
    },
    {
        name: "Uranus",
        orbitR: 88,
        periodYr: 84.01,
        color: "#67e8f9",
        rgb: "103,232,249",
        size: 3.9,
        phase0: 5.1
    },
    {
        name: "Neptune",
        orbitR: 103,
        periodYr: 164.8,
        color: "#60a5fa",
        rgb: "96,165,250",
        size: 3.8,
        phase0: 2.6
    }
];
const NEARBY_STARS = [
    {
        name: "Alpha Centauri",
        pos0: {
            x: 24,
            y: -14,
            z: 18
        },
        vel: {
            x: -24,
            y: 12,
            z: -15
        },
        color: "#fef08a",
        distLy: "4.4 ly"
    },
    {
        name: "Barnard's Star",
        pos0: {
            x: -32,
            y: 22,
            z: 26
        },
        vel: {
            x: 38,
            y: 46,
            z: -28
        },
        color: "#fca5a5",
        distLy: "6.0 ly"
    },
    {
        name: "Sirius",
        pos0: {
            x: 46,
            y: -18,
            z: -34
        },
        vel: {
            x: -12,
            y: -16,
            z: 22
        },
        color: "#e0f2fe",
        distLy: "8.6 ly"
    },
    {
        name: "Epsilon Eridani",
        pos0: {
            x: -44,
            y: -26,
            z: -36
        },
        vel: {
            x: 18,
            y: -10,
            z: 16
        },
        color: "#fed7aa",
        distLy: "10.5 ly"
    },
    {
        name: "Procyon",
        pos0: {
            x: 58,
            y: 16,
            z: -22
        },
        vel: {
            x: -16,
            y: -20,
            z: 8
        },
        color: "#fef9c3",
        distLy: "11.5 ly"
    },
    {
        name: "Tau Ceti",
        pos0: {
            x: -62,
            y: -14,
            z: 28
        },
        vel: {
            x: 28,
            y: 14,
            z: -24
        },
        color: "#fde047",
        distLy: "11.9 ly"
    },
    {
        name: "Vega",
        pos0: {
            x: 74,
            y: 44,
            z: 54
        },
        vel: {
            x: -18,
            y: 10,
            z: -20
        },
        color: "#bae6fd",
        distLy: "25.0 ly"
    },
    {
        name: "Arcturus",
        pos0: {
            x: -82,
            y: 68,
            z: -48
        },
        vel: {
            x: 24,
            y: -62,
            z: 32
        },
        color: "#fb923c",
        distLy: "36.7 ly"
    }
];
const NAMED_GALAXIES = [
    {
        name: "Andromeda (M31)",
        pos0: {
            x: 88,
            y: 24,
            z: -64
        },
        vel: {
            x: -34,
            y: -9,
            z: 24
        },
        color: "#e0e7ff",
        size: 9.5,
        bound: true
    },
    {
        name: "Triangulum (M33)",
        pos0: {
            x: 112,
            y: 6,
            z: -42
        },
        vel: {
            x: -24,
            y: 12,
            z: 18
        },
        color: "#c7d2fe",
        size: 5.2,
        bound: true
    },
    {
        name: "LMC",
        pos0: {
            x: -22,
            y: -16,
            z: 16
        },
        vel: {
            x: 16,
            y: -12,
            z: -14
        },
        color: "#bae6fd",
        size: 3.4,
        bound: true
    },
    {
        name: "SMC",
        pos0: {
            x: -30,
            y: -22,
            z: 20
        },
        vel: {
            x: 14,
            y: -10,
            z: -12
        },
        color: "#93c5fd",
        size: 2.6,
        bound: true
    },
    {
        name: "NGC 6822",
        pos0: {
            x: -58,
            y: 34,
            z: -42
        },
        vel: {
            x: 12,
            y: -14,
            z: 16
        },
        color: "#cbd5e1",
        size: 2.8,
        bound: true
    },
    {
        name: "M81 / M82 Group",
        pos0: {
            x: 168,
            y: 92,
            z: 68
        },
        vel: {
            x: 16,
            y: 12,
            z: 10
        },
        color: "#a5b4fc",
        size: 5.0,
        bound: false
    },
    {
        name: "Centaurus A",
        pos0: {
            x: -178,
            y: -84,
            z: 96
        },
        vel: {
            x: -18,
            y: -10,
            z: 14
        },
        color: "#f5d0fe",
        size: 5.4,
        bound: false
    },
    {
        name: "Sculptor Group",
        pos0: {
            x: -142,
            y: -112,
            z: -98
        },
        vel: {
            x: -14,
            y: -12,
            z: -10
        },
        color: "#c4b5fd",
        size: 4.5,
        bound: false
    },
    {
        name: "Virgo Cluster",
        pos0: {
            x: -235,
            y: 118,
            z: -148
        },
        vel: {
            x: -26,
            y: 18,
            z: -20
        },
        color: "#818cf8",
        size: 8.5,
        bound: false
    },
    {
        name: "Fornax Cluster",
        pos0: {
            x: 215,
            y: -135,
            z: -162
        },
        vel: {
            x: 24,
            y: -18,
            z: -16
        },
        color: "#818cf8",
        size: 6.5,
        bound: false
    }
];
function mulberry32(seed) {
    let a = seed >>> 0;
    return ()=>{
        a |= 0;
        a = a + 0x6d2b79f5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}
function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}
function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
}
function tierWeight(z, center) {
    const d = Math.abs(z - center);
    if (d >= 0.92) return 0;
    return 1 - smoothstep(0.18, 0.92, d);
}
function rotX(v, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return {
        x: v.x,
        y: v.y * c - v.z * s,
        z: v.y * s + v.z * c
    };
}
function rotY(v, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return {
        x: v.x * c + v.z * s,
        y: v.y,
        z: -v.x * s + v.z * c
    };
}
function rotZ(v, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return {
        x: v.x * c - v.y * s,
        y: v.x * s + v.y * c,
        z: v.z
    };
}
function latLonToVec3(latDeg, lonDeg, radius) {
    const lat = latDeg * Math.PI / 180;
    const lon = lonDeg * Math.PI / 180;
    const cosLat = Math.cos(lat);
    return {
        x: radius * cosLat * Math.cos(lon),
        y: radius * Math.sin(lat),
        z: -radius * cosLat * Math.sin(lon)
    };
}
const LOG10_YR_PER_SEC_STOPS = [
    Math.log10(12 / (60 * 24 * 365.256)),
    Math.log10(1.5 / (24 * 365.256)),
    Math.log10(4 / 365.256),
    Math.log10(45 / 365.256),
    Math.log10(2500),
    Math.log10(18_000_000),
    Math.log10(120_000_000)
];
function yearsPerSecondForZoom(z) {
    const cz = clamp(z, 0, 6);
    const idx = Math.min(5, Math.floor(cz));
    const frac = cz - idx;
    const logVal = LOG10_YR_PER_SEC_STOPS[idx] * (1 - frac) + LOG10_YR_PER_SEC_STOPS[idx + 1] * frac;
    return Math.pow(10, logVal);
}
function formatTimeRate(yrPerSec) {
    if (yrPerSec >= 1e9) return (yrPerSec / 1e9).toFixed(2) + " Gyr/s";
    if (yrPerSec >= 1e6) return (yrPerSec / 1e6).toFixed(1) + " Myr/s";
    if (yrPerSec >= 1e3) return (yrPerSec / 1e3).toFixed(1) + " kyr/s";
    if (yrPerSec >= 1) return yrPerSec.toFixed(1) + " yr/s";
    const days = yrPerSec * 365.256;
    if (days >= 1) return days.toFixed(1) + " days/s";
    const hrs = days * 24;
    if (hrs >= 1) return hrs.toFixed(1) + " hr/s";
    const mins = hrs * 60;
    return mins.toFixed(1) + " min/s";
}
function formatDurationSeconds(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return "—";
    if (sec < 1e-6) return (sec * 1e9).toFixed(1) + " ns";
    if (sec < 1e-3) return (sec * 1e6).toFixed(1) + " µs";
    if (sec < 0.1) return (sec * 1e3).toFixed(1) + " ms";
    if (sec < 60) return sec.toFixed(1) + " sec";
    const min = sec / 60;
    if (min < 60) return min.toFixed(1) + " min";
    const hr = min / 60;
    if (hr < 24) return hr.toFixed(1) + " hr";
    const days = hr / 24;
    if (days < 365.25) return days.toFixed(1) + " days";
    const yrs = days / 365.25;
    if (yrs < 1e3) return yrs.toFixed(1) + " yr";
    if (yrs < 1e6) return (yrs / 1e3).toFixed(1) + " kyr";
    if (yrs < 1e9) return (yrs / 1e6).toFixed(1) + " Myr";
    return (yrs / 1e9).toFixed(1) + " Gyr";
}
function formatSciKm(km) {
    if (km < 1) return "0 km";
    const exp = Math.floor(Math.log10(km));
    const m = km / Math.pow(10, exp);
    return m.toFixed(2) + " × 10^" + exp + " km";
}
function formatAu(km) {
    const au = km / KM_PER_AU;
    if (au < 0.01) return au.toFixed(4) + " AU";
    if (au < 100) return au.toFixed(1) + " AU";
    if (au < 1e6) return Math.round(au).toLocaleString("en-US") + " AU";
    return (au / 63241.077).toFixed(1) + " ly";
}


function buildCatalog() {
    const rand = mulberry32(20261221);
    const bgStars = [];
    for(let i = 0; i < 240; i++){
        const u = rand() * 2 - 1;
        const th = rand() * Math.PI * 2;
        const r = 740 + rand() * 380;
        const s = Math.sqrt(1 - u * u);
        bgStars.push({
            x: r * s * Math.cos(th),
            y: r * u,
            z: r * s * Math.sin(th),
            size: 0.7 + rand() * 1.3,
            alpha: 0.16 + rand() * 0.48
        });
    }
    const fieldGalaxies = [];
    const galPalette = [
        "#a5b4fc",
        "#c4b5fd",
        "#93c5fd",
        "#e2e8f0",
        "#fbcfe8"
    ];
    for(let i = 0; i < 44; i++){
        const u = rand() * 2 - 1;
        const th = rand() * Math.PI * 2;
        const r = 135 + rand() * 230;
        const s = Math.sqrt(1 - u * u);
        fieldGalaxies.push({
            base: {
                x: r * s * Math.cos(th),
                y: r * u * 0.78,
                z: r * s * Math.sin(th)
            },
            peculiar: {
                x: (rand() - 0.5) * 18,
                y: (rand() - 0.5) * 14,
                z: (rand() - 0.5) * 18
            },
            color: galPalette[Math.floor(rand() * galPalette.length)],
            size: 1.6 + rand() * 2.2
        });
    }
    const mwStars = [];
    const starColors = [
        "#e0f2fe",
        "#bae6fd",
        "#fef9c3",
        "#fde68a",
        "#fed7aa",
        "#fca5a5",
        "#ffffff"
    ];
    for(let i = 0; i < 240; i++){
        const arm = i % 4;
        const frac = Math.pow(rand(), 0.78);
        const r = 14 + frac * 128;
        const spiralTwist = arm * Math.PI / 2 + r / 128 * 3.4;
        const spread = (rand() - 0.5) * (0.48 + frac * 0.45);
        const omega = 2.8 / (r * 0.032 + 0.55) * (0.9 + rand() * 0.2);
        mwStars.push({
            r,
            angle0: spiralTwist + spread,
            omega,
            bobAmp: 2.5 + rand() * 8.5,
            bobFreq: 1.5 + rand() * 2.0,
            bobPhase: rand() * Math.PI * 2,
            color: starColors[Math.floor(rand() * starColors.length)],
            size: 1.0 + rand() * 1.4
        });
    }
    const localFieldStars = [];
    for(let i = 0; i < 32; i++){
        const u = rand() * 2 - 1;
        const th = rand() * Math.PI * 2;
        const r = 36 + rand() * 115;
        const s = Math.sqrt(1 - u * u);
        localFieldStars.push({
            pos0: {
                x: r * s * Math.cos(th),
                y: r * u * 0.8,
                z: r * s * Math.sin(th)
            },
            vel: {
                x: (rand() - 0.5) * 36,
                y: (rand() - 0.5) * 28,
                z: (rand() - 0.5) * 36
            },
            color: starColors[Math.floor(rand() * starColors.length)],
            size: 1.3 + rand() * 1.4
        });
    }
    return {
        bgStars,
        fieldGalaxies,
        mwStars,
        localFieldStars
    };
}


  function initObservatory() {
    const canvas = document.getElementById("helices-canvas");
    const container = document.getElementById("helices-stage");
    if (!canvas || !container) return;

    const catalog = buildCatalog();

    let zoomZ = 6.0;
    let playing = true;
    let autoTime = true;
    let speedMult = 1;
    let city = CITY_PRESETS[0];
    let yearProgress = 1.0;

    const flags = {
      stackParentMotion: true,
      trails: true,
      velocityVectors: true,
      hubbleExpansion: true,
      labels: true,
      parentSkyAnchors: true,
      heliosphereForwardPlane: true,
    };

    const targetZRef = { current: zoomZ };
    const smoothZRef = { current: zoomZ };
    const playingRef = { current: playing };
    const autoTimeRef = { current: autoTime };
    const speedMultRef = { current: speedMult };
    const flagsRef = { current: flags };
    const cityRef = { current: city };
    const simYearsRef = { current: 1.0 };
    const animPhaseRef = { current: 0 };
    const camRef = {
      current: {
        yaw: -0.45,
        pitch: 0.42,
        dragging: false,
        lastX: 0,
        lastY: 0,
      },
    };

    let lastTime = performance.now();
    let uiSyncAccum = 0;

    const btnPlay = document.getElementById("btn-play");
    const btnDive = document.getElementById("btn-dive");
    const btnPull = document.getElementById("btn-pull");
    const btnReset = document.getElementById("btn-reset");
    const zoomSlider = document.getElementById("zoom-slider");
    const zoomReadout = document.getElementById("zoom-readout");
    const tierBar = document.getElementById("tier-buttons");
    const yearSlider = document.getElementById("year-slider");
    const yearReadout = document.getElementById("year-readout");
    const speedSelect = document.getElementById("speed-select");
    const citySelect = document.getElementById("city-select");
    const autoTimeCheck = document.getElementById("toggle-autotime");
    const telemetryBody = document.getElementById("telemetry-tbody");
    const epochBody = document.getElementById("epoch-tbody");

    function getEffectiveYrPerSec() {
      const base = autoTime ? yearsPerSecondForZoom(zoomZ) : 45 / 365.256;
      return base * speedMult;
    }

    function getEarthSpinKmS() {
      return ASTRO.earthEqSpinKmS * Math.cos((city.latDeg * Math.PI) / 180);
    }

    function syncYearProgress(fracYr) {
      yearProgress = fracYr;
      if (yearSlider) yearSlider.value = String(fracYr.toFixed(3));
      if (yearReadout) yearReadout.textContent = "Day " + Math.round(fracYr * 365);
    }

    function updateControlsUI() {
      const activeIdx = clamp(Math.round(zoomZ), 0, 6);
      const activeTier = TIERS[activeIdx];
      if (zoomSlider) zoomSlider.value = String(zoomZ.toFixed(2));
      if (zoomReadout) {
        const rateLabel =
          activeIdx === 1 && autoTime && speedMult === 1
            ? "~1.5 hr/s (1 day / 16 s)"
            : formatTimeRate(getEffectiveYrPerSec());
        zoomReadout.textContent = activeTier.name + " · " + rateLabel;
      }
      if (btnPlay) {
        btnPlay.textContent = playing ? "Pause" : "Play";
        btnPlay.setAttribute("aria-pressed", String(playing));
      }
      if (btnDive) btnDive.disabled = zoomZ <= 0.01;
      if (btnPull) btnPull.disabled = zoomZ >= 5.99;
      if (tierBar) {
        const btns = tierBar.querySelectorAll("button[data-tier]");
        btns.forEach((b) => {
          const idx = Number(b.getAttribute("data-tier"));
          const active = idx === activeIdx;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      }
    }

    function renderEpochTable() {
      if (!epochBody) return;
      epochBody.innerHTML = "";
      TIERS.forEach((t) => {
        const rate = yearsPerSecondForZoom(t.index);
        const tr = document.createElement("tr");
        const cells = [
          t.name,
          t.spanLabel,
          t.index === 1 ? "~1.5 hr/s · 1 day / 16 s" : formatTimeRate(rate),
          formatDurationSeconds(1 / rate),
          formatDurationSeconds(GALACTIC_ORBIT_YEARS / rate),
          formatDurationSeconds(LOCAL_GROUP_TRANSIT_YEARS / rate),
        ];
        cells.forEach((val, idx) => {
          const td = document.createElement(idx === 0 ? "th" : "td");
          if (idx === 0) td.scope = "row";
          if (idx >= 2) td.className = "num";
          td.textContent = val;
          tr.appendChild(td);
        });
        epochBody.appendChild(tr);
      });
    }

    function renderTelemetryTable() {
      if (!telemetryBody) return;
      const spinKmS = getEarthSpinKmS();
      const entries = [
        {
          tier: "Tier 0–1",
          motion: "Earth Rotation (" + city.latDeg.toFixed(2) + "°)",
          kmS: spinKmS,
          frame: city.name + " · 23.44° axial obliquity",
        },
        {
          tier: "Tier 2",
          motion: "Moon Braided Orbit",
          kmS: ASTRO.moonOrbitKmS,
          frame: "Around moving Earth · 5.14° inclination · 27.32 d",
        },
        {
          tier: "Tier 3",
          motion: "Earth Solar Helix",
          kmS: ASTRO.earthOrbitKmS,
          frame: "Around moving Sun · 60.2° to Galactic plane · 1 yr",
        },
        {
          tier: "Tier 4–5",
          motion: "Solar System Galactic Helix",
          kmS: ASTRO.sunGalacticKmS,
          frame: "Around Milky Way center · ~230 Myr galactic year",
        },
        {
          tier: "Tier 6",
          motion: "Milky Way in Local Group",
          kmS: ASTRO.mwLocalGroupKmS,
          frame: "MW–M31 mutual approach toward Local Group barycenter",
        },
        {
          tier: "Tier 6",
          motion: "Local Group vs. CMB Rest Frame",
          kmS: ASTRO.lgCmbKmS,
          frame: "Laniakea / CMB dipole bulk flow",
        },
        {
          tier: "Net (Measured)",
          motion: "Solar System vs. CMB Rest Frame",
          kmS: ASTRO.sunCmbKmS,
          frame: "Observed 3D vector sum (Planck 2018 CMB dipole)",
        },
      ];
      telemetryBody.innerHTML = "";
      entries.forEach((e) => {
        const dist1Yr = e.kmS * SECONDS_PER_YEAR;
        const dist1Gal = e.kmS * SECONDS_PER_YEAR * GALACTIC_ORBIT_YEARS;
        const tr = document.createElement("tr");
        const cells = [
          e.tier,
          e.motion,
          e.kmS.toFixed(e.kmS < 1 ? 3 : 2) + " km/s",
          Math.round(e.kmS * KM_S_TO_MPH).toLocaleString("en-US") + " mph",
          formatSciKm(dist1Yr),
          formatAu(dist1Yr),
          formatAu(dist1Gal),
          e.frame,
        ];
        cells.forEach((val, idx) => {
          const td = document.createElement(idx === 0 ? "th" : "td");
          if (idx === 0) td.scope = "row";
          if (idx >= 2 && idx <= 6) td.className = "num";
          td.textContent = val;
          tr.appendChild(td);
        });
        telemetryBody.appendChild(tr);
      });
    }

    function jumpToZoom(zVal) {
      const clamped = clamp(zVal, 0, 6);
      zoomZ = Number(clamped.toFixed(2));
      targetZRef.current = zoomZ;
      updateControlsUI();
    }

    function resetAngle() {
      camRef.current.yaw = -0.45;
      camRef.current.pitch = 0.42;
    }

    if (tierBar) {
      tierBar.innerHTML = "";
      TIERS.forEach((t) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tier-btn";
        btn.setAttribute("data-tier", String(t.index));
        btn.textContent = t.shortName;
        btn.title = t.name + " (" + t.spanLabel + ")";
        btn.addEventListener("click", () => jumpToZoom(t.index));
        tierBar.appendChild(btn);
      });
    }

    if (speedSelect) {
      speedSelect.innerHTML = "";
      SPEED_MULTIPLIERS.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.value;
        opt.textContent = m.label;
        if (m.value === "1") opt.selected = true;
        speedSelect.appendChild(opt);
      });
      speedSelect.addEventListener("change", () => {
        speedMult = Number(speedSelect.value) || 1;
        speedMultRef.current = speedMult;
        updateControlsUI();
      });
    }

    if (citySelect) {
      citySelect.innerHTML = "";
      CITY_PRESETS.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name + " (" + c.latDeg.toFixed(1) + "°)";
        if (c.id === city.id) opt.selected = true;
        citySelect.appendChild(opt);
      });
      citySelect.addEventListener("change", () => {
        city = CITY_PRESETS.find((c) => c.id === citySelect.value) || CITY_PRESETS[0];
        cityRef.current = city;
        renderTelemetryTable();
      });
    }

    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        playing = !playing;
        playingRef.current = playing;
        updateControlsUI();
      });
    }
    if (btnDive) btnDive.addEventListener("click", () => jumpToZoom(zoomZ - 1));
    if (btnPull) btnPull.addEventListener("click", () => jumpToZoom(zoomZ + 1));
    if (btnReset) btnReset.addEventListener("click", resetAngle);
    if (zoomSlider) {
      zoomSlider.addEventListener("input", () => jumpToZoom(parseFloat(zoomSlider.value)));
    }
    if (autoTimeCheck) {
      autoTimeCheck.checked = autoTime;
      autoTimeCheck.addEventListener("change", () => {
        autoTime = autoTimeCheck.checked;
        autoTimeRef.current = autoTime;
        updateControlsUI();
      });
    }
    if (yearSlider) {
      yearSlider.addEventListener("input", () => {
        const v = clamp(parseFloat(yearSlider.value), 0, 1);
        const baseYear = Math.floor(simYearsRef.current);
        simYearsRef.current = baseYear + v;
        syncYearProgress(v);
      });
    }

    document.querySelectorAll("input[data-flag]").forEach((input) => {
      const key = input.getAttribute("data-flag");
      if (key && key in flags) {
        input.checked = Boolean(flags[key]);
        input.addEventListener("change", () => {
          flags[key] = input.checked;
        });
      }
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const step = e.deltaY > 0 ? 0.14 : -0.14;
        jumpToZoom(targetZRef.current + step);
      },
      { passive: false }
    );

    const activePointers = new Map();
    let lastPinchDist = null;

    canvas.addEventListener("pointerdown", (e) => {
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        camRef.current.dragging = true;
        camRef.current.lastX = e.clientX;
        camRef.current.lastY = e.clientY;
        lastPinchDist = null;
      } else if (activePointers.size === 2) {
        camRef.current.dragging = false;
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist !== null && Math.abs(dist - lastPinchDist) > 1) {
          jumpToZoom(targetZRef.current + (lastPinchDist - dist) * 0.008);
        }
        lastPinchDist = dist;
        return;
      }
      if (!camRef.current.dragging) return;
      const dx = e.clientX - camRef.current.lastX;
      const dy = e.clientY - camRef.current.lastY;
      camRef.current.lastX = e.clientX;
      camRef.current.lastY = e.clientY;
      camRef.current.yaw += dx * 0.0068;
      camRef.current.pitch = clamp(camRef.current.pitch + dy * 0.0068, -1.28, 1.28);
    });

    const endPointer = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = null;
      if (activePointers.size === 0) camRef.current.dragging = false;
    };
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("pointerleave", endPointer);
    canvas.addEventListener("dblclick", resetAngle);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.floor(rect.width));
      const h = w < 600 ? 460 : 600;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      container.style.height = h + "px";
    };

    resize();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(resize);
      ro.observe(container);
    } else {
      window.addEventListener("resize", resize);
    }

function renderFrame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const zoomLerp = 1 - Math.exp(-dt * 8.5);
    smoothZRef.current += (targetZRef.current - smoothZRef.current) * zoomLerp;
    const z = smoothZRef.current;
    const mult = speedMultRef.current;
    const yrPerSec = (autoTimeRef.current ? yearsPerSecondForZoom(z) : 45 / 365.256) * mult;
    if (playingRef.current) {
        simYearsRef.current += dt * yrPerSec;
        animPhaseRef.current += dt * 0.42 * mult;
        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.12) {
            uiSyncAccum = 0;
            const fracYr = (simYearsRef.current % 1 + 1) % 1;
            syncYearProgress(fracYr);
        }
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    ctx.save();
    ctx.scale(dpr, dpr);
    const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.48, 24, width * 0.5, height * 0.5, Math.max(width, height) * 0.78);
    bgGrad.addColorStop(0, z < 1.5 ? "#0b1930" : z < 4.2 ? "#0a1226" : "#0b0e20");
    bgGrad.addColorStop(0.55, "#050914");
    bgGrad.addColorStop(1, "#02040a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
    const { yaw, pitch } = camRef.current;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const fov = Math.min(width, height) * 0.94;
    const camDist = 360;
    const project = (p, tierZoomScale)=>{
        const sx0 = p.x * tierZoomScale;
        const sy0 = p.y * tierZoomScale;
        const sz0 = p.z * tierZoomScale;
        const rx = sx0 * cosY - sz0 * sinY;
        const rz0 = sx0 * sinY + sz0 * cosY;
        const ry = sy0 * cosP - rz0 * sinP;
        const rz = sy0 * sinP + rz0 * cosP + camDist;
        if (rz < 12) return null;
        const scale = fov / rz;
        return {
            sx: width * 0.5 + rx * scale,
            sy: height * 0.5 - ry * scale,
            depth: rz,
            scale
        };
    };
    const drawArrow = (from, delta, tierScale, color, label, alpha)=>{
        const p0 = project(from, tierScale);
        const p1 = project({
            x: from.x + delta.x,
            y: from.y + delta.y,
            z: from.z + delta.z
        }, tierScale);
        if (!p0 || !p1) return;
        const dx = p1.sx - p0.sx;
        const dy = p1.sy - p0.sy;
        if (Math.hypot(dx, dy) < 5) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();
        const ang = Math.atan2(dy, dx);
        const ah = 7;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p1.sx - ah * Math.cos(ang - 0.45), p1.sy - ah * Math.sin(ang - 0.45));
        ctx.lineTo(p1.sx - ah * Math.cos(ang + 0.45), p1.sy - ah * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();
        if (flagsRef.current.labels && label) {
            ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
            ctx.fillText(label, p1.sx + 5, p1.sy + 3);
        }
        ctx.restore();
    };
    const drawSkyPin = (dir, label, distText, color, discR, alpha, opts)=>{
        const mag = Math.hypot(dir.x, dir.y, dir.z) || 1;
        const ux = dir.x / mag;
        const uy = dir.y / mag;
        const uz = dir.z / mag;
        const rx = ux * cosY - uz * sinY;
        const rz0 = ux * sinY + uz * cosY;
        const ry = uy * cosP - rz0 * sinP;
        const rz = uy * sinP + rz0 * cosP;
        const padX = 34;
        const padTop = 114;
        const padBottom = 42;
        const cx = width * 0.5;
        const cy = height * 0.5;
        let sx = cx;
        let sy = cy;
        let clamped = false;
        if (rz > 0.12) {
            const skyScale = fov / rz;
            sx = cx + rx * skyScale * 0.62;
            sy = cy - ry * skyScale * 0.62;
            if (sx < padX || sx > width - padX || sy < padTop || sy > height - padBottom) {
                clamped = true;
            }
        } else {
            clamped = true;
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        if (!clamped) {
            if (opts?.rayToCenter) {
                const rayGrad = ctx.createLinearGradient(sx, sy, cx, cy);
                rayGrad.addColorStop(0, color);
                rayGrad.addColorStop(1, "rgba(255,255,255,0)");
                ctx.strokeStyle = rayGrad;
                ctx.globalAlpha = alpha * 0.24;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([
                    5,
                    5
                ]);
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(cx, cy);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.globalAlpha = alpha;
            }
            if (opts?.glow) {
                const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, discR * 4.2);
                g.addColorStop(0, color);
                g.addColorStop(1, "rgba(0,0,0,0)");
                ctx.globalAlpha = alpha * 0.52;
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(sx, sy, discR * 4.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = alpha;
            }
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(sx, sy, discR, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(248, 250, 252, 0.7)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(sx, sy, discR + 3, 0, Math.PI * 2);
            ctx.stroke();
            if (flagsRef.current.labels) {
                const txt = distText ? label + " (" + distText + ")" : label;
                ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                const tw = ctx.measureText(txt).width;
                const lx = sx + discR + 7 + tw > width - 14 ? sx - discR - 7 - tw : sx + discR + 7;
                ctx.fillStyle = color;
                ctx.fillText(txt, lx, sy + 3);
            }
        } else {
            const dx = rx;
            const dy = -ry;
            const len = Math.hypot(dx, dy) || 1;
            const nx = dx / len;
            const ny = dy / len;
            const maxX = width * 0.5 - padX;
            const maxYTop = cy - padTop;
            const maxYBot = height - padBottom - cy;
            const tx = Math.abs(nx) > 1e-4 ? maxX / Math.abs(nx) : 1e6;
            const ty = ny < -1e-4 ? maxYTop / -ny : ny > 1e-4 ? maxYBot / ny : 1e6;
            const tEdge = Math.min(tx, ty);
            const ex = clamp(cx + nx * tEdge, padX, width - padX);
            const ey = clamp(cy + ny * tEdge, padTop, height - padBottom);
            const ang = Math.atan2(ny, nx);
            ctx.fillStyle = color;
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(ex + Math.cos(ang) * 7, ey + Math.sin(ang) * 7);
            ctx.lineTo(ex + Math.cos(ang + 2.4) * 6, ey + Math.sin(ang + 2.4) * 6);
            ctx.lineTo(ex + Math.cos(ang - 2.4) * 6, ey + Math.sin(ang - 2.4) * 6);
            ctx.closePath();
            ctx.fill();
            if (flagsRef.current.labels) {
                const txt = distText ? label + " · " + distText : label;
                ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
                const tw = ctx.measureText(txt).width;
                const lx = ex + 10 + tw > width - 12 ? ex - tw - 10 : ex + 10;
                const ly = ey < padTop + 12 ? ey + 14 : ey + 3;
                ctx.fillStyle = "rgba(10, 15, 30, 0.72)";
                ctx.fillRect(lx - 4, ly - 10, tw + 8, 14);
                ctx.fillStyle = color;
                ctx.fillText(txt, lx, ly);
            }
        }
        ctx.restore();
    };
    const DIR_GALACTIC_CENTER = {
        x: -0.62,
        y: -0.24,
        z: 0.75
    };
    const DIR_SOLAR_APEX = {
        x: 0.85,
        y: 0.16,
        z: -0.50
    };
    const DIR_ANDROMEDA = {
        x: 0.76,
        y: 0.22,
        z: -0.61
    };
    const DIR_LOCAL_GROUP_ORIGIN = {
        x: 0.66,
        y: 0.25,
        z: -0.71
    };
    const DIR_VIRGO_CMB = {
        x: -0.71,
        y: 0.38,
        z: -0.59
    };
    for(let i = 0; i < catalog.bgStars.length; i++){
        const st = catalog.bgStars[i];
        const pr = project(st, 1);
        if (!pr) continue;
        if (pr.sx < -4 || pr.sx > width + 4 || pr.sy < -4 || pr.sy > height + 4) continue;
        ctx.fillStyle = "rgba(226, 232, 240, " + st.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, st.size, 0, Math.PI * 2);
        ctx.fill();
    }
    const curFlags = flagsRef.current;
    const curCity = cityRef.current;
    const phase = animPhaseRef.current;
    const simYr = simYearsRef.current;
    const w6 = tierWeight(z, 6);
    if (w6 > 0.01) {
        const s6 = Math.pow(2.1, 6 - z);
        ctx.save();
        ctx.globalAlpha = w6;
        const cosmicT = phase * 0.22 % 2.2 - 1.1;
        const expandFactor = curFlags.hubbleExpansion ? 1.0 + (cosmicT + 1.1) * 0.14 : 1.0;
        const oPr = project({
            x: 0,
            y: 0,
            z: 0
        }, s6);
        if (oPr) {
            const axes = [
                {
                    end: {
                        x: 34,
                        y: 0,
                        z: 0
                    },
                    color: "rgba(248, 113, 113, 0.5)"
                },
                {
                    end: {
                        x: 0,
                        y: 34,
                        z: 0
                    },
                    color: "rgba(74, 222, 128, 0.5)"
                },
                {
                    end: {
                        x: 0,
                        y: 0,
                        z: 34
                    },
                    color: "rgba(96, 165, 250, 0.5)"
                }
            ];
            for (const ax of axes){
                const ep = project(ax.end, s6);
                if (!ep) continue;
                ctx.strokeStyle = ax.color;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(oPr.sx, oPr.sy);
                ctx.lineTo(ep.sx, ep.sy);
                ctx.stroke();
            }
            ctx.strokeStyle = "rgba(248, 250, 252, 0.85)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(oPr.sx, oPr.sy, 5.5, 0, Math.PI * 2);
            ctx.stroke();
            if (curFlags.labels) {
                ctx.fillStyle = "#f8fafc";
                ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("LOCAL GROUP ORIGIN (0,0,0)", oPr.sx + 9, oPr.sy - 6);
            }
        }
        for(let i = 0; i < catalog.fieldGalaxies.length; i++){
            const g = catalog.fieldGalaxies[i];
            const pCur = {
                x: g.base.x * expandFactor + g.peculiar.x * cosmicT,
                y: g.base.y * expandFactor + g.peculiar.y * cosmicT,
                z: g.base.z * expandFactor + g.peculiar.z * cosmicT
            };
            const pPrev = {
                x: g.base.x * Math.max(0.92, expandFactor - 0.08) + g.peculiar.x * (cosmicT - 0.25),
                y: g.base.y * Math.max(0.92, expandFactor - 0.08) + g.peculiar.y * (cosmicT - 0.25),
                z: g.base.z * Math.max(0.92, expandFactor - 0.08) + g.peculiar.z * (cosmicT - 0.25)
            };
            const pr = project(pCur, s6);
            const prPrev = project(pPrev, s6);
            if (!pr) continue;
            const depthA = clamp(320 / pr.depth, 0.16, 0.82);
            if (curFlags.trails && prPrev) {
                ctx.strokeStyle = "rgba(129, 140, 248, " + (depthA * 0.45).toFixed(2) + ")";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(prPrev.sx, prPrev.sy);
                ctx.lineTo(pr.sx, pr.sy);
                ctx.stroke();
            }
            ctx.fillStyle = g.color;
            ctx.globalAlpha = w6 * depthA;
            ctx.beginPath();
            ctx.ellipse(pr.sx, pr.sy, g.size * 1.4, g.size * 0.7, i * 0.7, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = w6;
        const mwDrift = curFlags.stackParentMotion ? 1 : 0;
        const mwPos = {
            x: -24 + cosmicT * 28 * mwDrift,
            y: -8 + Math.sin(cosmicT * 1.5) * 8 * mwDrift,
            z: 18 - cosmicT * 22 * mwDrift
        };
        if (curFlags.trails) {
            ctx.strokeStyle = "rgba(196, 181, 253, 0.65)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            for(let k = 0; k <= 24; k++){
                const tk = cosmicT - 0.65 + k / 24 * 0.65;
                const pt = {
                    x: -24 + tk * 28 * mwDrift,
                    y: -8 + Math.sin(tk * 1.5) * 8 * mwDrift,
                    z: 18 - tk * 22 * mwDrift
                };
                const pr = project(pt, s6);
                if (!pr) continue;
                if (k === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
        }
        const mwPr = project(mwPos, s6);
        if (mwPr) {
            const glow = ctx.createRadialGradient(mwPr.sx, mwPr.sy, 0, mwPr.sx, mwPr.sy, 22);
            glow.addColorStop(0, "rgba(196, 181, 253, 0.75)");
            glow.addColorStop(1, "rgba(196, 181, 253, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(mwPr.sx, mwPr.sy, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#f5f3ff";
            ctx.beginPath();
            ctx.ellipse(mwPr.sx, mwPr.sy, 9.5, 4.2, -0.35, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#ddd6fe";
                ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("MILKY WAY (YOU)", mwPr.sx + 13, mwPr.sy + 4);
            }
        }
        for(let i = 0; i < NAMED_GALAXIES.length; i++){
            const ng = NAMED_GALAXIES[i];
            const exp = ng.bound ? 1.0 : expandFactor;
            const pCur = {
                x: ng.pos0.x * exp + ng.vel.x * cosmicT,
                y: ng.pos0.y * exp + ng.vel.y * cosmicT,
                z: ng.pos0.z * exp + ng.vel.z * cosmicT
            };
            const pPrev = {
                x: ng.pos0.x * (ng.bound ? 1.0 : Math.max(0.92, exp - 0.08)) + ng.vel.x * (cosmicT - 0.45),
                y: ng.pos0.y * (ng.bound ? 1.0 : Math.max(0.92, exp - 0.08)) + ng.vel.y * (cosmicT - 0.45),
                z: ng.pos0.z * (ng.bound ? 1.0 : Math.max(0.92, exp - 0.08)) + ng.vel.z * (cosmicT - 0.45)
            };
            const pr = project(pCur, s6);
            const prPrev = project(pPrev, s6);
            if (!pr) continue;
            if (curFlags.trails && prPrev) {
                ctx.strokeStyle = ng.bound ? "rgba(224, 231, 255, 0.55)" : "rgba(129, 140, 248, 0.45)";
                ctx.lineWidth = ng.bound ? 1.5 : 1.1;
                ctx.beginPath();
                ctx.moveTo(prPrev.sx, prPrev.sy);
                ctx.lineTo(pr.sx, pr.sy);
                ctx.stroke();
            }
            ctx.fillStyle = ng.color;
            ctx.beginPath();
            ctx.ellipse(pr.sx, pr.sy, ng.size, ng.size * 0.45, i * 0.6 + 0.3, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels && pr.depth < 720) {
                ctx.fillStyle = ng.bound ? "#e2e8f0" : "#a5b4fc";
                ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText(ng.name, pr.sx + ng.size + 5, pr.sy + 3);
            }
        }
        if (curFlags.velocityVectors) {
            drawArrow(mwPos, {
                x: 34,
                y: 10,
                z: -26
            }, s6, "#c4b5fd", "v_MW (~110 km/s → M31)", w6);
            if (curFlags.hubbleExpansion) {
                drawArrow({
                    x: 0,
                    y: 0,
                    z: 0
                }, {
                    x: 56,
                    y: 18,
                    z: 32
                }, s6, "#818cf8", "v_LG vs CMB (~620 km/s)", w6);
            }
        }
        ctx.restore();
    }
    const w5 = tierWeight(z, 5);
    if (w5 > 0.01) {
        const s5 = Math.pow(2.1, 5 - z);
        ctx.save();
        ctx.globalAlpha = w5;
        const galTime = phase * 0.85;
        const driftOn = curFlags.stackParentMotion ? 1 : 0;
        const coreDrift = (t)=>{
            const tc = t * 0.35 % 2.0 - 1.0;
            return {
                x: tc * 42 * driftOn,
                y: tc * 14 * driftOn,
                z: -tc * 28 * driftOn
            };
        };
        const coreNow = coreDrift(galTime);
        const corePr = project(coreNow, s5);
        if (corePr) {
            const cg = ctx.createRadialGradient(corePr.sx, corePr.sy, 0, corePr.sx, corePr.sy, 38);
            cg.addColorStop(0, "rgba(254, 240, 138, 0.85)");
            cg.addColorStop(0.35, "rgba(196, 181, 253, 0.32)");
            cg.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(corePr.sx, corePr.sy, 38, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#fef08a";
                ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("GALACTIC CENTER (Sgr A*)", corePr.sx + 10, corePr.sy - 8);
            }
        }
        for(let i = 0; i < catalog.mwStars.length; i++){
            const st = catalog.mwStars[i];
            const posAt = (t)=>{
                const c = coreDrift(t);
                const a = st.angle0 + t * st.omega;
                const local = rotX({
                    x: Math.cos(a) * st.r,
                    y: Math.sin(t * st.bobFreq + st.bobPhase) * st.bobAmp,
                    z: Math.sin(a) * st.r
                }, 0.28);
                return {
                    x: c.x + local.x,
                    y: c.y + local.y,
                    z: c.z + local.z
                };
            };
            const pNow = posAt(galTime);
            const prNow = project(pNow, s5);
            if (!prNow) continue;
            if (curFlags.trails) {
                const pPrev = posAt(galTime - 0.16);
                const prPrev = project(pPrev, s5);
                if (prPrev) {
                    ctx.strokeStyle = "rgba(186, 230, 253, 0.24)";
                    ctx.lineWidth = 0.9;
                    ctx.beginPath();
                    ctx.moveTo(prPrev.sx, prPrev.sy);
                    ctx.lineTo(prNow.sx, prNow.sy);
                    ctx.stroke();
                }
            }
            ctx.fillStyle = st.color;
            ctx.beginPath();
            ctx.arc(prNow.sx, prNow.sy, st.size, 0, Math.PI * 2);
            ctx.fill();
        }
        const sunGalAt = (t)=>{
            const c = coreDrift(t);
            const a = 0.6 + t * 1.15;
            const local = rotX({
                x: Math.cos(a) * 66,
                y: Math.sin(t * 2.4) * 9,
                z: Math.sin(a) * 66
            }, 0.28);
            return {
                x: c.x + local.x,
                y: c.y + local.y,
                z: c.z + local.z
            };
        };
        if (curFlags.trails) {
            ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for(let k = 0; k <= 48; k++){
                const pt = sunGalAt(galTime - 1.15 + k / 48 * 1.15);
                const pr = project(pt, s5);
                if (!pr) continue;
                if (k === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
        }
        const sunNow = sunGalAt(galTime);
        const sunPr = project(sunNow, s5);
        if (sunPr) {
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(sunPr.sx, sunPr.sy, 4.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(52, 211, 153, 0.9)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(sunPr.sx, sunPr.sy, 9.5, 0, Math.PI * 2);
            ctx.stroke();
            if (curFlags.labels) {
                ctx.fillStyle = "#fde68a";
                ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("SOLAR SYSTEM (ORION SPUR · ~230 km/s)", sunPr.sx + 12, sunPr.sy + 4);
            }
        }
        if (curFlags.velocityVectors) {
            const sunNext = sunGalAt(galTime + 0.08);
            drawArrow(sunNow, {
                x: (sunNext.x - sunNow.x) * 4.5,
                y: (sunNext.y - sunNow.y) * 4.5,
                z: (sunNext.z - sunNow.z) * 4.5
            }, s5, "#fbbf24", "v_Sun (~230 km/s)", w5);
        }
        if (curFlags.parentSkyAnchors) {
            drawSkyPin(DIR_ANDROMEDA, "Andromeda (M31)", "2.54 Mly", "#c7d2fe", 4.5, w5 * 0.9, {
                glow: true
            });
            drawSkyPin(DIR_LOCAL_GROUP_ORIGIN, "Local Group Origin", "~1.3 Mly", "#e2e8f0", 3.5, w5 * 0.85);
            drawSkyPin(DIR_VIRGO_CMB, "Virgo / CMB Dipole", "~620 km/s", "#818cf8", 3.5, w5 * 0.8);
        }
        ctx.restore();
    }
    const w4 = tierWeight(z, 4);
    if (w4 > 0.01) {
        const s4 = Math.pow(2.1, 4 - z);
        ctx.save();
        ctx.globalAlpha = w4;
        const starT = phase * 0.45 % 2.4 - 1.2;
        const sunVel = curFlags.stackParentMotion ? {
            x: 26,
            y: 10,
            z: -18
        } : {
            x: 0,
            y: 0,
            z: 0
        };
        for(let i = 0; i < catalog.localFieldStars.length; i++){
            const fs = catalog.localFieldStars[i];
            const pCur = {
                x: fs.pos0.x + (fs.vel.x - sunVel.x * 0.3) * starT,
                y: fs.pos0.y + (fs.vel.y - sunVel.y * 0.3) * starT,
                z: fs.pos0.z + (fs.vel.z - sunVel.z * 0.3) * starT
            };
            const pPrev = {
                x: fs.pos0.x + (fs.vel.x - sunVel.x * 0.3) * (starT - 0.38),
                y: fs.pos0.y + (fs.vel.y - sunVel.y * 0.3) * (starT - 0.38),
                z: fs.pos0.z + (fs.vel.z - sunVel.z * 0.3) * (starT - 0.38)
            };
            const pr = project(pCur, s4);
            const prPrev = project(pPrev, s4);
            if (!pr) continue;
            if (curFlags.trails && prPrev) {
                ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(prPrev.sx, prPrev.sy);
                ctx.lineTo(pr.sx, pr.sy);
                ctx.stroke();
            }
            ctx.fillStyle = fs.color;
            ctx.beginPath();
            ctx.arc(pr.sx, pr.sy, fs.size, 0, Math.PI * 2);
            ctx.fill();
        }
        for(let i = 0; i < NEARBY_STARS.length; i++){
            const ns = NEARBY_STARS[i];
            const pCur = {
                x: ns.pos0.x + ns.vel.x * starT,
                y: ns.pos0.y + ns.vel.y * starT,
                z: ns.pos0.z + ns.vel.z * starT
            };
            const pPrev = {
                x: ns.pos0.x + ns.vel.x * (starT - 0.55),
                y: ns.pos0.y + ns.vel.y * (starT - 0.55),
                z: ns.pos0.z + ns.vel.z * (starT - 0.55)
            };
            const pr = project(pCur, s4);
            const prPrev = project(pPrev, s4);
            if (!pr) continue;
            if (curFlags.trails && prPrev) {
                ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(prPrev.sx, prPrev.sy);
                ctx.lineTo(pr.sx, pr.sy);
                ctx.stroke();
            }
            ctx.fillStyle = ns.color;
            ctx.beginPath();
            ctx.arc(pr.sx, pr.sy, 3.2, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#e2e8f0";
                ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText(ns.name + " (" + ns.distLy + ")", pr.sx + 7, pr.sy + 3);
            }
        }
        const sunNow = {
            x: sunVel.x * starT,
            y: sunVel.y * starT,
            z: sunVel.z * starT
        };
        const sunPrev = {
            x: sunVel.x * (starT - 0.7),
            y: sunVel.y * (starT - 0.7),
            z: sunVel.z * (starT - 0.7)
        };
        const sPr = project(sunNow, s4);
        const sPrevPr = project(sunPrev, s4);
        if (curFlags.trails && sPr && sPrevPr) {
            ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(sPrevPr.sx, sPrevPr.sy);
            ctx.lineTo(sPr.sx, sPr.sy);
            ctx.stroke();
        }
        if (sPr) {
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(sPr.sx, sPr.sy, 5.2, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#fde68a";
                ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("SUN (YOU)", sPr.sx + 10, sPr.sy + 4);
            }
        }
        if (curFlags.velocityVectors) {
            drawArrow(sunNow, {
                x: 42,
                y: 16,
                z: -28
            }, s4, "#fbbf24", "Solar Apex (~230 km/s Galactic)", w4);
        }
        if (curFlags.parentSkyAnchors) {
            drawSkyPin(DIR_GALACTIC_CENTER, "Galactic Center (Sgr A*)", "26,670 ly", "#fde68a", 5.5, w4 * 0.92, {
                glow: true
            });
            drawSkyPin(DIR_ANDROMEDA, "Andromeda (M31)", "2.54 Mly", "#c7d2fe", 3.5, w4 * 0.8);
            drawSkyPin(DIR_LOCAL_GROUP_ORIGIN, "Local Group Origin", "~1.3 Mly", "#cbd5e1", 3.0, w4 * 0.78);
        }
        ctx.restore();
    }
    const w3 = tierWeight(z, 3);
    if (w3 > 0.01) {
        const s3 = Math.pow(2.1, 3 - z);
        ctx.save();
        ctx.globalAlpha = w3;
        const tSys = simYr;
        const driftOn = curFlags.stackParentMotion ? 1 : 0;
        const eclipticTilt = 60.2 * Math.PI / 180;
        const sunTravelPerYr = 68 * driftOn;
        const sunAt = (t)=>{
            const dtYr = t - tSys;
            return {
                x: dtYr * sunTravelPerYr * 0.85,
                y: dtYr * sunTravelPerYr * 0.16,
                z: -dtYr * sunTravelPerYr * 0.5
            };
        };
        const planetAt = (pIdx, t)=>{
            const pl = PLANETS[pIdx];
            const s = sunAt(t);
            const visualPeriod = Math.pow(pl.periodYr, 0.55);
            const ang = pl.phase0 + t / visualPeriod * Math.PI * 2;
            const local = rotY(rotX({
                x: Math.cos(ang) * pl.orbitR,
                y: Math.sin(ang) * pl.orbitR,
                z: 0
            }, eclipticTilt), 0.3);
            return {
                x: s.x + local.x,
                y: s.y + local.y,
                z: s.z + local.z
            };
        };
        if (curFlags.trails && driftOn) {
            const p0 = project(sunAt(tSys - 1.6), s3);
            const p1 = project(sunAt(tSys + 0.35), s3);
            if (p0 && p1) {
                ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p0.sx, p0.sy);
                ctx.lineTo(p1.sx, p1.sy);
                ctx.stroke();
            }
        }
        for(let pi = 0; pi < PLANETS.length; pi++){
            const pl = PLANETS[pi];
            const isEarth = pl.name === "Earth";
            const spanYr = isEarth ? 1.0 : 1.35;
            const segs = isEarth ? 90 : 48;
            if (curFlags.trails) {
                for(let k = 1; k <= segs; k++){
                    const f0 = (k - 1) / segs;
                    const f1 = k / segs;
                    const q0 = project(planetAt(pi, tSys - spanYr + f0 * spanYr), s3);
                    const q1 = project(planetAt(pi, tSys - spanYr + f1 * spanYr), s3);
                    if (!q0 || !q1) continue;
                    const a = (0.08 + f1 * f1 * (isEarth ? 0.9 : 0.5)) * w3;
                    ctx.strokeStyle = "rgba(" + pl.rgb + ", " + a.toFixed(3) + ")";
                    ctx.lineWidth = isEarth ? 2.6 : 1.25;
                    ctx.beginPath();
                    ctx.moveTo(q0.sx, q0.sy);
                    ctx.lineTo(q1.sx, q1.sy);
                    ctx.stroke();
                }
            }
            const pNow = planetAt(pi, tSys);
            const pr = project(pNow, s3);
            if (!pr) continue;
            if (pl.hasRings) {
                ctx.strokeStyle = "rgba(252, 211, 77, 0.72)";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.ellipse(pr.sx, pr.sy, pl.size * 2.1, pl.size * 0.72, -0.35, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.fillStyle = pl.color;
            ctx.beginPath();
            ctx.arc(pr.sx, pr.sy, pl.size, 0, Math.PI * 2);
            ctx.fill();
            if (isEarth) {
                ctx.strokeStyle = "rgba(52, 211, 153, 0.92)";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(pr.sx, pr.sy, 8.5, 0, Math.PI * 2);
                ctx.stroke();
            }
            if (curFlags.labels) {
                ctx.fillStyle = isEarth ? "#6ee7b7" : "#cbd5e1";
                ctx.font = (isEarth ? "700" : "500") + " 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText(isEarth ? "EARTH (1-YR HELIX)" : pl.name, pr.sx + pl.size + 5, pr.sy + 3);
            }
        }
        const sPr = project(sunAt(tSys), s3);
        if (sPr) {
            const sg = ctx.createRadialGradient(sPr.sx, sPr.sy, 0, sPr.sx, sPr.sy, 22);
            sg.addColorStop(0, "rgba(254, 240, 138, 0.95)");
            sg.addColorStop(0.4, "rgba(251, 191, 36, 0.45)");
            sg.addColorStop(1, "rgba(251, 191, 36, 0)");
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(sPr.sx, sPr.sy, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fef08a";
            ctx.beginPath();
            ctx.arc(sPr.sx, sPr.sy, 6.8, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#fde68a";
                ctx.font = "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("SUN (~230 km/s)", sPr.sx + 11, sPr.sy - 6);
            }
        }
        if (curFlags.velocityVectors) {
            drawArrow(sunAt(tSys), {
                x: 46,
                y: 9,
                z: -27
            }, s3, "#fbbf24", "v_Sun (60.2° to ecliptic)", w3);
        }
        if (curFlags.heliosphereForwardPlane) {
            const sunPosNow = sunAt(tSys);
            const vMag = Math.hypot(0.85, 0.16, -0.5);
            const vx = 0.85 / vMag;
            const vy = 0.16 / vMag;
            const vz = -0.5 / vMag;
            const u1Len = Math.hypot(-vz, 0, vx) || 1;
            const u1x = -vz / u1Len;
            const u1y = 0;
            const u1z = vx / u1Len;
            const u2x = vy * u1z - vz * u1y;
            const u2y = vz * u1x - vx * u1z;
            const u2z = vx * u1y - vy * u1x;
            const helioR = 118;
            ctx.strokeStyle = "rgba(125, 211, 252, 0.34)";
            ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
            ctx.lineWidth = 1.4;
            ctx.setLineDash([
                6,
                4
            ]);
            ctx.beginPath();
            let hStarted = false;
            for(let k = 0; k <= 48; k++){
                const ang = k / 48 * Math.PI * 2;
                const fwd = Math.cos(ang);
                const side = Math.sin(ang);
                const stretch = fwd >= 0 ? 1.0 : 1.32;
                const px = sunPosNow.x + vx * fwd * helioR * stretch + u1x * side * helioR;
                const py = sunPosNow.y + vy * fwd * helioR * stretch + u1y * side * helioR;
                const pz = sunPosNow.z + vz * fwd * helioR * stretch + u1z * side * helioR;
                const pr = project({
                    x: px,
                    y: py,
                    z: pz
                }, s3);
                if (!pr) continue;
                if (!hStarted) {
                    ctx.moveTo(pr.sx, pr.sy);
                    hStarted = true;
                } else {
                    ctx.lineTo(pr.sx, pr.sy);
                }
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
            const nosePr = project({
                x: sunPosNow.x + vx * helioR,
                y: sunPosNow.y + vy * helioR,
                z: sunPosNow.z + vz * helioR
            }, s3);
            if (nosePr && curFlags.labels) {
                ctx.fillStyle = "rgba(125, 211, 252, 0.9)";
                ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("HELIOPAUSE NOSE ~120 AU (Voyager 1: 121.6 AU · V2: 119 AU)", nosePr.sx + 6, nosePr.sy - 4);
            }
            const planeR = 82;
            ctx.strokeStyle = "rgba(251, 191, 36, 0.48)";
            ctx.fillStyle = "rgba(251, 191, 36, 0.08)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            let pStarted = false;
            for(let k = 0; k <= 40; k++){
                const ang = k / 40 * Math.PI * 2;
                const ca = Math.cos(ang) * planeR;
                const sa = Math.sin(ang) * planeR;
                const pr = project({
                    x: sunPosNow.x + u1x * ca + u2x * sa,
                    y: sunPosNow.y + u1y * ca + u2y * sa,
                    z: sunPosNow.z + u1z * ca + u2z * sa
                }, s3);
                if (!pr) continue;
                if (!pStarted) {
                    ctx.moveTo(pr.sx, pr.sy);
                    pStarted = true;
                } else {
                    ctx.lineTo(pr.sx, pr.sy);
                }
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            const planeTopPr = project({
                x: sunPosNow.x + u2x * planeR,
                y: sunPosNow.y + u2y * planeR,
                z: sunPosNow.z + u2z * planeR
            }, s3);
            if (planeTopPr && curFlags.labels) {
                ctx.fillStyle = "#fde68a";
                ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("SUN'S FORWARD PLANE (Ahead ↑ / Behind ↓)", planeTopPr.sx + 6, planeTopPr.sy);
            }
            let aheadCount = 0;
            let earthDotAu = 0;
            for(let pi = 0; pi < PLANETS.length; pi++){
                const pPos = planetAt(pi, tSys);
                const relX = pPos.x - sunPosNow.x;
                const relY = pPos.y - sunPosNow.y;
                const relZ = pPos.z - sunPosNow.z;
                const dotVal = relX * vx + relY * vy + relZ * vz;
                if (dotVal > 0) aheadCount++;
                if (PLANETS[pi].name === "Earth") {
                    earthDotAu = dotVal / PLANETS[pi].orbitR;
                }
            }
            const isAhead = earthDotAu >= 0;
            const badgeX = 14;
            const badgeY = height - 86;
            ctx.fillStyle = "rgba(10, 15, 30, 0.84)";
            ctx.strokeStyle = isAhead ? "rgba(52, 211, 153, 0.6)" : "rgba(251, 191, 36, 0.6)";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, 396, 44, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = isAhead ? "#34d399" : "#fbbf24";
            ctx.font = "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
            ctx.fillText("EARTH IS CURRENTLY " + (isAhead ? "AHEAD OF SUN" : "BEHIND SUN") + " (" + (earthDotAu >= 0 ? "+" : "") + earthDotAu.toFixed(2) + " AU along v_Sun)", badgeX + 10, badgeY + 18);
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
            ctx.fillText(aheadCount + "/8 planets currently AHEAD of Sun's center · all deep inside ~120 AU heliosphere", badgeX + 10, badgeY + 34);
        }
        if (curFlags.parentSkyAnchors) {
            drawSkyPin(DIR_GALACTIC_CENTER, "Galactic Center (Sgr A*)", "26,670 ly", "#fde68a", 6.0, w3 * 0.92, {
                glow: true
            });
            drawSkyPin(DIR_ANDROMEDA, "Andromeda (M31)", "2.54 Mly", "#c7d2fe", 3.5, w3 * 0.8);
            drawSkyPin(DIR_LOCAL_GROUP_ORIGIN, "Local Group Origin", "~1.3 Mly", "#cbd5e1", 3.0, w3 * 0.78);
        }
        ctx.restore();
    }
    const w2 = tierWeight(z, 2);
    if (w2 > 0.01) {
        const s2 = Math.pow(2.1, 2 - z);
        ctx.save();
        ctx.globalAlpha = w2;
        const tDays = simYr * 365.256;
        const driftOn = curFlags.stackParentMotion ? 1 : 0;
        const earthAt = (d)=>{
            const dd = d - tDays;
            return {
                x: dd * 2.1 * driftOn,
                y: Math.sin(dd * 0.03) * 14 * driftOn,
                z: -dd * 0.9 * driftOn
            };
        };
        const moonTilt = 5.14 * Math.PI / 180;
        const moonAt = (d)=>{
            const e = earthAt(d);
            const ang = d / 27.32166 * Math.PI * 2;
            const local = rotX({
                x: Math.cos(ang) * 58,
                y: 0,
                z: Math.sin(ang) * 58
            }, 0.35 + moonTilt);
            return {
                x: e.x + local.x,
                y: e.y + local.y,
                z: e.z + local.z
            };
        };
        if (curFlags.trails) {
            ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for(let k = 0; k <= 50; k++){
                const pr = project(earthAt(tDays - 65 + k / 50 * 65), s2);
                if (!pr) continue;
                if (k === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
            for(let k = 1; k <= 96; k++){
                const f0 = (k - 1) / 96;
                const f1 = k / 96;
                const q0 = project(moonAt(tDays - 65 + f0 * 65), s2);
                const q1 = project(moonAt(tDays - 65 + f1 * 65), s2);
                if (!q0 || !q1) continue;
                ctx.strokeStyle = "rgba(226, 232, 240, " + ((0.12 + f1 * 0.78) * w2).toFixed(3) + ")";
                ctx.lineWidth = 1.9;
                ctx.beginPath();
                ctx.moveTo(q0.sx, q0.sy);
                ctx.lineTo(q1.sx, q1.sy);
                ctx.stroke();
            }
        }
        const eNow = earthAt(tDays);
        const mNow = moonAt(tDays);
        const ePr = project(eNow, s2);
        const mPr = project(mNow, s2);
        if (ePr && mPr) {
            ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
            ctx.setLineDash([
                4,
                4
            ]);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ePr.sx, ePr.sy);
            ctx.lineTo(mPr.sx, mPr.sy);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        if (ePr) {
            const eg = ctx.createRadialGradient(ePr.sx, ePr.sy, 0, ePr.sx, ePr.sy, 26);
            eg.addColorStop(0, "rgba(56, 189, 248, 0.85)");
            eg.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = eg;
            ctx.beginPath();
            ctx.arc(ePr.sx, ePr.sy, 26, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath();
            ctx.arc(ePr.sx, ePr.sy, 9.5, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#7dd3fc";
                ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("EARTH (29.78 km/s)", ePr.sx + 13, ePr.sy - 6);
            }
        }
        if (mPr) {
            ctx.fillStyle = "#e2e8f0";
            ctx.beginPath();
            ctx.arc(mPr.sx, mPr.sy, 4.4, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#f1f5f9";
                ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("MOON (1.02 km/s · 5.14° tilt)", mPr.sx + 9, mPr.sy + 3);
            }
        }
        if (curFlags.velocityVectors) {
            drawArrow(eNow, {
                x: 48,
                y: 8,
                z: -20
            }, s2, "#38bdf8", "v_Earth (29.78 km/s)", w2);
        }
        if (curFlags.parentSkyAnchors) {
            const sunAngle2 = tDays / 365.256 * Math.PI * 2;
            const dirSun2 = {
                x: -Math.cos(sunAngle2 * 0.25 + 0.6) * 0.88,
                y: 0.28,
                z: Math.sin(sunAngle2 * 0.25 + 0.6) * 0.88
            };
            drawSkyPin(dirSun2, "Sun", "1.00 AU · 149.6M km", "#fde047", 6.5, w2 * 0.95, {
                glow: true,
                rayToCenter: true
            });
            drawSkyPin(DIR_GALACTIC_CENTER, "Galactic Center", "26,670 ly", "#fde68a", 4.5, w2 * 0.85, {
                glow: true
            });
            drawSkyPin(DIR_SOLAR_APEX, "Solar Apex", "~230 km/s", "#fbbf24", 3.2, w2 * 0.8);
        }
        ctx.restore();
    }
    const w1 = tierWeight(z, 1);
    if (w1 > 0.01) {
        const s1 = Math.pow(2.05, 1 - z);
        ctx.save();
        ctx.globalAlpha = w1;
        const earthR = 96;
        const spinAngle = simYr * 365.256 * Math.PI * 2;
        const axialTilt = 23.44 * Math.PI / 180;
        const toEarthWorld = (latDeg, lonDeg, r)=>{
            const p = latLonToVec3(latDeg, lonDeg, r);
            return rotZ(rotY(p, spinAngle), axialTilt);
        };
        const isFrontFacing = (p)=>{
            const sx0 = p.x * s1;
            const sy0 = p.y * s1;
            const sz0 = p.z * s1;
            const rz0 = sx0 * sinY + sz0 * cosY;
            const rzRel = sy0 * sinP + rz0 * cosP;
            const r2 = sx0 * sx0 + sy0 * sy0 + sz0 * sz0;
            return rzRel < -(r2 / camDist);
        };
        const centerPr = project({
            x: 0,
            y: 0,
            z: 0
        }, s1);
        if (centerPr) {
            const screenR = earthR * s1 * centerPr.scale;
            const atmo = ctx.createRadialGradient(centerPr.sx, centerPr.sy, screenR * 0.85, centerPr.sx, centerPr.sy, screenR * 1.18);
            atmo.addColorStop(0, "rgba(56, 189, 248, 0.25)");
            atmo.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = atmo;
            ctx.beginPath();
            ctx.arc(centerPr.sx, centerPr.sy, screenR * 1.18, 0, Math.PI * 2);
            ctx.fill();
            const sphereGrad = ctx.createRadialGradient(centerPr.sx - screenR * 0.35, centerPr.sy - screenR * 0.25, screenR * 0.1, centerPr.sx, centerPr.sy, screenR);
            sphereGrad.addColorStop(0, "#1d4ed8");
            sphereGrad.addColorStop(0.55, "#0f295c");
            sphereGrad.addColorStop(1, "#061129");
            ctx.fillStyle = sphereGrad;
            ctx.beginPath();
            ctx.arc(centerPr.sx, centerPr.sy, screenR, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
            ctx.lineWidth = 1.3;
            ctx.stroke();
        }
        ctx.strokeStyle = "rgba(125, 211, 252, 0.14)";
        ctx.lineWidth = 0.8;
        for(let lat = -60; lat <= 60; lat += 30){
            ctx.beginPath();
            let penDown = false;
            for(let lon = -180; lon <= 180; lon += 10){
                const p = toEarthWorld(lat, lon, earthR + 0.5);
                if (!isFrontFacing(p)) {
                    penDown = false;
                    continue;
                }
                const pr = project(p, s1);
                if (!pr) {
                    penDown = false;
                    continue;
                }
                if (!penDown) {
                    ctx.moveTo(pr.sx, pr.sy);
                    penDown = true;
                } else {
                    ctx.lineTo(pr.sx, pr.sy);
                }
            }
            ctx.stroke();
        }
        ctx.strokeStyle = "rgba(52, 211, 153, 0.82)";
        ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
        ctx.lineWidth = 1.5;
        for(let ci = 0; ci < CONTINENTS.length; ci++){
            const cont = CONTINENTS[ci];
            ctx.beginPath();
            let penDown = false;
            for(let k = 0; k < cont.coords.length; k++){
                const [lat, lon] = cont.coords[k];
                const p = toEarthWorld(lat, lon, earthR + 1.2);
                if (!isFrontFacing(p)) {
                    penDown = false;
                    continue;
                }
                const pr = project(p, s1);
                if (!pr) {
                    penDown = false;
                    continue;
                }
                if (!penDown) {
                    ctx.moveTo(pr.sx, pr.sy);
                    penDown = true;
                } else {
                    ctx.lineTo(pr.sx, pr.sy);
                }
            }
            ctx.stroke();
        }
        const cityWorld = toEarthWorld(curCity.latDeg, curCity.lonDeg, earthR + 2.2);
        if (curFlags.trails) {
            ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            let penDown = false;
            for(let k = 0; k <= 36; k++){
                const p = toEarthWorld(curCity.latDeg, curCity.lonDeg - k * 5, earthR + 2.0);
                if (!isFrontFacing(p)) {
                    penDown = false;
                    continue;
                }
                const pr = project(p, s1);
                if (!pr) {
                    penDown = false;
                    continue;
                }
                if (!penDown) {
                    ctx.moveTo(pr.sx, pr.sy);
                    penDown = true;
                } else {
                    ctx.lineTo(pr.sx, pr.sy);
                }
            }
            ctx.stroke();
        }
        const cityOnFront = isFrontFacing(cityWorld);
        if (cityOnFront) {
            const cPr = project(cityWorld, s1);
            if (cPr) {
                const pulse = 5.5 + Math.sin(now * 0.008) * 2.5;
                ctx.strokeStyle = "#34d399";
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(cPr.sx, cPr.sy, pulse, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = "#6ee7b7";
                ctx.beginPath();
                ctx.arc(cPr.sx, cPr.sy, 3.3, 0, Math.PI * 2);
                ctx.fill();
                if (curFlags.labels) {
                    ctx.fillStyle = "#6ee7b7";
                    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
                    ctx.fillText(curCity.name.toUpperCase(), cPr.sx + 11, cPr.sy - 6);
                }
            }
        } else {
            const cFar = project(cityWorld, s1);
            if (cFar) {
                ctx.save();
                ctx.globalAlpha = w1 * 0.55;
                ctx.strokeStyle = "#6ee7b7";
                ctx.lineWidth = 1.4;
                ctx.setLineDash([
                    3,
                    3
                ]);
                ctx.beginPath();
                ctx.arc(cFar.sx, cFar.sy, 6.5, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = "rgba(110, 231, 183, 0.55)";
                ctx.beginPath();
                ctx.arc(cFar.sx, cFar.sy, 2.2, 0, Math.PI * 2);
                ctx.fill();
                if (curFlags.labels) {
                    ctx.fillStyle = "rgba(167, 243, 208, 0.7)";
                    ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                    ctx.fillText(curCity.name + " (far side)", cFar.sx + 11, cFar.sy - 6);
                }
                ctx.restore();
            }
        }
        if (curFlags.velocityVectors) {
            drawArrow({
                x: 0,
                y: 0,
                z: 0
            }, {
                x: 118,
                y: 32,
                z: -42
            }, s1, "#38bdf8", "v_Earth Solar (29.78 km/s)", w1);
        }
        if (curFlags.parentSkyAnchors) {
            const moonOrbAng = simYr * 13.368 * Math.PI * 2;
            const dirSun1 = {
                x: -0.78,
                y: 0.34,
                z: 0.52
            };
            const dirMoon1 = {
                x: Math.cos(moonOrbAng) * 0.86,
                y: 0.22 + Math.sin(moonOrbAng) * 0.22,
                z: Math.sin(moonOrbAng) * 0.86
            };
            drawSkyPin(dirSun1, "Sun", "1.00 AU", "#fde047", 6.8, w1 * 0.96, {
                glow: true,
                rayToCenter: true
            });
            drawSkyPin(dirMoon1, "Moon", "384,400 km", "#e2e8f0", 4.6, w1 * 0.94, {
                glow: true
            });
            drawSkyPin(DIR_GALACTIC_CENTER, "Galactic Center", "26,670 ly", "#fde68a", 4.0, w1 * 0.82, {
                glow: true
            });
            drawSkyPin(DIR_SOLAR_APEX, "Solar Apex", "~230 km/s", "#fbbf24", 3.0, w1 * 0.78);
        }
        ctx.restore();
    }
    const w0 = tierWeight(z, 0);
    if (w0 > 0.01) {
        const s0 = Math.pow(1.9, -z);
        ctx.save();
        ctx.globalAlpha = w0;
        const sweep = phase * 0.7 % 2 - 1;
        const driftX = curFlags.stackParentMotion ? sweep * 14 : 0;
        ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
        ctx.lineWidth = 1;
        for(let gx = -120; gx <= 120; gx += 24){
            ctx.beginPath();
            for(let gz = -120; gz <= 120; gz += 12){
                const x = gx + driftX;
                const y = -18 - (x * x + gz * gz) * 0.0014;
                const pr = project({
                    x,
                    y,
                    z: gz
                }, s0);
                if (!pr) continue;
                if (gz === -120) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
        }
        for(let gz = -120; gz <= 120; gz += 24){
            ctx.beginPath();
            for(let gx = -120; gx <= 120; gx += 12){
                const x = gx + driftX;
                const y = -18 - (x * x + gz * gz) * 0.0014;
                const pr = project({
                    x,
                    y,
                    z: gz
                }, s0);
                if (!pr) continue;
                if (gx === -120) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
        }
        if (curCity.id === "cathedral-city") {
            ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for(let k = 0; k < SOUTHWEST_COAST.length; k++){
                const [lat, lon] = SOUTHWEST_COAST[k];
                const x = (lon - curCity.lonDeg) * 14 + driftX;
                const gz = -(lat - curCity.latDeg) * 16;
                const y = -17 - (x * x + gz * gz) * 0.0014;
                const pr = project({
                    x,
                    y,
                    z: gz
                }, s0);
                if (!pr) continue;
                if (k === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
        }
        const cityPt = {
            x: driftX,
            y: -16,
            z: 0
        };
        if (curFlags.trails) {
            ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            for(let k = 0; k <= 40; k++){
                const f = k / 40;
                const x = driftX - 95 + f * 95;
                const gz = Math.sin(f * Math.PI * 2 + phase) * 5;
                const y = -16 - (x * x + gz * gz) * 0.0014;
                const pr = project({
                    x,
                    y,
                    z: gz
                }, s0);
                if (!pr) continue;
                if (k === 0) ctx.moveTo(pr.sx, pr.sy);
                else ctx.lineTo(pr.sx, pr.sy);
            }
            ctx.stroke();
        }
        const cPr = project(cityPt, s0);
        if (cPr) {
            const pulse = 8 + Math.sin(now * 0.009) * 3.5;
            ctx.strokeStyle = "rgba(52, 211, 153, 0.95)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cPr.sx, cPr.sy, pulse, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#34d399";
            ctx.beginPath();
            ctx.arc(cPr.sx, cPr.sy, 4.5, 0, Math.PI * 2);
            ctx.fill();
            if (curFlags.labels) {
                ctx.fillStyle = "#6ee7b7";
                ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText("YOU ARE HERE · " + curCity.name, cPr.sx + 14, cPr.sy - 10);
                ctx.fillStyle = "#94a3b8";
                ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillText(curCity.region + " (" + curCity.latDeg.toFixed(2) + "°, " + curCity.lonDeg.toFixed(2) + "°)", cPr.sx + 14, cPr.sy + 5);
            }
        }
        if (curFlags.velocityVectors) {
            const spinKm = ASTRO.earthEqSpinKmS * Math.max(0, Math.cos(curCity.latDeg * Math.PI / 180));
            drawArrow(cityPt, {
                x: 42,
                y: 2,
                z: 0
            }, s0, "#34d399", "1. Spin (" + spinKm.toFixed(3) + " km/s)", w0);
            drawArrow(cityPt, {
                x: 52,
                y: 38,
                z: -26
            }, s0, "#38bdf8", "2. Solar (29.78 km/s)", w0);
            drawArrow(cityPt, {
                x: -34,
                y: 68,
                z: -58
            }, s0, "#fbbf24", "3. Galactic (~230 km/s)", w0);
            drawArrow(cityPt, {
                x: 64,
                y: 54,
                z: 48
            }, s0, "#c4b5fd", "4. Local Group (~110 km/s)", w0);
            drawArrow(cityPt, {
                x: -72,
                y: 84,
                z: 36
            }, s0, "#818cf8", "5. CMB Flow (~620 km/s)", w0);
        }
        if (curFlags.parentSkyAnchors) {
            const skyPhase = simYr * 365.256 * Math.PI * 2;
            const sunSkyDir = {
                x: Math.cos(skyPhase * 0.08 + 0.55) * 0.68,
                y: 0.44 + Math.sin(skyPhase * 0.08 + 0.55) * 0.16,
                z: 0.56
            };
            const moonSkyDir = {
                x: -Math.cos(skyPhase * 0.06 + 0.25) * 0.62,
                y: 0.36 + Math.sin(skyPhase * 0.06 + 0.25) * 0.14,
                z: 0.68
            };
            drawSkyPin(sunSkyDir, "Sun", "1.00 AU", "#fde047", 7.2, w0 * 0.96, {
                glow: true,
                rayToCenter: true
            });
            drawSkyPin(moonSkyDir, "Moon", "384,400 km", "#e2e8f0", 5.0, w0 * 0.95, {
                glow: true
            });
            drawSkyPin(DIR_GALACTIC_CENTER, "Galactic Center", "26,670 ly", "#fde68a", 4.0, w0 * 0.84, {
                glow: true
            });
            drawSkyPin(DIR_SOLAR_APEX, "Solar Apex", "~230 km/s", "#fbbf24", 3.0, w0 * 0.8);
        }
        ctx.restore();
    }
    const hudTier = TIERS[clamp(Math.round(z), 0, 6)];
    const curRate = (autoTimeRef.current ? yearsPerSecondForZoom(z) : 45 / 365.256) * speedMultRef.current;
    ctx.fillStyle = "rgba(10, 15, 30, 0.78)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(14, 14, 344, 88, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(hudTier.name.toUpperCase(), 26, 35);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("SPAN: " + hudTier.spanLabel + "   |   ZOOM: " + z.toFixed(2) + " / 6.00", 26, 56);
    ctx.fillStyle = "#34d399";
    ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("TIME RATE: " + formatTimeRate(curRate) + (autoTimeRef.current ? " (AUTO-COUPLED)" : " (MANUAL)"), 26, 76);
    const epochW = 296;
    if (width >= 680) {
        ctx.fillStyle = "rgba(10, 15, 30, 0.78)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
        ctx.beginPath();
        ctx.roundRect(width - epochW - 14, 14, epochW, 88, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText("AT CURRENT ZOOM TIME RATE:", width - epochW - 2, 34);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "500 11px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText("1 Earth Year (1 yr)      = " + formatDurationSeconds(1 / curRate), width - epochW - 2, 54);
        ctx.fillText("1 Galactic Orbit (230My) = " + formatDurationSeconds(GALACTIC_ORBIT_YEARS / curRate), width - epochW - 2, 72);
        ctx.fillText("1 M31 Transit (4.5 Gyr)  = " + formatDurationSeconds(LOCAL_GROUP_TRANSIT_YEARS / curRate), width - epochW - 2, 90);
    }
    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    ctx.font = "500 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(width < 680 ? "Pinch / slider: 7-tier zoom  ·  Drag: orbit 3D" : "Scroll wheel: continuous 7-tier zoom (Cluster ↔ City)  ·  Drag: orbit 3D  ·  Double-click: reset angle", 16, height - 16);
    ctx.restore();
}


    let frameCount = 0;
    window.__KAYYAMANU_HELICES__ = {
      jumpToZoom,
      getZoom: () => zoomZ,
      getSmoothZoom: () => smoothZRef.current,
      getFrameCount: () => frameCount,
    };

    function loop(now) {
      frameCount += 1;
      renderFrame(now);
      requestAnimationFrame(loop);
    }

    updateControlsUI();
    renderEpochTable();
    renderTelemetryTable();
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initObservatory);
  } else {
    initObservatory();
  }
})();
