// One batch per animated limb. The contours under armor stay inside the
// equipment's sockets and the exposed edges carry the player's dyes.
const sides = [-1, 1]
const worn = (gear, index) => gear[index] && !gear[index].empty
const ink = 0x20182b,
  brass = 0xd48131,
  gold = 0xffc653,
  glint = 0xffefb5
function mix(a, b, weight) {
  const channel = (shift) => {
    const lo = (a >>> shift) & 255
    return Math.round(lo + (((b >>> shift) & 255) - lo) * weight) << shift
  }
  return channel(16) | channel(8) | channel(0)
}

// Tails sweep around the right edge of the cloak. Keep enough space behind
// the hips for the back foot and the swung arm during a run.
export function tail(b, { kind, skin, hairColor }) {
  const tip = mix(skin, 0xfff4da, 0.84)
  const shade = mix(hairColor, ink, 0.43)
  if (kind === 'vanguard') {
    b.flow(skin, [
      [0.17, 0.56, -0.18, 0.09],
      [0.34, 0.45, -0.42, 0.083],
      [0.62, 0.375, -0.62, 0.068],
      [0.853, 0.47, -0.689, 0.057],
      [0.89, 0.728, -0.697, 0.054],
    ])
    // Flame-shaped tassel at the end of the lion's tail.
    b.flow(
      shade,
      [
        [0.891, 0.62, -0.697, 0.052],
        [0.894, 0.759, -0.7, 0.127, 0.1],
        [0.84, 0.912, -0.69, 0.087],
        [0.886, 1.05, -0.683, 0.005],
      ],
      8,
    )
    b.flow(
      hairColor,
      [
        [0.884, 0.645, -0.65, 0.019],
        [0.855, 0.786, -0.619, 0.077, 0.058],
        [0.787, 0.89, -0.635, 0.041],
        [0.8, 0.993, -0.644, 0.004],
      ],
      7,
    )
    b.flow(
      hairColor,
      [
        [0.945, 0.69, -0.666, 0.032],
        [0.979, 0.797, -0.659, 0.059],
        [0.96, 0.93, -0.662, 0.005],
      ],
      6,
    )
  } else if (kind === 'arcanist') {
    // Two sweeping wings of overlapping barred feathers, tapering to quills.
    for (const i of sides)
      for (let j = 0; j < 3; j++) {
        const x = i * (0.35 + j * 0.14),
          y = 0.16 + j * 0.079
        const z = -0.603 + j * 0.062
        b.flow(
          j === 1 ? skin : hairColor,
          [
            [x * 0.48, 0.772, -0.272, 0.035],
            [x * 0.78, 0.556 + j * 0.058, z + 0.073, 0.121, 0.054],
            [x, y + 0.176, z, 0.112, 0.062],
            [x * 1.18, y, z - 0.103, 0.006],
          ],
          7,
        )
        b.flow(
          j === 1 ? tip : shade,
          [
            [x * 0.939, y + 0.23, z + 0.004, 0.105, 0.057],
            [x * 1.021, y + 0.168, z - 0.018, 0.119, 0.07],
            [x * 1.092, y + 0.088, z - 0.054, 0.069, 0.05],
            [x * 1.18, y, z - 0.105, 0.005],
          ],
          6,
        )
      }
  } else if (kind === 'ranger') {
    // Fox brush with a bent tip and overlapping cream guard hairs.
    const rust = mix(skin, 0x6c231a, 0.21)
    b.flow(
      rust,
      [
        [0.196, 0.553, -0.19, 0.089],
        [0.411, 0.412, -0.51, 0.142],
        [0.65, 0.434, -0.652, 0.201],
        [0.836, 0.579, -0.679, 0.217, 0.172],
        [0.93, 0.78, -0.662, 0.15],
        [0.898, 0.982, -0.633, 0.035],
      ],
      10,
    )
    b.flow(
      skin,
      [
        [0.406, 0.433, -0.436, 0.071],
        [0.725, 0.503, -0.518, 0.171, 0.09],
        [0.838, 0.699, -0.543, 0.131, 0.08],
        [0.87, 0.897, -0.555, 0.007],
      ],
      8,
    )
    b.flow(tip, [
      [0.88, 0.633, -0.66, 0.106],
      [0.921, 0.759, -0.66, 0.185, 0.165],
      [0.914, 0.94, -0.636, 0.116],
      [0.998, 1.117, -0.634, 0.005],
    ])
    for (const s of sides)
      b.flow(
        tip,
        [
          [0.89 + s * 0.078, 0.814, -0.56, 0.048],
          [0.912 + s * 0.07, 0.72, -0.509, 0.057, 0.036],
          [0.86 + s * 0.055, 0.591 + s * 0.039, -0.464, 0.004],
        ],
        6,
      )
  } else {
    const dusk = mix(skin, ink, 0.35)
    b.flow(dusk, [
      [0.165, 0.56, -0.19, 0.071],
      [0.485, 0.562, -0.56, 0.137],
      [0.705, 0.403, -0.689, 0.182],
      [0.875, 0.235, -0.717, 0.131],
      [1.108, 0.213, -0.74, 0.006],
    ])
    // Layered hackles run along the outer edge of the wolf's brush.
    for (let j = 0; j < 3; j++) {
      const x = 0.415 + j * 0.144,
        y = 0.581 - j * 0.132
      b.flow(
        [shade, skin, hairColor][j],
        [
          [x, y, -0.57, 0.062],
          [x + 0.181, y - 0.046, -0.637, 0.165, 0.141],
          [x + 0.286, y - 0.123, -0.663, 0.096],
          [x + 0.423, y - 0.128, -0.697, 0.004],
        ],
        7,
      )
    }
  }
}

