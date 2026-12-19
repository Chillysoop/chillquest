// Local +Z is the nose. Masks, markings, lids and adornments share the same
// landmarks, so the four head shapes and all ear types fit the same wardrobe.
const ink = 0x1b1320,
  ivory = 0xfff2ce,
  gold = 0xf8af37,
  honey = 0xffdb73,
  copper = 0xa65620
const sides = [-1, 1]
const { cos, sin, PI } = Math
function mix(a, b, t) {
  let out = 0
  for (const k of [16, 8, 0]) out |= Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k
  return out
}
function loop(b, c, x, y, z, r, t, slant = 0) {
  b.flow(
    c,
    Array.from({ length: 15 }, (_, i) => {
      const a = (i * PI) / 7
      return [x + r * cos(a), y + r * sin(a), z - r * cos(a) * slant, t]
    }),
    6,
  )
}
function star(b, x, y, z, r, c) {
  for (let i = 0; i < 4; i++) {
    const dx = r * cos((i * PI) / 4),
      dy = r * sin((i * PI) / 4),
      m = i % 2 ? 0.64 : 1
    b.flow(
      c,
      [
        [x - dx * m, y - dy * m, z, 0],
        [x, y, z, r * 0.18, 0.008],
        [x + dx * m, y + dy * m, z, 0],
      ],
      5,
    )
  }
}
function jewel(b, x, y, z, r, c) {
  b.oval(x, y, z, r * 2.5, r * 2.5, r, copper)
  b.oval(x, y, z + 0.008, r * 2.28, r * 2.28, r, gold)
  b.oval(x, y, z + 0.02, r * 1.79, r * 1.79, r, c)
  b.oval(x - r * 0.31, y + r * 0.38, z + 0.02 + r * 0.4, r * 0.46, r * 0.39, r * 0.22, ivory)
}

// A curved lock has a deep root, a bright ridge and a fine swept tip.
function lock(b, c, pts, bright = 0.34) {
  b.flow(c, pts, 7)
  if (!bright) return
  b.flow(
    mix(c, ivory, bright),
    pts.map(([x, y, z, r, d = r], i) => [
      x,
      y,
      z + d * 0.92,
      i === 0 || i === pts.length - 1 ? 0 : r * 0.115,
      0.006,
    ]),
    5,
  )
}
function mane(b, s, w, hair, shade, full) {
  const k = full ? 1 : 0.77
  b.oval(s * (w - 0.052), 1.6, -0.162, 0.49 * k, 0.855, 0.732, shade)
  for (let i = 0; i < 6; i++) {
    const a = w - 0.13 + i * 0.015,
      y = 1.99 - i * 0.119
    const z = -0.14 + i * 0.043,
      f = 0.1 * sin(i * 2)
    lock(
      b,
      mix(hair, ink, 0.18 + 0.05 * (i % 3)),
      [
        [s * (a - 0.023), y, z, 0.128, 0.24],
        [s * (a + 0.155 * k), y - 0.01, z - 0.075, 0.168 * k, 0.233],
        [s * (a + 0.29 * k), y - 0.108, z - 0.149, 0.091 * k, 0.149],
        [s * (a + 0.31 * k + f), y - 0.249, z - 0.217, 0.044, 0.066],
        [s * (a + 0.395 * k + f), y - 0.275, z - 0.23, 0.002],
      ],
      0.24,
    )
  }
  // The sunlit edge curls around the cheeks.
  for (let i = 0; i < 6; i++) {
    const y = 1.93 - i * 0.119,
      x = w - 0.055 - 0.021 * i,
      z = 0.176 + 0.012 * i
    const color = mix(hair, i % 2 ? ink : gold, i % 2 ? 0.19 : 0.13)
    lock(
      b,
      color,
      [
        [s * (x - 0.048), y + 0.05, z, 0.085, 0.1],
        [s * (x + 0.085), y - 0.055, z + 0.005, 0.117, 0.121],
        [s * (x + 0.125 + 0.05 * sin(i)), y - 0.222, z, 0.078, 0.103],
        [s * (x + 0.224 * k), y - 0.296, z + 0.012, 0.035, 0.068],
        [s * (x + 0.282 * k), y - 0.255, z + 0.05, 0.002],
      ],
      0.25,
    )
  }
}
function ears(b, s, f) {
  const { lion, owl, fox, skin, low, cream, w, look, mask } = f
  const x = w - 0.11
  if (lion) {
    b.oval(s * (w + 0.03), 2.001, 0.03, 0.359, 0.386, 0.193, low, s * 0.27, 0, -s * 0.39)
    b.oval(s * (w + 0.026), 2.009, 0.052, 0.322, 0.35, 0.195, skin, s * 0.27, 0, -s * 0.39)
    b.oval(s * (w + 0.032), 2.007, 0.097, 0.205, 0.237, 0.158, mix(skin, ink, 0.58), s * 0.27)
    b.flow(
      cream,
      [
        [s * (w - 0.025), 1.91, 0.189, 0.042],
        [s * (w + 0.007), 2.019, 0.179, 0.04],
        [s * (w + 0.08), 2.064, 0.162, 0.003],
      ],
      7,
    )
  } else if (owl) {
    for (let i = 0; i < 5; i++) {
      const v = i * 0.045
      lock(
        b,
        i % 2 ? cream : mask,
        [
          [s * (x - 0.118), 1.772, 0.215, 0.124, 0.075],
          [s * (x + 0.129), 1.86 - v * 0.36, 0.14, 0.096, 0.067],
          [s * (x + 0.27), 1.93 - v * 0.41, 0.082, 0.061, 0.065],
          [s * (x + 0.445 - i * 0.029), 2.23 - v * 1.87, -0.019, 0],
        ],
        i % 2 ? 0.36 : 0,
      )
    }
  } else {
    const h = fox ? 2.534 : 2.385
    const tip = w + (fox ? 0.225 : 0.113)
    const edge = fox ? ink : mix(low, ink, 0.47)
    b.loft(
      edge,
      [
        [1.78, 0.13, 0.1, s * x],
        [1.951, 0.24, 0.157, s * (x + 0.064), -0.015],
        [2.132, 0.186, 0.136, s * (x + 0.146), -0.047],
        [h - 0.114, 0.071, 0.076, s * (tip - 0.03), -0.094],
        [h, 0.002, 0.002, s * tip, -0.118],
      ],
      10,
    )
    b.loft(
      skin,
      [
        [1.804, 0.125, 0.116, s * x, 0.01],
        [1.955, 0.224, 0.158, s * (x + 0.052), 0.011],
        [2.114, 0.174, 0.137, s * (x + 0.122), -0.012],
        [h - 0.126, 0.032, 0.04, s * (tip - 0.065), -0.045],
      ],
      10,
    )
    const pink = mix(skin, 0xcb6957, 0.63)
    b.loft(
      low,
      [
        [1.903, 0.114, 0.033, s * (x + 0.079), 0.156],
        [2.035, 0.142, 0.034, s * (x + 0.106), 0.136],
        [h - 0.101, 0.003, 0.008, s * (tip - 0.045), -0.019],
      ],
      10,
    )
    b.loft(
      pink,
      [
        [1.927, 0.099, 0.022, s * (x + 0.091), 0.18],
        [2.032, 0.109, 0.022, s * (x + 0.113), 0.164],
        [h - 0.147, 0.002, 0.004, s * (tip - 0.064), 0.022],
      ],
      8,
    )
    for (let i = 0; i < 3; i++) {
      const xx = x + i * 0.047
      b.flow(
        i === 1 ? cream : mix(cream, skin, 0.25),
        [
          [s * xx, 1.861, 0.181, 0.067],
          [s * (xx + 0.029), 1.991, 0.198, 0.048],
          [s * (xx + 0.08), 2.164 - 0.018 * i, 0.155, 0.002],
        ],
        7,
      )
    }
  }
  if (look.identity === 2 || s === (look.identity === 0 ? -1 : 1)) {
    jewel(b, s * (w + 0.049), 1.926, 0.217, 0.033, look.accent)
  }
}