// A simple sun clasp is part of the travel cloak. An equipped amulet
// takes its place at the same focal point.
function clasp(b, kind, accent) {
  const owl = kind === 'arcanist',
    fox = kind === 'ranger'
  const trim = kind === 'reaver' ? brass : gold
  const enamel = owl ? 0x06859a : fox ? 0x34754e : mix(accent, ink, 0.72)
  b.oval(0, 0.961, 0.34, 0.206, 0.207, 0.076, brass)
  b.oval(0, 0.961, 0.363, 0.182, 0.184, 0.046, trim)
  b.oval(0, 0.961, 0.382, 0.148, 0.152, 0.034, enamel)
  if (fox) {
    b.flow(
      gold,
      [
        [-0.039, 0.905, 0.402, 0.006],
        [0.009, 0.964, 0.405, 0.031, 0.012],
        [0.031, 1.024, 0.402, 0.003],
      ],
      6,
    )
  } else {
    for (let j = 0; j < 4; j++) {
      const x = Math.cos((j * Math.PI) / 4) * 0.08,
        y = Math.sin((j * Math.PI) / 4) * 0.08
      b.flow(
        j % 2 ? trim : glint,
        [
          [-x, 0.961 - y, 0.397, 0.002],
          [0, 0.961, 0.41, 0.018, 0.012],
          [x, 0.961 + y, 0.397, 0.002],
        ],
        5,
      )
    }
  }
}