function eyes(b, s, f) {
  const { owl, fox, wolf, eye, look } = f
  const x = eye,
    y = 1.657,
    z = owl ? 0.498 : 0.42,
    span = owl ? 0.169 : fox ? 0.143 : 0.15
  const tilt = owl ? 0.01 : wolf ? 0.043 : fox ? 0.028 : 0.019
  const height = owl ? (look.identity === 2 ? 0.115 : 0.093) : wolf ? 0.063 : 0.069
  // The entire outside corner sweeps back toward the temple.
  const P = (u, l, d, r, h) => [s * (x + span * u), y + l + tilt * u, z + d - u * 0.057 - u * u * 0.021, r, h]
  for (const [c, e, sz, depth] of [
    [ink, 0, 1.17, 0.031],
    [0xffefbf, 0.02, 0.9, 0.023],
  ]) {
    b.flow(
      c,
      [
        P(-1.05 * sz, -0.012, e, 0.002, 0.003),
        P(-0.52 * sz, 0.003, e, height * 0.81 * sz, depth),
        P(0, 0, e, height * sz, depth),
        P(0.62 * sz, 0.003, e, height * 0.75 * sz, depth),
        P(1.05 * sz, 0.022, e, 0.001, 0.003),
      ],
      10,
    )
  }
  const a = s * (x - 0.014),
    h = height * 1.83
  b.oval(a, y, z + 0.038, h * 1.04, h * 1.12, 0.048, ink, s * 0.35)
  b.oval(a, y - 0.004, z + 0.047, h * 0.912, h, 0.051, look.eyes, s * 0.35)
  b.oval(
    a,
    y - 0.005,
    z + 0.057,
    h * (fox ? 0.386 : owl ? 0.668 : 0.559),
    h * (owl ? 0.72 : 0.814),
    0.051,
    ink,
    s * 0.34,
  )
  b.oval(a - 0.015, y + height * 0.34, z + 0.089, 0.038, 0.034, 0.017, 0xfffbef)
  b.oval(a + 0.02, y - height * 0.44, z + 0.076, 0.012, 0.012, 0.011, honey)
  b.flow(
    ink,
    [
      P(-1, -0.005, 0.041, 0.001),
      P(-0.52, height * 0.74, 0.043, 0.013),
      P(0.14, height * 0.96, 0.046, 0.016),
      P(0.74, height * 0.665, 0.04, 0.016),
      P(1.39, 0.072, 0.017, 0.001),
    ],
    6,
  )
}
function brow(b, s, f) {
  const { owl, lion, eye, cream, hair, low, skin, w } = f
  const x = s * eye
  if (owl) {
    for (let j = 0; j < 3; j++) {
      const h = j * 0.043
      lock(
        b,
        j === 0 ? low : j === 2 ? cream : mix(skin, hair, 0.65),
        [
          [s * 0.026, 1.737, 0.487, 0.02],
          [x, 1.857 + h, 0.435, 0.053, 0.063],
          [s * (w - 0.08), 1.883 + h * 0.59, 0.371, 0.042, 0.047],
          [s * (w + 0.07), 1.975 + h, 0.264, 0.002],
        ],
        0.22,
      )
    }
  } else {
    const c = mix(lion ? hair : low, ink, 0.55)
    const lift = f.wolf ? -0.008 : lion ? 0.017 : 0.051
    b.flow(
      c,
      [
        [s * 0.047, 1.728 + lift, 0.429, 0.003],
        [x * 0.66, 1.76 + lift, 0.416, 0.025, 0.026],
        [x * 1.45, 1.811 + lift * 0.47, 0.349, 0.038, 0.045],
        [s * (w - 0.007), 1.863, 0.235, 0.003],
      ],
      8,
    )
    b.flow(
      cream,
      [
        [s * 0.102, 1.776, 0.426, 0.002],
        [x, 1.818, 0.386, 0.014],
        [s * (w - 0.082), 1.88, 0.284, 0.001],
      ],
      6,
    )
  }
}
function cheek(b, s, f) {
  const { owl, fox, lion, skin, low, cream, w, mask, eye, jaw } = f
  if (owl) {
    b.oval(s * eye, 1.62, 0.298, 0.569, 0.603, 0.326, mask, s * 0.34)
    b.oval(s * eye, 1.64, 0.35, 0.512, 0.566, 0.265, cream, s * 0.34)
    for (let j = 0; j < 7; j++) {
      const x = 0.056 + j * 0.061
      const y = 1.437 + j * 0.022
      lock(
        b,
        j % 2 ? cream : mix(cream, skin, 0.26),
        [
          [s * x, y, 0.363, 0.07, 0.05],
          [s * x, y - 0.084, 0.328, 0.078, 0.058],
          [s * (x + 0.079), y - 0.225 + j * 0.012, 0.276, 0.004],
        ],
        0.21,
      )
    }
  } else {
    const x = jaw * 0.435
    b.oval(s * x, 1.452, 0.276, 0.44, 0.289, 0.279, cream, s * 0.37, 0, s * 0.21)
    const length = lion ? 0.052 : fox ? 0.153 : 0.207
    for (let i = 0; i < 5; i++) {
      const y = 1.696 - 0.067 * i
      const z = 0.272 - 0.017 * i
      const xx = w + length - 0.022 * i + (i % 2 ? 0.017 : -0.034)
      const lift = lion ? 0 : (2.15 - i) * (fox ? 0.062 : 0.079)
      lock(
        b,
        i < 2 ? skin : i === 2 ? mix(cream, skin, 0.29) : cream,
        [
          [s * (x - 0.016), y - 0.055, z + 0.062, 0.068, 0.061],
          [s * (w - 0.11), y - 0.036 + lift * 0.22, z, 0.102, 0.137],
          [s * (xx - 0.097), y - 0.024 + lift * 0.55, z - 0.13, 0.074, 0.132],
          [s * (xx + 0.029 * (i % 2)), y - 0.084 + lift + 0.06 * cos(i * 1.14), z - 0.202, 0.003],
        ],
        0.22,
      )
      if (!lion) {
        // Short cuts of ink and light break up the long tufts at the jaw.
        b.flow(
          i % 2 ? low : cream,
          [
            [s * x, y - 0.063, z + 0.141, 0],
            [s * (w - 0.07), y - 0.044 + lift * 0.22, z + 0.13, 0.012],
            [s * (xx - 0.063), y - 0.042 + lift * 0.67, z - 0.007, 0.001],
          ],
          5,
        )
      }
    }
    b.flow(
      mix(skin, low, 0.38),
      [
        [s * 0.055, 1.58, 0.388, 0.023],
        [s * x, 1.523, 0.391, 0.049, 0.04],
        [s * (w - 0.11), 1.58, 0.329, 0.038, 0.04],
        [s * (w + 0.047), 1.61, 0.171, 0.002],
      ],
      7,
    )
    for (let j = 0; j < 3; j++) {
      const k = 0.029 * j
      b.flow(
        j === 1 ? mask : cream,
        [
          [s * (x + 0.034), 1.468 - k, 0.42 - k, 0.009],
          [s * (x + 0.142), 1.493 - k, 0.395 - k, 0.019],
          [s * (w + 0.035), 1.457 - k, 0.244 - k, 0.001],
        ],
        5,
      )
    }
  }
}
function snout(b, f) {
  const { owl, fox, lion, skin, low, cream } = f
  if (owl) {
    b.loft(
      0x3d2430,
      [
        [1.333, 0.007, 0.01, 0, 0.598],
        [1.431, 0.078, 0.09, 0, 0.521],
        [1.551, 0.102, 0.077, 0, 0.486],
        [1.626, 0.032, 0.014, 0, 0.467],
      ],
      10,
    )
    b.loft(
      0xe69a38,
      [
        [1.344, 0.004, 0.005, 0, 0.609],
        [1.475, 0.072, 0.048, 0, 0.577],
        [1.547, 0.092, 0.062, 0, 0.52],
        [1.609, 0.054, 0.032, 0, 0.489],
      ],
      10,
    )
    b.flow(
      honey,
      [
        [0, 1.59, 0.53, 0.007],
        [0, 1.501, 0.618, 0.013],
        [0, 1.39, 0.62, 0.002],
      ],
      6,
    )
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.064
      lock(
        b,
        i % 2 ? skin : cream,
        [
          [x, 1.345, 0.345, 0.076, 0.082],
          [x * 1.11, 1.236, 0.371, 0.075, 0.065],
          [x * 1.52 + 0.03, 1.064 + Math.abs(x) * 0.69, 0.271, 0.003],
        ],
        0.28,
      )
    }
    return
  }
  const length = fox ? 0.679 : lion ? 0.59 : 0.749
  const nose = lion ? 0.201 : fox ? 0.128 : 0.204
  const j = lion ? 0.379 : fox ? 0.22 : 0.32
  // Tapered bridge, paired whisker pads and down-curved lower jaw.
  b.flow(
    mix(skin, low, 0.2),
    [
      [0, 1.656, 0.281, 0.11, 0.098],
      [0, 1.532, 0.408, j * 0.51, 0.132],
      [0, 1.463, length - 0.025, nose * 0.49, 0.093],
    ],
    10,
  )
  const smile = fox && f.look.identity !== 0
  b.oval(0, smile ? 1.239 : 1.298, length - 0.178, j * 1.42, 0.188, 0.352, cream)
  if (smile) {
    b.oval(0, 1.318, 0.544, 0.336, 0.157, 0.277, ink)
    b.oval(0, 1.281, 0.635, 0.178, 0.064, 0.101, 0xd45b58)
  }
  b.oval(0, 1.344, length - 0.144, j * 1.34, 0.065, 0.303, ink)
  for (const s of sides) {
    b.oval(s * j * 0.25, 1.403, length - 0.116, j * 0.91, 0.19, 0.289, cream, s * 0.09, 0, s * 0.111)
    b.flow(
      ink,
      [
        [0, 1.457, length + 0.024, 0.007],
        [0, 1.365, length + 0.023, 0.01],
        [s * j * 0.342, 1.336, length + 0.001, 0.01],
        [s * j * 0.612, 1.355, length - 0.044, 0.011],
        [s * j * 0.79, f.wolf ? 1.312 : 1.424, length - 0.123, 0.003],
      ],
      7,
    )
    if (fox) {
      b.flow(
        ink,
        [
          [s * 0.082, 1.333, 0.657, 0.006],
          [s * 0.143, smile ? 1.322 : 1.351, 0.607, smile ? 0.043 : 0.019],
          [s * 0.19, 1.376, 0.522, smile ? 0.048 : 0.028],
          [s * 0.231, 1.431, 0.424, 0.016],
          [s * 0.276, 1.457, 0.411, 0.001],
        ],
        6,
      )
      b.loft(
        ivory,
        [
          [smile ? 1.294 : 1.336, 0.001, 0.001, s * 0.138, 0.665],
          [1.361, 0.035, 0.029, s * 0.125, 0.649],
        ],
        8,
      )
    }
    for (let i = 0; i < 3; i++)
      b.oval(
        s * j * (0.245 + 0.106 * i),
        1.417 - (i % 2) * 0.033,
        length + 0.029 - i * 0.009,
        0.015,
        0.014,
        0.015,
        low,
      )
    if (!f.wolf)
      for (let i = 0; i < 2; i++)
        b.flow(
          0xffedc3,
          [
            [s * j * 0.45, 1.425 - 0.028 * i, length - 0.02, 0.005],
            [s * 0.299, 1.45 - i * 0.023, length - 0.057, 0.005],
            [s * (0.533 - 0.053 * i), 1.45 - i * 0.043, 0.419, 0.001],
          ],
          5,
        )
  }
  if (lion)
    for (let i = -2; i <= 2; i++) {
      const x = 0.059 * i
      b.flow(
        i % 2 ? skin : cream,
        [
          [x, 1.261, 0.386, 0.086, 0.094],
          [x * 1.13, 1.181, 0.406, 0.054, 0.064],
          [x * 1.25, 1.078 + Math.abs(x) * 0.46, 0.375, 0],
        ],
        7,
      )
    }
  b.loft(
    ink,
    [
      [1.425, 0.01, 0.025, 0, length + 0.021],
      [1.48, nose * 0.548, 0.071, 0, length + 0.012],
      [1.532, nose * 0.487, 0.062, 0, length],
      [1.543, nose * 0.22, 0.04, 0, length],
    ],
    10,
  )
  b.oval(-0.017, 1.522, length + 0.064, nose * 0.566, 0.019, 0.01, 0xbb8881)
}