function collar(b, look, gear) {
  const { body, kind, accent, cloth, skin } = look
  const scarf = mix(accent, ink, 0.43),
    highlight = mix(accent, glint, 0.29)
  const jacket = mix(cloth, ink, 0.43)
  const fur = mix(skin, 0xffecd2, 0.62)
  b.loft(body === 1 || body === 3 ? jacket : scarf, [
    [0.959, 0.307, 0.253],
    [1.038, 0.444, 0.304, 0, -0.008],
    [1.134, 0.379, 0.285, 0, -0.026],
    [1.161, 0.268, 0.217],
  ])
  if (body === 0) {
    // Wide crossing scarf with one edge tucked underneath the second fold.
    for (const s of sides) {
      const z = s * 0.018
      const near = s === 1
      b.flow(
        near ? accent : mix(accent, scarf, 0.34),
        [
          [0.4 * s, 1.081, -0.023, 0.05],
          [0.347 * s, 1.062, 0.155, 0.092, 0.078],
          [0.162 * s, 1.007, 0.257 + z, 0.089, 0.051],
          [-0.084 * s, 0.937, 0.283 + z, 0.053, 0.04],
          [-0.259 * s, 0.902, 0.189 + z, 0.009],
        ],
        8,
      )
      b.flow(
        highlight,
        [
          [s * 0.383, 1.117, 0.111, 0.005],
          [s * 0.282, 1.083, 0.24, 0.014],
          [s * 0.144, 1.038, 0.306 + z, 0.018],
          [0, 0.989, 0.321 + z, 0.005],
        ],
        6,
      )
    }
  } else if (body === 1) {
    // The raised hood folds into a pair of leaf-shaped lapels.
    b.loft(cloth, [
      [1.037, 0.427, 0.294],
      [1.133, 0.454, 0.334, 0, -0.043],
      [1.214, 0.37, 0.293, 0, -0.067],
    ])
    for (const s of sides) {
      b.flow(
        mix(accent, cloth, 0.61),
        [
          [s * 0.432, 1.159, 0.051, 0.015],
          [s * 0.344, 1.046, 0.169, 0.089, 0.06],
          [s * 0.163, 0.968, 0.29, 0.093, 0.044],
          [0, 0.962, 0.307, 0.016],
        ],
        8,
      )
      b.flow(
        accent,
        [
          [s * 0.433, 1.181, 0.044, 0.003],
          [s * 0.36, 1.097, 0.207, 0.027],
          [s * 0.158, 1.021, 0.313, 0.022],
          [0, 0.991, 0.319, 0.008],
        ],
        6,
      )
      b.flow(
        gold,
        [
          [s * 0.253, 1.055, 0.301, 0.004],
          [s * 0.184, 1.008, 0.336, 0.022, 0.011],
          [s * 0.093, 0.998, 0.334, 0.004],
        ],
        6,
      )
    }
  } else if (body === 2) {
    for (const s of sides) {
      // Pointed guard hairs on both sides of a deep-colored kerchief.
      for (let j = 0; j < 4; j++) {
        const x = s * (0.19 + 0.066 * j),
          y = 1.045 + 0.011 * j,
          z = 0.25 - 0.036 * j
        b.flow(
          j % 2 ? fur : mix(fur, skin, 0.34),
          [
            [x * 0.77, y + 0.063, z - 0.051, 0.038],
            [x, y, z, 0.09, 0.071],
            [x + s * (0.04 + j * 0.02), y - 0.138 + 0.011 * j, z + 0.032, 0.004],
          ],
          7,
        )
      }
      b.flow(
        accent,
        [
          [s * 0.355, 1.119, 0.089, 0.022],
          [s * 0.201, 1.039, 0.233, 0.073, 0.059],
          [s * 0.073, 0.992, 0.296, 0.087, 0.041],
          [0, 0.917, 0.293, 0.021],
        ],
        8,
      )
    }
  } else {
    for (const s of sides) {
      // Piped lapels run from the back of the collar to the center brooch.
      b.flow(
        cloth,
        [
          [s * 0.379, 1.155, -0.032, 0.031],
          [s * 0.362, 1.069, 0.15, 0.107, 0.071],
          [s * 0.268, 0.961, 0.238, 0.118, 0.067],
          [s * 0.09, 0.939, 0.295, 0.086, 0.044],
          [0, 0.901, 0.287, 0.013],
        ],
        8,
      )
      b.flow(
        accent,
        [
          [s * 0.404, 1.165, 0.002, 0.01],
          [s * 0.348, 1.11, 0.193, 0.026],
          [s * 0.182, 1.046, 0.313, 0.032],
          [0, 0.972, 0.314, 0.012],
        ],
        7,
      )
      b.flow(
        gold,
        [
          [s * 0.373, 1.056, 0.221, 0.008],
          [s * 0.209, 0.977, 0.314, 0.013],
          [0, 0.94, 0.333, 0.007],
        ],
        6,
      )
    }
  }
  if (!look.trade && !worn(gear, 9)) clasp(b, kind, accent)
}

function jacket(b, look, gear, dark) {
  const { body, cloth, accent, skin } = look
  const dressed = worn(gear, 1)
  b.loft(cloth, [
    [0.465, 0.326, 0.224],
    [0.565, 0.313, 0.207],
    [0.674, 0.269, 0.183],
    [0.874, 0.331, 0.22],
    [0.99, 0.347, 0.21],
    [1.089, 0.236, 0.18],
  ])
  b.loft(
    skin,
    [
      [1.045, 0.189, 0.15],
      [1.217, 0.205, 0.189],
    ],
    10,
  )
  if (!dressed) {
    if (body === 0) {
      b.flow(
        accent,
        [
          [0.267, 0.99, 0.139, 0.013],
          [0, 0.816, 0.218, 0.069, 0.019],
          [-0.221, 0.621, 0.133, 0.033],
        ],
        7,
      )
    } else if (body === 1) {
      b.flow(
        dark,
        [
          [0.085, 0.593, 0.183, 0.013],
          [0.085, 0.835, 0.207, 0.031],
          [0.085, 1.026, 0.19, 0.014],
        ],
        6,
      )
      for (let j = 0; j < 3; j++)
        b.oval(0.085, 0.702 + j * 0.092, 0.202 + j * 0.019, 0.046, 0.045, 0.026, gold)
    } else
      for (const s of sides) {
        b.flow(
          body === 3 ? accent : dark,
          [
            [0.119 * s, 0.568, 0.194, 0.021],
            [0.167 * s, 0.783, 0.179, 0.041, 0.018],
            [0.242 * s, 0.942, 0.158, 0.026],
          ],
          6,
        )
      }
  }
  if (!worn(gear, 7)) {
    b.loft(mix(dark, 0x482232, 0.37), [
      [0.526, 0.342, 0.236],
      [0.55, 0.35, 0.24],
      [0.611, 0.34, 0.25],
      [0.631, 0.33, 0.234],
    ])
    b(0, 0.577, 0.238, 0.192, 0.115, 0.053, brass)
    b(0, 0.58, 0.264, 0.118, 0.064, 0.016, dark)
    b(0.045, 0.58, 0.277, 0.094, 0.019, 0.014, gold)
  }
  collar(b, look, gear)

}