function markings(b, f) {
  const { look, owl, low, cream, mask, eye } = f
  const z = owl ? 0.498 : 0.421
  if (look.markings === 1)
    for (const s of sides) {
      for (let j = 0; j < 6; j++) {
        const x = j * 0.027
        b.oval(
          s * (eye + x),
          1.495 - 0.031 * (j % 2) + x * 0.24,
          z + 0.019 - 0.397 * x,
          0.023,
          0.022,
          0.024,
          mask,
        )
      }
    }
  if (look.markings === 2)
    for (const s of sides) {
      for (let j = 0; j < 3; j++) {
        const x = j * 0.066
        b.flow(
          mask,
          [
            [s * (0.115 + x), 1.971, 0.286, 0.032],
            [s * (0.086 + x), 1.915, 0.319, 0.034],
            [s * (0.057 + x), 1.782 + x * 0.73, 0.402 - x * 0.426, 0.001],
          ],
          6,
        )
        b.flow(
          mask,
          [
            [s * (eye + 0.06), 1.52 - j * 0.041, z, 0.002],
            [s * (eye + 0.143), 1.549 - j * 0.05, z - 0.025, 0.018],
            [s * (eye + 0.225), 1.582 - j * 0.069, z - 0.166, 0.003],
          ],
          6,
        )
      }
      if (f.wolf)
        b.flow(
          0xf1c182,
          [
            [s * 0.264, 1.61, 0.447, 0.003],
            [s * 0.356, 1.59, 0.41, 0.017],
            [s * 0.309, 1.53, 0.424, 0.015],
            [s * 0.421, 1.47, 0.359, 0.002],
          ],
          5,
        )
    }
  if (look.markings === 3) {
    for (const [c, d] of [
      [0x922f22, 0],
      [0xf9ab85, 0.012],
    ]) {
      const x = -eye + d
      b.flow(
        c,
        [
          [x - 0.102, 1.966, 0.325, 0.004],
          [x - 0.066, 1.844, z, 0.022],
          [x - 0.027, 1.694, z + 0.037, 0.007],
        ],
        6,
      )
      b.flow(
        c,
        [
          [x + 0.018, 1.611, z + 0.039, 0.012],
          [x + 0.039, 1.526, z + 0.037, 0.017],
          [x + 0.102, 1.409, z + 0.073, 0.001],
        ],
        6,
      )
    }
  }
}
function adorn(b, f) {
  const { look, eye, owl, w, helm } = f
  const z = owl ? 0.567 : 0.498
  const r = owl ? 0.192 : 0.16
  if (look.accessory === 1)
    for (const s of sides) {
      const x = s * (w + 0.019)
      loop(b, gold, x, 1.636, 0.309, 0.098, 0.017, 0.1 * s)
      b.flow(gold, [
        [x, 1.945, 0.139, 0.017],
        [x, 1.836, 0.197, 0.021],
        [x, 1.734, 0.311, 0.014],
      ])
      jewel(b, x, 1.74, 0.311, 0.033, look.accent)
    }
  if (look.accessory === 2) {
    const y = helm ? 1.874 : 1.954
    b.oval(0, y, 0.005, w * 2.08, 0.101, 0.96, 0x4b2731)
    for (const s of sides) {
      const x = s * 0.178
      b.oval(x, y, 0.455, 0.312, 0.309, 0.164, ink, s * 0.29)
      b.oval(x, y, 0.494, 0.292, 0.294, 0.144, gold, s * 0.29)
      b.oval(x, y, 0.53, 0.222, 0.22, 0.111, 0x10858e, s * 0.29)
      b.oval(x - 0.023, y + 0.038, 0.583, 0.093, 0.025, 0.013, 0xafffea, 0, 0, 0.81)
    }
  }
  if (look.accessory === 3) {
    b.flow(
      ink,
      [
        [-w - 0.017, 1.927, 0.093, 0.034],
        [-eye, 1.798, z - 0.094, 0.034],
        [0.045, 1.729, z, 0.039],
        [eye, 1.626, z, 0.035],
        [w + 0.042, 1.606, 0.205, 0.032],
      ],
      8,
    )
    b.oval(eye, 1.662, z + 0.005, r * 2.29, r * 1.892, 0.118, ink, 0.344, 0, 0.21)
    star(b, eye, 1.662, z + 0.069, 0.083, gold)
  }
  if (look.accessory === 4) {
    const y = helm ? 1.861 : 1.915
    for (const s of sides) {
      b.flow(
        gold,
        [
          [0, y - 0.033, 0.433, 0.029],
          [s * 0.224, y + 0.03, 0.385, 0.024],
          [s * w, y + 0.066, 0.147, 0.017],
          [s * (w + 0.009), y + 0.076, -0.091, 0.013],
        ],
        7,
      )
      for (let j = 0; j < 3; j++) {
        const x = 0.187 + j * 0.077
        b.oval(
          s * x,
          y + 0.029 + j * 0.017,
          0.434 - 0.31 * x,
          0.086,
          0.034,
          0.038,
          honey,
          s * 0.57,
          0,
          -s * 0.797,
        )
      }
    }
    jewel(b, 0, y - 0.021, 0.451, 0.055, look.accent)
  }
  if (look.accessory === 5) {
    for (const s of sides) {
      loop(b, copper, s * eye, 1.639, z + 0.043, r, 0.022, 0.242 * s)
      loop(b, honey, s * eye, 1.639, z + 0.055, r, 0.013, 0.242 * s)
      b.flow(
        gold,
        [
          [s * (eye + r), 1.66, z, 0.015],
          [s * (w + 0.01), 1.75, 0.301, 0.015],
          [s * (w + 0.064), 1.774, -0.021, 0.009],
        ],
        6,
      )
      jewel(b, s * (eye + r), 1.664, z + 0.02, 0.024, 0x149a92)
    }
    b.flow(
      gold,
      [
        [r - eye, 1.651, z + 0.095, 0.015],
        [0, 1.675, z + 0.103, 0.014],
        [eye - r, 1.651, z + 0.095, 0.015],
      ],
      7,
    )
  }
}
function hairdo(b, f) {
  const { look, hair, shade, w, helm, owl, fox, lion, wolf, cream } = f
  const cut = look.hair,
    hat = cut === 6,
    crest = cut === 2,
    braid = cut === 3
  const full = cut === 4
  const height = helm || hat ? 1.994 : 2.17
  const cap = hair
  if (lion || full) for (const s of sides) mane(b, s, w, hair, shade, full)
  b.oval(0, 1.713, -0.183, 2 * w + 0.116, 0.952, 0.746, mix(cap, ink, 0.23))
  b.loft(
    cap,
    [
      [1.731, w * 1.048, 0.318, 0, -0.128],
      [1.931, w * 1.053, 0.453, 0, -0.071],
      [height, 0.27, 0.31, 0, -0.117],
    ],
    14,
  )
  // Layered tips at the nape are visible from the chase camera.
  for (let j = 0; j < 11; j++) {
    const a = (j - 5) * 0.277,
      x = sin(a) * w,
      z = -0.463 * cos(a) - 0.048
    const m = 0.052 * sin(7 * j)
    const length = (full || lion ? 0.146 : 0.012) + 0.067 * cos(j * 5)
    lock(
      b,
      mix(cap, ink, 0.14 + 0.13 * (j % 3)),
      [
        [x * 0.52, height - 0.045, z * 0.62, 0.085, 0.088],
        [x * 1.021, 1.826, z, 0.126, 0.105],
        [x * 1.1, 1.599, z - 0.021, 0.109, 0.112],
        [x * 1.09 + m, 1.441 - length, z - 0.011, 0.084, 0.082],
        [x * 1.19 - m, 1.304 - length, z - 0.091, 0.001],
      ],
      0,
    )
    b.flow(
      mix(cap, ivory, 0.23),
      [
        [x * 0.923, 1.923, z - 0.083, 0.001],
        [x * 1.036, 1.807, z - 0.108, 0.011],
        [x * 1.112, 1.6, z - 0.134, 0.014],
        [x * 1.09 + m, 1.443 - length, z - 0.093, 0.009],
        [x * 1.19 - m, 1.304 - length, z - 0.091, 0.001],
      ],
      5,
    )
  }
  if (!helm && full) {
    // Follow the mane's sweep over the crown, with the roots set between the ears.
    for (let j = 0; j < 8; j++) {
      const v = j / 7,
        x = -0.284 + v * 0.62
      const y = 2.18 + 0.145 * sin(v * PI),
        z = 0.031 + 0.08 * sin(j * 2)
      lock(
        b,
        mix(hair, j % 2 ? gold : ink, j % 2 ? 0.19 : 0.31),
        [
          [x * 0.27, 1.951, -0.34, 0.142],
          [x + 0.057, y - 0.055, -0.22, 0.139, 0.161],
          [x + 0.124, y, z, 0.121, 0.114],
          [x - 0.015, y - 0.016, 0.212, 0.099, 0.123],
          [x - 0.182, 2.016 + v * 0.104, 0.352 - x * x, 0.077, 0.09],
          [x - 0.257, 1.893 + 0.116 * v, 0.434 - x * x, 0.024, 0.038],
          [x - 0.218, 1.821 + 0.141 * v, 0.442 - x * x, 0.001],
        ],
        0.31,
      )
    }
  } else if (!helm && !hat) {
    const flow = cut === 1 || braid ? 1 : crest ? 0.62 : 0.2
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.113
      const a = 1 - Math.abs(j) * 0.18
      const y = 2.061 + a * (crest ? 0.083 : full ? 0.178 : 0.128)
      lock(
        b,
        mix(hair, ink, (0.08 * (j + 3)) % 0.29),
        [
          [x * 1.28, 1.875, -0.38, 0.117, 0.158],
          [x + 0.161 * flow, y - 0.079, -0.241, 0.116, 0.178],
          [x + 0.131 * flow, y, 0.045, 0.111, 0.142],
          [x - 0.011 * flow, y - 0.055, 0.249, 0.112, 0.119],
          [x - 0.118 * flow, 1.939 + 0.05 * sin(j * 2), 0.339 - x * x, 0.081, 0.077],
          [x - 0.215 * flow, 1.825 + 0.058 * sin(j * 5) + Math.abs(j) * 0.027, 0.436 - x * x, 0.001],
        ],
        0.29,
      )
    }
    if (fox && (cut === 1 || braid)) {
      // A loose, swept forelock above the near eye, held by the leaf pin.
      for (let i = 0; i < 3; i++) {
        const y = i * 0.067
        lock(
          b,
          mix(hair, i === 1 ? ink : gold, i === 1 ? 0.24 : 0.18),
          [
            [0.282, 2.049, 0.27, 0.042],
            [0.108, 2.163 + y * 0.51, 0.344, 0.078, 0.065],
            [-0.127 - i * 0.038, 2.068 + y, 0.389, 0.067, 0.055],
            [-0.355 - i * 0.036, 1.994 + y, 0.315, 0.045],
            [-0.484 - i * 0.043, 1.852 + y, 0.332, 0.025],
            [-0.549 - i * 0.041, 1.824 + y, 0.374, 0.001],
          ],
          0.48,
        )
      }
    }
    if (wolf && crest)
      for (const s of sides)
        for (let i = 0; i < 3; i++) {
          const h = i * 0.063
          lock(
            b,
            mix(hair, look.skin, 0.26 + i * 0.13),
            [
              [s * 0.021, 1.92, 0.32, 0.056],
              [s * 0.144, 2.049 + h, 0.334, 0.091],
              [s * 0.298, 2.089 + h, 0.19, 0.058],
              [s * (0.41 + i * 0.036), 2.184 + h, -0.093, 0.002],
            ],
            0.29,
          )
        }
  } else if (!owl)
    for (const s of sides) {
      lock(
        b,
        hair,
        [
          [s * 0.12, 2, 0.351, 0.069],
          [s * 0.32, 1.937, 0.34, 0.086],
          [s * (w - 0.014), 1.799, 0.22, 0.012],
        ],
        0.2,
      )
    }
  if (!helm && crest) {
    for (let j = 0; j < 6; j++) {
      const z = 0.31 - j * 0.136,
        y = 2.082 - 0.068 * j
      lock(
        b,
        mix(hair, ink, 0.07 * j),
        [
          [0, y - 0.093, z, 0.109],
          [0.013, y + 0.106, z - 0.068, 0.135],
          [0.043, y + 0.283, z - 0.202, 0.096],
          [0.105, y + 0.349, z - 0.424, 0.001],
        ],
        0.29,
      )
    }
  }
  if (braid)
    for (const s of sides) {
      for (let i = 0; i < 9; i++) {
        const p = i / 8,
          x = s * (w - 0.07 + 0.049 * sin(i * 0.66)),
          y = 1.961 - p * 0.751,
          z = 0.204 + p * 0.253
        b.oval(
          x + s * (i % 2 ? 0.034 : -0.034),
          y,
          z,
          0.15 - p * 0.032,
          0.214 - p * 0.042,
          0.156,
          i % 2 ? hair : mix(hair, ink, 0.203),
          0,
          -0.2,
          s * (i % 2 ? 0.585 : -0.585),
        )
        if (i === 4 || i === 8) b.oval(x, y - 0.074, z + 0.033, 0.185, 0.089, 0.192, gold)
      }
      lock(b, hair, [
        [s * (w - 0.102), 1.119, 0.508, 0.054],
        [s * (w - 0.074), 1.03, 0.513, 0.082],
        [s * (w + 0.062), 0.955, 0.499, 0.003],
      ])
    }
  if (cut === 5) {
    b.flow(shade, [
      [0, 1.886, -0.321, 0.172],
      [0, 2.009, -0.484, 0.148],
      [0, 2.128, -0.583, 0.148],
    ])
    b.oval(0, 2.071, -0.564, 0.33, 0.168, 0.28, gold, 0, -0.41)
    b.oval(0, 2.227, -0.648, 0.532, 0.441, 0.487, hair)
    for (let j = -1; j < 2; j++)
      b.oval(0.124 * j, 2.248, -0.637, 0.14, 0.451, 0.496, mix(hair, ink, j ? 0.19 : 0.06), 0.12, 0, -0.35)
  }
  if (fox && (cut === 1 || braid) && !helm && look.accessory !== 2) {
    // A sprig tucked behind the ranger's ear.
    const s = 0.384
    for (let j = 0; j < 4; j++)
      b.oval(
        s - 0.061 * j,
        1.925 + j * 0.041,
        0.39 + j * 0.022,
        0.055,
        0.132,
        0.049,
        j % 2 ? gold : honey,
        0,
        0,
        0.582,
      )
  }
}
function hat(b, f, helmet) {
  const { look, w } = f
  const cloth = helmet?.metal ?? mix(look.cloth, 0x181739, 0.33),
    band = helmet?.trim ?? gold
  const lining = helmet?.base ?? 0x211a42,
    stone = helmet?.gem ?? 0x16b5b9
  const R = w + 0.26
  b.loft(
    lining,
    [
      [1.958, R, 0.624],
      [1.986, R + 0.023, 0.65],
      [2.012, R, 0.631],
    ],
    20,
  )
  b.loft(
    band,
    [
      [1.978, R + 0.022, 0.653],
      [1.993, R + 0.024, 0.655],
    ],
    20,
  )
  b.loft(
    cloth,
    [
      [1.993, R, 0.633],
      [2.048, w + 0.083, 0.516],
      [2.14, w - 0.039, 0.422],
      [2.304, 0.325, 0.339, 0.038, -0.067],
      [2.483, 0.211, 0.242, 0.146, -0.14],
      [2.581, 0.119, 0.15, 0.334, -0.194],
      [2.642, 0.024, 0.04, 0.458, -0.224],
    ],
    18,
  )
  b.flow(cloth, [
    [0.298, 2.555, -0.202, 0.105],
    [0.476, 2.594, -0.224, 0.073],
    [0.581, 2.463, -0.207, 0.039],
    [0.623, 2.389, -0.201, 0.003],
  ])
  b.oval(0.626, 2.344, -0.202, 0.09, 0.119, 0.095, band)
  b.loft(
    band,
    [
      [2.042, w + 0.097, 0.524],
      [2.091, w + 0.036, 0.484],
      [2.118, w + 0.017, 0.465],
    ],
    18,
  )
  for (const s of sides)
    for (let j = 0; j < 3; j++) {
      const a = j * 0.64 + 0.389
      star(
        b,
        s * Math.sin(a) * 0.376 + 0.03,
        2.217 + Math.sin(j * 6.79) * 0.061,
        0.393 * cos(a) - 0.002,
        0.059,
        band,
      )
    }
  star(b, 0.148, 2.424, 0.181, 0.086, honey)
  star(b, 0.078, 2.306, -0.407, 0.084, band)
  star(b, 0.238, 2.45, -0.375, 0.045, honey)
  star(b, -0.127, 2.208, -0.391, 0.047, band)
  jewel(b, 0, 2.106, 0.498, 0.097, stone)
}
function headgear(b, f) {
  const { helm, w, look } = f
  if (!helm && look.hair !== 6) return
  if (!helm || helm.variant === 3) return hat(b, f, helm)
  const { base, metal, trim, gem, variant } = helm
  const r = w + 0.107
  b.loft(
    metal,
    [
      [1.948, r, 0.506],
      [2.064, r - 0.011, 0.503],
      [2.226, r * 0.751, 0.413],
      [2.306, r * 0.428, 0.263],
      [2.337, 0.062, 0.075],
    ],
    16,
  )
  b.loft(
    base,
    [
      [1.921, r, 0.493],
      [1.978, r + 0.007, 0.521],
      [2.035, r, 0.523],
    ],
    16,
  )
  b.loft(
    trim,
    [
      [1.943, r + 0.006, 0.521],
      [1.972, r + 0.012, 0.536],
    ],
    16,
  )
  b.flow(trim, [
    [0, 1.953, 0.533, 0.037],
    [0, 2.118, 0.49, 0.036],
    [0, 2.276, 0.318, 0.026],
    [0, 2.339, 0, 0.018],
    [0, 2.236, -0.39, 0.009],
  ])
  jewel(b, 0, 1.998, 0.535, 0.067, gem)
  for (const s of sides) {
    b.oval(s * (w + 0.008), 1.844, 0.182, 0.196, 0.337, 0.243, metal, 0, 0, s * 0.26)
    jewel(b, s * (w + 0.02), 1.862, 0.295, 0.039, trim)
    if (variant === 1) {
      for (let j = 0; j < 3; j++)
        lock(b, j === 1 ? gem : trim, [
          [s * 0.219, 2.091, 0.404, 0.043],
          [s * 0.345, 2.191, 0.349, 0.063],
          [s * (0.465 + j * 0.082), 2.425 - j * 0.104, 0.176, 0.002],
        ])
    } else if (variant === 2) {
      b.flow(trim, [
        [s * 0.389, 2.129, -0.092, 0.126],
        [s * 0.609, 2.224, -0.121, 0.086],
        [s * 0.714, 2.389, -0.124, 0.028],
        [s * 0.716, 2.503, -0.092, 0.002],
      ])
    } else
      b.flow(trim, [
        [s * 0.406, 2.019, 0.397, 0.027],
        [s * 0.26, 2.18, 0.399, 0.026],
        [0, 2.291, 0.266, 0.006],
      ])
  }
  if (variant === 0)
    for (let j = 0; j < 4; j++)
      lock(
        b,
        j % 2 ? base : gem,
        [
          [0, 2.256, 0.07 - j * 0.096, 0.063],
          [0, 2.397, 0.036 - j * 0.107, 0.071],
          [0, 2.527 - j * 0.055, -0.218 - j * 0.114, 0.004],
        ],
        0.22,
      )
}
export function avatarHead(b, look, helm = null, lids = b) {
  const { kind, skin, hairColor: hair, head } = look
  const lion = kind === 'vanguard',
    owl = kind === 'arcanist',
    fox = kind === 'ranger',
    wolf = kind === 'reaver'
  const [w, jaw, chin] = [
    [0.477, 0.407, 0.31],
    [0.537, 0.484, 0.376],
    [0.459, 0.339, 0.216],
    [0.514, 0.462, 0.344],
  ][head]
  const low = mix(skin, ink, 0.414),
    mask = mix(skin, ink, 0.528),
    cream = mix(skin, ivory, wolf ? 0.71 : 0.798),
    shade = mix(hair, ink, 0.59)
  const eye = w * (owl ? 0.459 : fox ? 0.439 : 0.421)
  const face = { look, lion, owl, fox, wolf, skin, low, mask, cream, hair, shade, w, eye, jaw, helm }
  b.loft(
    skin,
    [
      [1.107, 0.13, 0.173],
      [1.208, chin, 0.298],
      [1.404, jaw, 0.394],
      [1.542, w, 0.429],
      [1.711, w * 1.016, 0.42],
      [1.898, w * 0.937, 0.391],
      [2.025, w * 0.82, 0.326],
      [2.097, w * 0.493, 0.203],
      [2.113, 0.046, 0.05],
    ],
    18,
  )
  hairdo(b, face)
  for (const s of sides) {
    ears(b, s, face)
    cheek(b, s, face)
    brow(b, s, face)
    eyes(lids, s, face)
  }
  snout(b, face)
  markings(b, face)
  headgear(b, face)
  adorn(b, face)
}