function epaulet(b, side, look, dark) {
  const { kind, cloth, accent } = look
  const knight = kind === 'vanguard',
    wolf = kind === 'reaver'
  const field = wolf ? mix(cloth, ink, 0.56) : cloth
  b.loft(
    dark,
    [
      [-0.107, 0.174, 0.167, side * 0.025],
      [-0.068, 0.195, 0.179, side * 0.031],
      [0.052, 0.168, 0.163, side * 0.014],
      [0.128, 0.106, 0.092],
    ],
    10,
  )
  const trim = wolf ? mix(0x718195, 0xffdfa5, 0.38) : gold
  b.loft(
    field,
    [
      [-0.072, 0.197, 0.188, side * 0.028],
      [0.04, 0.188, 0.184, side * 0.018],
      [0.122, 0.122, 0.134],
      [0.152, 0.065, 0.063],
    ],
    10,
  )
  // The trim and sigil are inset into a sleeve and leave with the sleeve
  // when a shoulder piece occupies the same space.
  b.loft(
    knight || wolf ? trim : accent,
    [
      [-0.084, 0.192, 0.185, side * 0.03],
      [-0.061, 0.208, 0.197, side * 0.028],
      [-0.045, 0.202, 0.196, side * 0.028],
    ],
    10,
  )
  if (wolf) {
    for (const x of [-0.042, 0.042, 0.126])
      b.oval(side * x, 0.002, 0.182 - (x - 0.025) ** 2 * 2.7, 0.039, 0.039, 0.027, trim)
    for (const z of [-0.076, 0.056])
      b.flow(
        trim,
        [
          [0.127 * side, 0.024, z, 0.074],
          [side * 0.18, 0.09, z, 0.05],
          [side * 0.24, 0.213, z, 0.003],
        ],
        7,
      )
  } else if (kind === 'ranger') {
    // Paired gilt leaves below the forest mantle.
    for (let j = 0; j < 3; j++) {
      const x = 0.054 * j - 0.038
      b.flow(
        j === 1 ? gold : mix(gold, accent, 0.5),
        [
          [side * x, -0.046, 0.18, 0.003],
          [side * (x + 0.027), 0.008, 0.182 - x * x * 2.5, 0.022, 0.008],
          [side * (x + 0.035), 0.065, 0.155 - x * x * 2.5, 0.003],
        ],
        6,
      )
    }
    for (const j of [-1, 1])
      b.flow(
        gold,
        [
          [side * 0.197, -0.044, 0.091, 0.005],
          [side * 0.199, 0.012, 0.092 + 0.047 * j, 0.026, 0.015],
          [side * 0.146, 0.073, 0.086 + 0.068 * j, 0.002],
        ],
        6,
      )
  } else {
    // Sun and star embroidery.
    for (let j = 0; j < (knight ? 4 : 2); j++) {
      const a = Math.PI * (knight ? 0.25 : 0.5) * j,
        u = 0.072 * Math.cos(a),
        v = 0.072 * Math.sin(a)
      b.flow(
        j % 2 ? trim : glint,
        [
          [side * (0.028 - u), 0.018 - v, 0.174 - u * u * 2.6 + v * 0.21, 0.002],
          [side * 0.028, 0.018, 0.183, 0.016, 0.012],
          [side * (0.028 + u), 0.018 + v, 0.174 - u * u * 2.6 - v * 0.21, 0.002],
        ],
        6,
      )
    }
    const x = side * 0.209
    b.flow(
      trim,
      [
        [x, -0.046, 0.012, 0.004],
        [x, 0.022, 0.015, 0.022, 0.035],
        [x * 0.75, 0.103, 0.017, 0.003],
      ],
      5,
    )
    b.flow(
      glint,
      [
        [x * 0.879, 0.013, -0.086, 0.003],
        [x * 1.032, 0.019, 0.015, 0.021],
        [x * 0.883, 0.027, 0.099, 0.003],
      ],
      5,
    )
  }
}

function sleeve(b, side, look, gear, dark) {
  const { body, skin, accent, cloth, kind } = look
  const arm = body === 2 ? skin : body === 3 ? dark : cloth
  b.loft(
    arm,
    [
      [-0.42, 0.104, 0.119, 0, 0.049],
      [-0.33, 0.112, 0.12, 0, 0.033],
      [-0.256, 0.124, 0.129, 0, 0.015],
      [-0.207, 0.115, 0.11],
      [-0.089, 0.141, 0.14],
      [0.043, 0.138, 0.146],
      [0.102, 0.066, 0.082],
    ],
    10,
  )
  if (!worn(gear, 8)) epaulet(b, side, look, dark)
  if (body === 0 || body === 2) {
    b.loft(
      accent,
      [
        [-0.177, 0.136, 0.141],
        [-0.121, 0.147, 0.149],
      ],
      9,
    )
  } else {
    b.loft(
      cloth,
      [
        [-0.266, 0.146, 0.149, 0, 0.015],
        [-0.18, 0.139, 0.145],
        [-0.119, 0.145, 0.158],
      ],
      9,
    )
    b.loft(
      accent,
      [
        [-0.246, 0.15, 0.154, 0, 0.015],
        [-0.218, 0.149, 0.152, 0, 0.01],
      ],
      9,
    )
  }
  if (worn(gear, 6)) return
  b.loft(
    dark,
    [
      [-0.409, 0.117, 0.122, 0, 0.055],
      [-0.381, 0.132, 0.14, 0, 0.05],
      [-0.333, 0.123, 0.135, 0, 0.039],
    ],
    9,
  )
  b.loft(
    skin,
    [
      [-0.561, 0.074, 0.085, 0, 0.079],
      [-0.516, 0.126, 0.135, 0, 0.083],
      [-0.448, 0.133, 0.14, 0, 0.076],
      [-0.392, 0.094, 0.101, 0, 0.061],
    ],
    9,
  )
  const palm = mix(skin, 0xfff4df, 0.21)
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.074,
      y = -0.463 - Math.abs(j) * 0.013
    b.flow(
      j === 0 ? palm : skin,
      [
        [x, y + 0.035, 0.118, 0.039],
        [x, y, 0.193, 0.05],
        [x, y - 0.07, 0.169, 0.039],
      ],
      7,
    )
  }
  const thumb = kind === 'arcanist' ? 0xe2a43b : palm
  b.flow(
    thumb,
    [
      [-side * 0.087, -0.444, 0.083, 0.049],
      [-side * 0.126, -0.466, 0.15, 0.054],
      [-side * 0.089, -0.493, 0.212, 0.036],
    ],
    7,
  )
}

function trousers(b, side, look, gear, dark) {
  const { legs, body, cloth, accent, skin, kind } = look
  b.loft(
    dark,
    [
      [-0.385, 0.107, 0.118, 0, 0.012],
      [-0.26, 0.122, 0.137, 0, 0.014],
      [-0.113, 0.147, 0.157],
      [0.014, 0.152, 0.158],
      [0.057, 0.107, 0.115],
    ],
    10,
  )
  if (legs === 0) {
    b.loft(
      dark,
      [
        [-0.251, 0.132, 0.151, 0, 0.012],
        [-0.154, 0.159, 0.166],
        [-0.047, 0.161, 0.161],
      ],
      9,
    )
    b.flow(
      accent,
      [
        [side * 0.111, -0.028, 0.114, 0.009],
        [side * 0.104, -0.135, 0.131, 0.024],
        [side * 0.089, -0.253, 0.123, 0.01],
      ],
      6,
    )
    b.flow(
      cloth,
      [
        [side * 0.136, -0.123, 0.073, 0.011],
        [side * 0.065, -0.181, 0.152, 0.017],
        [-side * 0.068, -0.213, 0.136, 0.01],
      ],
      6,
    )
  } else if (legs === 1) {
    const linen = mix(cloth, 0xffecd3, 0.63)
    b.loft(
      linen,
      [
        [-0.288, 0.126, 0.149, 0, 0.018],
        [-0.219, 0.147, 0.16, 0, 0.013],
        [-0.117, 0.157, 0.171],
        [-0.024, 0.149, 0.161],
      ],
      10,
    )
    for (const s of sides)
      b.flow(
        s === 1 ? accent : dark,
        [
          [-0.149, -0.165 - 0.102 * s, 0.025, 0.011],
          [-0.102, -0.161 - 0.074 * s, 0.128, 0.027],
          [0, -0.161, 0.17 + 0.012 * s, 0.028, 0.016],
          [0.109, -0.161 + 0.07 * s, 0.128, 0.027],
          [0.148, -0.16 + 0.093 * s, 0.026, 0.011],
        ],
        6,
      )
  } else if (legs === 2) {
    // A flared split hem travels with each leg.
    b.loft(
      cloth,
      [
        [-0.25, 0.194, 0.202, side * 0.028],
        [-0.19, 0.193, 0.208, side * 0.021],
        [-0.05, 0.168, 0.19],
        [0.034, 0.142, 0.163],
      ],
      10,
    )
    b.loft(
      accent,
      [
        [-0.233, 0.201, 0.209, side * 0.026],
        [-0.196, 0.197, 0.215, side * 0.021],
      ],
      10,
    )
    b.flow(
      dark,
      [
        [0, -0.029, 0.189, 0.031],
        [side * 0.036, -0.126, 0.203, 0.046, 0.021],
        [side * 0.053, -0.219, 0.212, 0.007],
      ],
      6,
    )
    b(side * 0.036, -0.134, 0.224, 0.046, 0.046, 0.019, gold, 0, 0, 0.785)
  } else {
    b.loft(
      dark,
      [
        [-0.303, 0.122, 0.144, 0, 0.015],
        [-0.264, 0.195, 0.188, side * 0.02],
        [-0.209, 0.185, 0.187, side * 0.019],
        [-0.009, 0.152, 0.165],
      ],
      10,
    )
    for (const i of sides)
      b.flow(
        cloth,
        [
          [i * 0.052, 0.016, 0.132, 0.023],
          [side * 0.014 + i * 0.065, -0.133, 0.159, 0.055, 0.029],
          [side * 0.024 + i * 0.086, -0.264, 0.177, 0.069, 0.035],
          [side * 0.012 + i * 0.052, -0.31, 0.133, 0.014],
        ],
        7,
      )
  }
  if (body === 3) {
    b.loft(
      cloth,
      [
        [-0.349, 0.033, 0.189, side * 0.28],
        [-0.27, 0.07, 0.24, side * 0.233],
        [-0.16, 0.081, 0.212, side * 0.197],
        [-0.027, 0.075, 0.176, side * 0.121],
      ],
      8,
    )
    b.flow(
      accent,
      [
        [side * 0.092, -0.022, 0.165, 0.014],
        [side * 0.164, -0.156, 0.211, 0.022],
        [side * 0.216, -0.257, 0.239, 0.021],
        [side * 0.273, -0.346, 0.195, 0.012],
      ],
      6,
    )
  }
  if(look.human){
    b(0,-.468,.05,.322,.215,.472,0x663329)
    b(0,-.531,.05,.33,.086,.48,ink)
    b.oval(0,-.366,0,.309,.094,.345,brass)
    return
  }
  if (worn(gear, 3)) return
  b.loft(
    skin,
    [
      [-0.554, 0.124, 0.163, 0, 0.052],
      [-0.514, 0.151, 0.201, 0, 0.067],
      [-0.456, 0.145, 0.179, 0, 0.053],
      [-0.414, 0.126, 0.146, 0, 0.026],
      [-0.357, 0.113, 0.112, 0, 0.01],
    ],
    9,
  )
  b.loft(
    accent,
    [
      [-0.402, 0.129, 0.136, 0, 0.019],
      [-0.36, 0.125, 0.128, 0, 0.012],
    ],
    9,
  )
  const claw = kind === 'arcanist' ? 0xeeb052 : mix(skin, 0xfff1d7, 0.46)
  for (let j = -1; j <= 1; j++) {
    const z = 0.221 - Math.abs(j) * 0.028
    b.flow(
      claw,
      [
        [j * 0.081, -0.477, z - 0.044, 0.043],
        [j * 0.089, -0.509, z + 0.014, 0.055],
        [j * 0.098, -0.538, z + 0.084, 0.014],
      ],
      7,
    )
  }
}

// These four strips turn independently. Match the folds at each joint and
// keep the embroidery on one panel so the emblem can't split during a stride.
export function mantle(b, i, { kind, cloth, accent }, cloak) {
  if(cloak){cloth=cloak.base;accent=cloak.metal}
  const w = (0.329 + 0.036 * i) * (cloak ? 1.05+.04*cloak.variant : 1),
    hem = i === 3
  const shade = mix(accent, ink, 0.48)
  const fold = mix(accent, cloth, 0.27)
  const piping = cloak?.trim ?? (kind === 'reaver' ? mix(gold, brass, 0.51) : gold)
  const line = (c, p) => b.flow(c, p, 6)
  const panel = (width, x, z, c, depth, end, endX = x) => {
    b.loft(
      c,
      [
        [end, width * (hem ? 0.12 : 1.09), depth * 0.82, endX, z, hem ? piping : c],
        [end + 0.021, width * (hem ? 0.59 : 1.09), depth, endX, z, hem ? piping : c],
        [hem ? -0.182 : -0.204, width * 1.074, depth, endX, z],
        [0.015, width, depth, x, z],
      ],
      12,
    )
  }
  panel(w, 0, 0, shade, 0.036, hem ? -0.304 : -0.255)
  panel(w * 0.56, 0, -0.026, accent, 0.048, hem ? -0.354 : -0.255)
  for (const s of sides) {
    panel(w * 0.31, s * w * 0.68, -0.004, fold, 0.061, hem ? -0.279 : -0.255, s * (w + 0.036) * 0.68)
    panel(w * 0.158, s * w * 0.909, 0.017, accent, 0.049, hem ? -0.237 : -0.255, s * (w + 0.036) * 0.909)
    line(piping, [
      [s * (w + 0.015), hem ? -0.204 : -0.254, -0.036, 0.009],
      [s * (w - 0.019), 0.011, -0.037, 0.009],
    ])
    line(shade, [
      [s * (w + 0.036) * 0.495, hem ? -0.21 : -0.254, -0.048, 0.01],
      [s * w * 0.495, 0.01, -0.048, 0.01],
    ])
    if (cloak && (hem || i===1)) {
      line(cloak.ornate?cloak.gem:piping,[[s*w*.86,-.024,-.073,.004],[s*w*.63,-.116,-.092,.024],[s*w*.37,-.074,-.074,.006]])
    }
    if (hem) {
      line(piping, [
        [s * w * 0.38, -0.154, -0.064, 0.006],
        [s * w * 0.27, -0.202, -0.07, 0.013],
        [0, -0.267, -0.073, 0.005],
      ])
      line(gold, [
        [s * w * 0.69, -0.129, -0.068, 0.001],
        [s * w * 0.73, -0.181, -0.068, 0.019],
        [s * w * 0.75, -0.243, -0.056, 0.002],
      ])
    } else {
      line(mix(fold, glint, 0.22), [
        [s * w * 0.739, -0.249, -0.065, 0.005],
        [s * w * 0.68, 0.01, -0.065, 0.006],
      ])
    }
  }
  if (i !== 1) return
  b.oval(0, -0.119, -0.069, 0.219, 0.219, 0.029, piping)
  b.oval(0, -0.119, -0.079, 0.192, 0.192, 0.028, mix(cloth, ink, 0.45))
  if (kind === 'arcanist') {
    b.oval(0.018, -0.119, -0.089, 0.128, 0.145, 0.023, glint)
    b.oval(-0.009, -0.1, -0.099, 0.107, 0.121, 0.024, mix(cloth, ink, 0.45))
    for (const s of sides)
      line(gold, [
        [s * 0.114, -0.102, -0.084, 0.002],
        [s * 0.158, -0.126, -0.08, 0.023],
        [s * 0.182, -0.058, -0.075, 0.001],
      ])
  } else if (kind === 'vanguard') {
    for (let n = 0; n < 4; n++) {
      const x = Math.cos((n * Math.PI) / 4) * (n % 2 ? 0.085 : 0.108),
        y = Math.sin((n * Math.PI) / 4) * (n % 2 ? 0.085 : 0.108)
      line(n % 2 ? piping : glint, [
        [-x, -0.119 - y, -0.098, 0.001],
        [0, -0.119, -0.098, 0.021],
        [x, -0.119 + y, -0.098, 0.001],
      ])
    }
  } else if (kind === 'ranger') {
    line(piping, [
      [-0.045, -0.178, -0.095, 0.017],
      [0, -0.113, -0.096, 0.039],
      [0.044, -0.041, -0.097, 0.002],
    ])
    line(glint, [
      [-0.084, -0.207, -0.107, 0.003],
      [0.013, -0.113, -0.137, 0.009],
      [0.039, -0.06, -0.106, 0.002],
    ])
  } else {
    for (const s of sides)
      line(piping, [
        [s * 0.073, -0.059, -0.09, 0.003],
        [s * 0.046, -0.131, -0.096, 0.024],
        [0, -0.185, -0.096, 0.014],
      ])
    line(glint, [
      [0, -0.055, -0.095, 0],
      [0, -0.101, -0.099, 0.019],
      [0, -0.146, -0.102, 0.002],
    ])
  }
}

export function baseBody(b, part, side, look, gear = []) {
  const dark = mix(look.cloth, ink, 0.53)
  if (part === 'torso') jacket(b, look, gear, dark)
  if (part === 'arm') sleeve(b, side, look, gear, dark)
  if (part === 'leg') trousers(b, side, look, gear, dark)
}
